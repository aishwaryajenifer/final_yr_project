# 🚀 AI Business Support System

A comprehensive, intelligent business support ecosystem designed specifically for MSMEs and new entrepreneurs. This system combines a beautiful React.js frontend with an AI-powered machine learning backend for startup success prediction and business analysis.

## ✨ Features

- **🧠 BizIQ - Business Intelligence Analyzer**: AI-driven startup success prediction
- **💰 Smart Expense & ROI Tracker**: Comprehensive financial management
- **📈 Predictive Analytics**: Advanced forecasting for sales and inventory
- **🤖 24/7 Virtual Consultant**: Multi-language AI chatbot support
- **🏪 Franchise Saver Wallet**: Goal-based savings and investment tracking
- **🌐 Multi-language Support**: Available in Tamil, English, and Hindi

## 🛠️ Tech Stack

### Frontend
- **React.js 18** - Modern UI framework
- **Framer Motion** - Smooth animations and transitions
- **Lucide React** - Beautiful icons
- **Axios** - HTTP client for API calls
- **React Router** - Client-side routing

### Backend
- **Flask** - Python web framework
- **Scikit-learn** - Machine learning library
- **Pandas** - Data manipulation
- **Flask-CORS** - Cross-origin resource sharing

### Machine Learning
- **Decision Tree Classifier** - Startup success prediction
- **Feature Importance Analysis** - Factor impact assessment
- **Confidence Scoring** - Prediction reliability metrics

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- Python (v3.8 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Final-year-project
   ```

2. **Install Python dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Install Node.js dependencies**
   ```bash
   npm install
   ```

4. **Start the backend server**
   ```bash
   python api.py
   ```
   The Flask API will start on `http://localhost:5000`

5. **Start the React frontend**
   ```bash
   npm start
   ```
   The React app will start on `http://localhost:3000`

## 📊 ML Model Details

The system uses a Decision Tree Classifier trained on startup data with the following features:

- **Market Size** (in millions)
- **Team Experience** (years)
- **Funding Amount** (dollars)
- **Competition Level** (1-10 scale)
- **Product Stage** (1=Idea, 2=Prototype, 3=Launched)

### Model Performance
- **Accuracy**: ~85% (varies based on training data)
- **Features**: 5 key business metrics
- **Output**: Success probability (0 or 1) with confidence score

## 🎯 Usage

### BizIQ Analysis
1. Navigate to the BizIQ section
2. Input your business metrics using the interactive sliders
3. Click "Analyze Business" to get AI-powered insights
4. Review the detailed factor analysis and recommendations

### Features
- **Real-time Analysis**: Instant predictions with confidence scores
- **Factor Breakdown**: Detailed analysis of each business metric
- **Actionable Insights**: Specific recommendations for improvement
- **Visual Feedback**: Beautiful charts and progress indicators

## 📁 Project Structure

```
Final-year-project/
├── api.py                 # Flask backend API
├── main.py               # Original ML model script
├── startup_data.csv      # Training dataset
├── requirements.txt      # Python dependencies
├── package.json          # Node.js dependencies
├── public/              # Static assets
├── src/                 # React source code
│   ├── components/      # React components
│   │   ├── Navbar.js    # Navigation component
│   │   ├── Hero.js      # Hero section
│   │   ├── BizIQ.js     # Main analysis component
│   │   └── ...          # Other components
│   ├── App.js           # Main app component
│   └── index.js         # App entry point
└── README.md            # This file
```

## 🔧 API Endpoints

### POST `/api/predict`
Predict startup success based on input data.

**Request Body:**
```json
{
  "market_size": 100,
  "team_experience": 5,
  "funding": 500000,
  "competition": 3,
  "product_stage": 2
}
```

**Response:**
```json
{
  "prediction": 1,
  "confidence": 0.85,
  "analysis": {
    "confidence": 0.85,
    "factors": [
      {
        "factor": "Market Size",
        "impact": "Positive",
        "score": 0.8
      }
    ]
  }
}
```

### GET `/api/model-info`
Get information about the trained model.

### GET `/api/health`
Health check endpoint.

## 🎨 UI Features

- **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **Smooth Animations**: Framer Motion powered transitions
- **Modern Design**: Beautiful gradients and glassmorphism effects
- **Interactive Elements**: Hover effects and micro-interactions
- **Accessibility**: Keyboard navigation and screen reader support

## 🌐 Multi-language Support

The system supports three languages:
- **English** (EN)
- **Tamil** (தமிழ்)
- **Hindi** (हिंदी)

Language switching is available in the navigation bar.

## 🔒 Security Features

- **CORS Protection**: Configured for secure cross-origin requests
- **Input Validation**: All user inputs are validated
- **Error Handling**: Comprehensive error handling and user feedback
- **Data Privacy**: No sensitive data is stored or transmitted

## 🚀 Deployment

### Frontend Deployment (Netlify/Vercel)
1. Build the React app: `npm run build`
2. Deploy the `build` folder to your hosting platform

### Backend Deployment (Heroku/Railway)
1. Ensure `requirements.txt` is in the root directory
2. Deploy the Python backend to your hosting platform
3. Update the API URL in the frontend if needed

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -am 'Add feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Contact

- **Email**: info@aibusinesssupport.com
- **Phone**: +91-XXXX-XXXX-XX
- **Website**: [AI Business Support](https://aibusinesssupport.com)

## 🙏 Acknowledgments

- Built with ❤️ for MSMEs and entrepreneurs
- Powered by modern AI and machine learning technologies
- Designed for accessibility and user experience excellence

---

**Empowering MSMEs with Smart Technology** 🚀 