import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier, export_text
from sklearn.metrics import accuracy_score, classification_report
import matplotlib.pyplot as plt

print('Loading dataset...')
# Load dataset (replace 'startup_data.csv' with your actual file)
df = pd.read_csv('startup_data.csv')
print('Dataset loaded. Here are the first few rows:')
print(df.head())

# Features and target
features = ['market_size', 'team_experience', 'funding', 'competition', 'product_stage']
target = 'success'

X = df[features]
y = df[target]

print('\nSplitting data...')
# Split data
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
print(f'Training samples: {len(X_train)}, Test samples: {len(X_test)}')

# Train Decision Tree Classifier
print('Training Decision Tree Classifier...')
clf = DecisionTreeClassifier(random_state=42)
clf.fit(X_train, y_train)
print('Model trained.')

# Predict
y_pred = clf.predict(X_test)

# Evaluation
print('\nAccuracy:', accuracy_score(y_test, y_pred))
print('Classification Report:\n', classification_report(y_test, y_pred))

# Show decision tree rules
print('\nDecision Tree Rules:')
print(export_text(clf, feature_names=features))

# Optional: Visualize feature importances
plt.figure(figsize=(8, 4))
plt.bar(features, clf.feature_importances_)
plt.title('Feature Importances')
plt.ylabel('Importance')
plt.show()

# Placeholder: Predict on new startup idea
# new_idea = pd.DataFrame([{ 'market_size': 100, 'team_experience': 5, 'funding': 500000, 'competition': 3, 'product_stage': 2 }])
# prediction = clf.predict(new_idea)
# print('Prediction for new idea:', prediction) 