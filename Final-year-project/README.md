# Startup Idea Analyzer

This project uses AI to analyze startup ideas based on various features such as market size, team experience, funding, and more. It leverages a Decision Tree Classifier to predict the potential success of a startup idea.

## Features
- Load and preprocess a startup dataset
- Analyze features like market size, team experience, funding, etc.
- Train a Decision Tree Classifier
- Predict the success of new startup ideas

## Usage
1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
2. Run the main script:
   ```bash
   python main.py
   ```

## Dataset
The dataset should be a CSV file with columns such as:
- `market_size`
- `team_experience`
- `funding`
- `competition`
- `product_stage`
- `success` (target variable)

## Output
The script will output predictions and analysis based on the input features. 