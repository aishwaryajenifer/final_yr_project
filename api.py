from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
import os
import joblib

ML_AVAILABLE = True
try:
    from sklearn.model_selection import train_test_split, StratifiedKFold, GridSearchCV
    from sklearn.metrics import accuracy_score
    from sklearn.pipeline import Pipeline
    from sklearn.compose import ColumnTransformer
    from sklearn.preprocessing import OneHotEncoder, StandardScaler
    from sklearn.impute import KNNImputer
    from sklearn.ensemble import RandomForestClassifier, AdaBoostClassifier, GradientBoostingClassifier, StackingClassifier
    from sklearn.linear_model import LogisticRegression
    from xgboost import XGBClassifier
except Exception as _ml_err:
    ML_AVAILABLE = False
from collections import defaultdict
import json
import time
from threading import Lock

app = Flask(__name__)
CORS(app)

# Global state
stack_model = None
base_models_info = {}
feature_names_ = []
numeric_feature_names_ = []
categorical_feature_names_ = []
text_vectorizer = None
text_model = None

# In-memory expense store (simple demo persistence)
expenses = []  # each: {id, amount, category, merchant, ts, note}
expenses_lock = Lock()
next_expense_id = 1
EXPENSES_FILE = 'expenses_data.json'

def _load_expenses_from_disk():
    global expenses, next_expense_id
    try:
        if os.path.exists(EXPENSES_FILE):
            with open(EXPENSES_FILE, 'r', encoding='utf-8') as f:
                data = json.load(f)
                if isinstance(data, list):
                    expenses[:] = data
                    if expenses:
                        next_expense_id = max(e.get('id', 0) for e in expenses) + 1
    except Exception:
        pass

def _save_expenses_to_disk():
    try:
        with open(EXPENSES_FILE, 'w', encoding='utf-8') as f:
            json.dump(expenses, f)
    except Exception:
        pass

# Load expenses at import time
_load_expenses_from_disk()


def _rename_target_and_clean(df: pd.DataFrame) -> pd.DataFrame:
    # Map 'status' -> 'is_acquired' binary target
    if 'status' in df.columns and 'is_acquired' not in df.columns:
        df = df.copy()
        df['is_acquired'] = (
            df['status'].astype(str).str.lower().map({'acquired': 1, 'operating': 0})
        )
    return df


def _select_initial_features(df: pd.DataFrame):
    # Candidate features from Crunchbase schema present in provided CSV
    numeric_cols = [
        'funding_total_usd', 'funding_rounds', 'milestones', 'relationships',
        'avg_participants', 'age_first_funding_year', 'age_last_funding_year',
        'age_first_milestone_year', 'age_last_milestone_year', 'latitude', 'longitude'
    ]
    bool_like = [
        'is_CA', 'is_NY', 'is_MA', 'is_TX', 'is_otherstate', 'is_software', 'is_web',
        'is_mobile', 'is_enterprise', 'is_advertising', 'is_gamesvideo', 'is_ecommerce',
        'is_biotech', 'is_consulting', 'is_othercategory', 'has_VC', 'has_angel',
        'has_roundA', 'has_roundB', 'has_roundC', 'has_roundD', 'is_top500'
    ]
    categorical_cols = ['state_code', 'category_code', 'city']

    present_numeric = [c for c in numeric_cols if c in df.columns]
    present_bool = [c for c in bool_like if c in df.columns]
    present_cat = [c for c in categorical_cols if c in df.columns]
    return present_numeric + present_bool + present_cat, present_numeric, present_cat


