from flask import Flask, render_template, request, jsonify
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier, export_text
from sklearn.metrics import accuracy_score, classification_report
import matplotlib.pyplot as plt
import io
import base64
import json

app = Flask(__name__)

# Load and train the model
def load_model():
    df = pd.read_csv('startup_data.csv')
    features = ['market_size', 'team_experience', 'funding', 'competition', 'product_stage']
    target = 'success'
    
    X = df[features]
    y = df[target]
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    clf = DecisionTreeClassifier(random_state=42)
    clf.fit(X_train, y_train)
    
    return clf, features, X_test, y_test

# Initialize model
model, feature_names, X_test, y_test = load_model()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.get_json()
        
        # Extract features from request
        market_size = float(data['market_size'])
        team_experience = float(data['team_experience'])
        funding = float(data['funding'])
        competition = float(data['competition'])
        product_stage = float(data['product_stage'])
        
        # Make prediction
        new_idea = pd.DataFrame([{
            'market_size': market_size,
            'team_experience': team_experience,
            'funding': funding,
            'competition': competition,
            'product_stage': product_stage
        }])
        
        prediction = model.predict(new_idea)[0]
        prediction_proba = model.predict_proba(new_idea)[0]
        
        # Get feature importances
        importances = model.feature_importances_.tolist()
        
        # Calculate model accuracy
        y_pred = model.predict(X_test)
        accuracy = accuracy_score(y_test, y_pred)
        
        return jsonify({
            'success': True,
            'prediction': int(prediction),
            'prediction_text': 'Success' if prediction == 1 else 'Failure',
            'confidence': float(max(prediction_proba)),
            'feature_importances': dict(zip(feature_names, importances)),
            'model_accuracy': float(accuracy)
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        })

@app.route('/model-info')
def model_info():
    # Get model statistics
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    
    # Get decision tree rules
    tree_rules = export_text(model, feature_names=feature_names)
    
    return jsonify({
        'accuracy': float(accuracy),
        'tree_rules': tree_rules,
        'feature_importances': dict(zip(feature_names, model.feature_importances_.tolist()))
    })

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000) 