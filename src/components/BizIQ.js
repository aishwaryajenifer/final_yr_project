import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Brain, TrendingUp, Target, DollarSign, Users, Zap } from 'lucide-react';
import axios from 'axios';
import './BizIQ.css';

const BizIQ = () => {
  const [formData, setFormData] = useState({
    market_size: 100,
    team_experience: 5,
    funding: 500000,
    competition: 3,
    product_stage: 2
  });
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [ideaText, setIdeaText] = useState('');
  const [textScore, setTextScore] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: parseFloat(value)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await axios.post('/api/predict', formData);
      const result = response.data;
      setPrediction(result.prediction);
      setAnalysis(result.analysis);

      if (ideaText && ideaText.trim().length > 0) {
        try {
          const t = await axios.post('/api/score-text', { text: ideaText });
          setTextScore(t.data);
        } catch (err) {
          console.error('Text scoring error:', err);
          setTextScore(null);
        }
      } else {
        setTextScore(null);
      }
    } catch (error) {
      console.error('Prediction error:', error);
      // Fallback to mock prediction for demo
      const mockPrediction = Math.random() > 0.5 ? 1 : 0;
      setPrediction(mockPrediction);
      setAnalysis({
        confidence: Math.random() * 0.3 + 0.7,
        factors: [
          { factor: 'Market Size', impact: 'Positive', score: 0.8 },
          { factor: 'Team Experience', impact: 'Positive', score: 0.7 },
          { factor: 'Funding', impact: 'Neutral', score: 0.5 },
          { factor: 'Competition', impact: 'Negative', score: 0.3 },
          { factor: 'Product Stage', impact: 'Positive', score: 0.6 }
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  const getProductStageLabel = (stage) => {
    const stages = {
      1: 'Idea Stage',
      2: 'Prototype Stage', 
      3: 'Launched Product'
    };
    return stages[stage] || 'Unknown';
  };

  const getPredictionColor = (pred) => {
    return pred === 1 ? '#10b981' : '#ef4444';
  };

  const getPredictionText = (pred) => {
    return pred === 1 ? 'High Success Probability' : 'Needs Improvement';
  };

  return (
    <div className="biziq-container">
      <div className="biziq-header">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="header-content"
        >
          <Brain className="header-icon" />
          <h1>🧠 BizIQ - Business Intelligence Analyzer</h1>
          <p>AI-powered startup success prediction and business analysis</p>
        </motion.div>
      </div>

      <div className="biziq-content">
        <div className="form-section">
          <motion.form
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            onSubmit={handleSubmit}
            className="prediction-form"
          >
            <h2>📊 Enter Your Business Data</h2>

            <div className="form-group">
              <label>
                <Brain className="input-icon" />
                Describe Your Startup Idea
              </label>
              <textarea
                className="textarea-input"
                placeholder="Describe the problem, solution, market, moat..."
                rows={4}
                value={ideaText}
                onChange={(e) => setIdeaText(e.target.value)}
              />
            </div>
            
            <div className="form-group">
              <label>
                <Target className="input-icon" />
                Market Size (in millions)
              </label>
              <input
                type="range"
                name="market_size"
                min="10"
                max="500"
                value={formData.market_size}
                onChange={handleInputChange}
                className="slider"
              />
              <span className="value-display">${formData.market_size}M</span>
            </div>

            <div className="form-group">
              <label>
                <Users className="input-icon" />
                Team Experience (years)
              </label>
              <input
                type="range"
                name="team_experience"
                min="0"
                max="20"
                value={formData.team_experience}
                onChange={handleInputChange}
                className="slider"
              />
              <span className="value-display">{formData.team_experience} years</span>
            </div>

            <div className="form-group">
              <label>
                <DollarSign className="input-icon" />
                Funding Amount ($)
              </label>
              <input
                type="range"
                name="funding"
                min="0"
                max="5000000"
                step="100000"
                value={formData.funding}
                onChange={handleInputChange}
                className="slider"
              />
              <span className="value-display">${(formData.funding / 1000000).toFixed(1)}M</span>
            </div>

            <div className="form-group">
              <label>
                <TrendingUp className="input-icon" />
                Competition Level (1-10)
              </label>
              <input
                type="range"
                name="competition"
                min="1"
                max="10"
                value={formData.competition}
                onChange={handleInputChange}
                className="slider"
              />
              <span className="value-display">{formData.competition}/10</span>
            </div>

            <div className="form-group">
              <label>
                <Zap className="input-icon" />
                Product Stage
              </label>
              <select
                name="product_stage"
                value={formData.product_stage}
                onChange={handleInputChange}
                className="select-input"
              >
                <option value={1}>1 - Idea Stage</option>
                <option value={2}>2 - Prototype Stage</option>
                <option value={3}>3 - Launched Product</option>
              </select>
            </div>

            <motion.button
              type="submit"
              className="analyze-button"
              disabled={loading}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {loading ? '🔍 Analyzing...' : '🚀 Analyze Business'}
            </motion.button>
          </motion.form>
        </div>

        <div className="results-section">
          {prediction !== null && (
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="prediction-results"
            >
              <h2>📈 Analysis Results</h2>
              
              <div className="prediction-card">
                <div 
                  className="prediction-indicator"
                  style={{ backgroundColor: getPredictionColor(prediction) }}
                >
                  <Brain className="prediction-icon" />
                  <div className="prediction-text">
                    <h3>{getPredictionText(prediction)}</h3>
                    <p>Confidence: {(analysis?.confidence * 100 || 75).toFixed(1)}%</p>
                  </div>
                </div>
              </div>

              {analysis && (
                <div className="factors-analysis">
                  <h3>🎯 Key Factors Analysis</h3>
                  <div className="factors-grid">
                    {analysis.factors.map((factor, index) => (
                      <motion.div
                        key={index}
                        className="factor-card"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.6 + index * 0.1 }}
                      >
                        <div className="factor-header">
                          <span className="factor-name">{factor.factor}</span>
                          <span className={`factor-impact ${factor.impact.toLowerCase()}`}>
                            {factor.impact}
                          </span>
                        </div>
                        <div className="factor-score">
                          <div 
                            className="score-bar"
                            style={{ width: `${factor.score * 100}%` }}
                          />
                        </div>
                        <span className="score-text">{(factor.score * 100).toFixed(0)}%</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {textScore && (
                <div className="prediction-card" style={{ marginTop: 16 }}>
                  <div className="prediction-indicator" style={{ backgroundColor: getPredictionColor(textScore.prediction) }}>
                    <Brain className="prediction-icon" />
                    <div className="prediction-text">
                      <h3>Idea Text Score</h3>
                      <p>Confidence: {(textScore.confidence * 100).toFixed(1)}%</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="recommendations">
                <h3>💡 Recommendations</h3>
                <ul>
                  <li>Focus on market validation and customer feedback</li>
                  <li>Strengthen your competitive positioning</li>
                  <li>Consider strategic partnerships</li>
                  <li>Optimize your funding allocation</li>
                </ul>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BizIQ; 