def preprocess_dataset(df: pd.DataFrame):
    df = _rename_target_and_clean(df)
    if 'is_acquired' not in df.columns:
        raise ValueError("Target 'is_acquired' not found after mapping from 'status'.")

    # Keep only rows with known target
    df = df[~df['is_acquired'].isna()].copy()
    df['is_acquired'] = df['is_acquired'].astype(int)

    # Select features
    selected, numeric_cols, categorical_cols = _select_initial_features(df)

    X = df[selected].copy()
    y = df['is_acquired'].copy()

    # Convert obvious numeric columns that may be strings with commas
    for col in numeric_cols:
        if col in X.columns:
            X[col] = pd.to_numeric(X[col], errors='coerce')

    # Imputer for numeric, OneHot for categorical, scaler for stability
    numeric_transformer = Pipeline(steps=[
        ('imputer', KNNImputer(n_neighbors=5)),
        ('scaler', StandardScaler(with_mean=False))
    ])

    categorical_transformer = Pipeline(steps=[
        ('imputer', 'passthrough'),
        ('onehot', OneHotEncoder(handle_unknown='ignore'))
    ])

    preprocessor = ColumnTransformer(
        transformers=[
            ('num', numeric_transformer, [c for c in numeric_cols if c in X.columns]),
            ('cat', categorical_transformer, [c for c in categorical_cols if c in X.columns])
        ],
        remainder='drop'
    )

    return X, y, preprocessor, numeric_cols, categorical_cols


def train_meta_model(X: pd.DataFrame, y: pd.Series, preprocessor: ColumnTransformer):
    if not ML_AVAILABLE:
        # Fallback: simple RandomForest-like stub using LogisticRegression only
        from sklearn.linear_model import LogisticRegression
        pipe = Pipeline(steps=[('pre', preprocessor), ('model', LogisticRegression(max_iter=1000))])
        pipe.fit(X, y)
        return pipe, {'LR': {'best_score': None, 'best_params': {}}}, {'LR': pipe}

    # Base models and grids
    xgb = XGBClassifier(
        objective='binary:logistic', eval_metric='logloss', tree_method='hist', n_jobs=4, random_state=42
    )
    xgb_grid = {
        'model__n_estimators': [200, 400],
        'model__max_depth': [3, 5, 7],
        'model__learning_rate': [0.05, 0.1]
    }

    rfc = RandomForestClassifier(random_state=42, n_jobs=4)
    rfc_grid = {
        'model__n_estimators': [200, 400],
        'model__max_depth': [None, 10, 20],
        'model__min_samples_split': [2, 5]
    }

    gbc = GradientBoostingClassifier(random_state=42)
    gbc_grid = {
        'model__n_estimators': [150, 300],
        'model__learning_rate': [0.05, 0.1],
        'model__max_depth': [2, 3]
    }

    abc = AdaBoostClassifier(random_state=42)
    abc_grid = {
        'model__n_estimators': [200, 400],
        'model__learning_rate': [0.05, 0.1, 0.5]
    }

    base_specs = {
        'XGB': (xgb, xgb_grid),
        'RFC': (rfc, rfc_grid),
        'GBC': (gbc, gbc_grid),
        'ABC': (abc, abc_grid)
    }

    results = {}
    best_estimators = {}

    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

    for name, (estimator, grid) in base_specs.items():
        pipe = Pipeline(steps=[('pre', preprocessor), ('model', estimator)])
        search = GridSearchCV(pipe, grid, cv=cv, scoring='accuracy', n_jobs=4, refit=True)
        search.fit(X, y)
        results[name] = {
            'best_score': float(search.best_score_),
            'best_params': search.best_params_
        }
        best_estimators[name] = search.best_estimator_

    # Stacking
    stack_estimators = [(name, best_estimators[name]) for name in ['XGB', 'RFC', 'GBC', 'ABC'] if name in best_estimators]
    final_estimator = LogisticRegression(max_iter=1000)
    stack = StackingClassifier(
        estimators=stack_estimators,
        final_estimator=final_estimator,
        passthrough=False, n_jobs=4
    )
    stack.fit(X, y)

    return stack, results, best_estimators


def extract_feature_names(preprocessor: ColumnTransformer, numeric_cols, categorical_cols, X_fit_df: pd.DataFrame):
    # Build feature names after preprocessing
    feature_names = []
    if numeric_cols:
        feature_names.extend(numeric_cols)
    if categorical_cols:
        # OneHot categories
        ohe = preprocessor.named_transformers_['cat'].named_steps['onehot']
        cat_feature_names = []
        idx = 0
        for col, cats in zip([c for c in categorical_cols if c in X_fit_df.columns], ohe.categories_):
            for cat in cats:
                cat_feature_names.append(f"{col}__{cat}")
            idx += 1
        feature_names.extend(cat_feature_names)
    return feature_names


def train_text_model(df: pd.DataFrame):
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.linear_model import LogisticRegression
    from sklearn.model_selection import cross_val_score

    # Build text from available columns
    text_parts = []
    for col in ['name', 'labels', 'category_code', 'city', 'state_code']:
        if col in df.columns:
            text_parts.append(df[col].fillna('').astype(str))
    if not text_parts:
        return None, None, None
    text_series = (
        text_parts[0].str.cat(text_parts[1:], sep=' ').str.lower()
    )

    y = df['is_acquired'].astype(int)
    vectorizer = TfidfVectorizer(max_features=20000, ngram_range=(1, 2), min_df=2)
    X_text = vectorizer.fit_transform(text_series)

    clf = LogisticRegression(max_iter=2000, n_jobs=4)
    scores = cross_val_score(clf, X_text, y, cv=5, scoring='accuracy', n_jobs=4)
    clf.fit(X_text, y)
    return vectorizer, clf, float(scores.mean())

def analyze_factors_stub(input_data):
    # Retain a simple analysis for BizIQ sliders for UI display
    features = ['market_size', 'team_experience', 'funding', 'competition', 'product_stage']
    factors = []
    for feature in features:
        input_value = input_data.get(feature, 0)
        if feature == 'market_size':
            score = min(float(input_value) / 200.0, 1.0)
            impact = 'Positive' if score >= 0.6 else 'Neutral'
        elif feature == 'team_experience':
            score = min(float(input_value) / 10.0, 1.0)
            impact = 'Positive' if score >= 0.6 else 'Neutral'
        elif feature == 'funding':
            score = min(float(input_value) / 2000000.0, 1.0)
            impact = 'Positive' if score >= 0.6 else 'Neutral'
        elif feature == 'competition':
            score = max(0.0, 1.0 - float(input_value) / 10.0)
            impact = 'Positive' if score >= 0.6 else 'Negative'
        elif feature == 'product_stage':
            score = float(input_value) / 3.0
            impact = 'Positive' if score >= 0.6 else 'Neutral'
        else:
            score = 0.5
            impact = 'Neutral'
        factors.append({'factor': feature.replace('_', ' ').title(), 'impact': impact, 'score': score})
    return factors

@app.route('/api/predict', methods=['POST'])
def predict():
    """Lightweight heuristic prediction for BizIQ sliders (kept for UI)."""
    try:
        data = request.json or {}
        factors = analyze_factors_stub(data)
        # Heuristic: average score > 0.55 => success
        avg_score = float(np.mean([f['score'] for f in factors])) if factors else 0.5
        prediction = 1 if avg_score >= 0.55 else 0
        confidence = max(0.5, min(0.95, avg_score))
        return jsonify({
            'prediction': int(prediction),
            'confidence': float(confidence),
            'analysis': {
                'confidence': float(confidence),
                'factors': factors
            }
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/model-info', methods=['GET'])
def model_info():
    if stack_model is None:
        return jsonify({'error': 'Model not trained'}), 500
    try:
        df = pd.read_csv('startup_data.csv')
        info = {
            'total_samples': int(len(df)),
            'target_positive_rate': float(df.assign(is_acquired=_rename_target_and_clean(df)['is_acquired']).dropna(subset=['is_acquired'])['is_acquired'].mean()),
            'base_models': base_models_info,
            'feature_count': len(feature_names_),
            'numeric_features': numeric_feature_names_,
            'categorical_features': categorical_feature_names_,
        }
        return jsonify(info)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/train', methods=['POST'])
def api_train():
    global stack_model, base_models_info, feature_names_, numeric_feature_names_, categorical_feature_names_, text_vectorizer, text_model
    try:
        df = pd.read_csv('startup_data.csv')
        X, y, preprocessor, num_cols, cat_cols = preprocess_dataset(df)

        stack, results, best_estimators = train_meta_model(X, y, preprocessor)

        # Persist
        joblib.dump({'model': stack, 'preprocessor': preprocessor}, 'model_stack.joblib')
        # Fit preprocessor to get feature names
        preprocessor.fit(X)
        feature_names_ = extract_feature_names(preprocessor, num_cols, cat_cols, X)
        numeric_feature_names_ = [c for c in num_cols if c in X.columns]
        categorical_feature_names_ = [c for c in cat_cols if c in X.columns]

        # Save base model infos
        base_models_info = results
        joblib.dump({'results': results}, 'model_meta_info.joblib')

        # Train text model
        text_vectorizer, text_model, text_cv_acc = train_text_model(_rename_target_and_clean(df))
        if text_vectorizer is not None:
            joblib.dump({'vectorizer': text_vectorizer, 'model': text_model, 'cv_accuracy': text_cv_acc}, 'text_model.joblib')

        stack_model = stack
        return jsonify({'status': 'ok', 'base_models': results, 'text_cv_accuracy': text_cv_acc if text_vectorizer is not None else None})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/score-text', methods=['POST'])
def score_text():
    global text_vectorizer, text_model
    try:
        data = request.get_json() or {}
        text = (data.get('text') or '').strip()
        if not text:
            return jsonify({'error': 'Text is required'}), 400
        # Load if not in memory
        if text_vectorizer is None or text_model is None:
            if os.path.exists('text_model.joblib'):
                payload = joblib.load('text_model.joblib')
                text_vectorizer = payload['vectorizer']
                text_model = payload['model']
            else:
                return jsonify({'error': 'Text model not trained. Call /api/train first.'}), 500
        X = text_vectorizer.transform([text])
        proba = float(text_model.predict_proba(X)[0, 1]) if hasattr(text_model, 'predict_proba') else float(text_model.decision_function(X))
        pred = int(proba >= 0.5)
        return jsonify({'prediction': pred, 'confidence': proba})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy',
        'stack_model_loaded': stack_model is not None
    })


# ========== Expense Tracker Endpoints ==========
@app.route('/api/expenses', methods=['GET', 'POST'])
def expenses_route():
    global next_expense_id
    if request.method == 'POST':
        payload = request.get_json() or {}
        try:
            amount = float(payload.get('amount', 0))
            category = (payload.get('category') or 'Uncategorized').strip()
            merchant = (payload.get('merchant') or '').strip()
            note = (payload.get('note') or '').strip()
            ts = payload.get('ts') or time.time()
            with expenses_lock:
                expense = {
                    'id': next_expense_id,
                    'amount': amount,
                    'category': category,
                    'merchant': merchant,
                    'note': note,
                    'ts': ts
                }
                expenses.append(expense)
                next_expense_id += 1
                _save_expenses_to_disk()
            return jsonify({'success': True, 'expense': expense})
        except Exception as e:
            return jsonify({'success': False, 'error': str(e)}), 400
    else:
        # GET with optional query params: since (timestamp)
        since = request.args.get('since')
        with expenses_lock:
            data = list(expenses)
        if since is not None:
            try:
                since_val = float(since)
                data = [e for e in data if float(e.get('ts', 0)) > since_val]
            except Exception:
                pass
        return jsonify({'items': data})


@app.route('/api/expenses/summary', methods=['GET'])
def expenses_summary():
    # Returns category totals and daily totals (last 30 days)
    with expenses_lock:
        data = list(expenses)
    by_category = defaultdict(float)
    by_day = defaultdict(float)
    for e in data:
        by_category[e.get('category') or 'Uncategorized'] += float(e.get('amount', 0))
        day_key = time.strftime('%Y-%m-%d', time.localtime(float(e.get('ts', 0))))
        by_day[day_key] += float(e.get('amount', 0))
    category_series = [{'name': k, 'value': v} for k, v in by_category.items()]
    day_series = [{'date': k, 'amount': v} for k, v in sorted(by_day.items())]
    total = sum(float(e.get('amount', 0)) for e in data)
    return jsonify({'total': total, 'by_category': category_series, 'by_day': day_series})


@app.route('/api/expenses/stream')
def expenses_stream():
    def event_stream(last_sent_index=[-1]):
        while True:
            with expenses_lock:
                current_len = len(expenses)
                if current_len - 1 > last_sent_index[0]:
                    # send new items
                    for idx in range(last_sent_index[0] + 1, current_len):
                        evt = json.dumps({'type': 'expense', 'payload': expenses[idx]})
                        yield f"data: {evt}\n\n"
                    last_sent_index[0] = current_len - 1
            time.sleep(1.0)
    return app.response_class(event_stream(), mimetype='text/event-stream')

if __name__ == '__main__':
    # Start server regardless of ML availability
    app.run(debug=True, host='0.0.0.0', port=5000)