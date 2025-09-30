import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Rocket, Globe, Brain, TrendingUp } from 'lucide-react';
import './Hero.css';

const Hero = () => {
  const features = [
    { icon: Brain, text: 'Smart Business Intelligence' },
    { icon: TrendingUp, text: 'Predictive Analytics' },
    { icon: Globe, text: 'Multi-language Support' },
    { icon: Rocket, text: '24/7 Virtual Consultant' }
  ];

  return (
    <div className="hero title-slide">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="hero-content"
      >
        <motion.h1
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="hero-title glow-text"
        >
          🚀 AI Business Support System
        </motion.h1>
        
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="hero-subtitle"
        >
          Empowering MSMEs & New Entrepreneurs with Smart Technology
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="multilingual"
        >
          <div className="language-flags">🇮🇳 🗣️ 🌐</div>
          <p><strong>Multi-language Support:</strong> Tamil | English | Hindi</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="hero-features"
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              className="hero-feature"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 1 + index * 0.1 }}
            >
              <feature.icon className="feature-icon" />
              <span>{feature.text}</span>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.2 }}
          className="hero-cta"
        >
          <Link to="/biziq" className="cta-button primary">
            🎯 Try BizIQ Free
          </Link>
          <Link to="/#features" className="cta-button secondary">
            💡 Learn More
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.4 }}
          className="hero-stats"
        >
          <div className="stat-item">
            <span className="stat-number">24/7</span>
            <span className="stat-label">Support</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">3</span>
            <span className="stat-label">Languages</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">100%</span>
            <span className="stat-label">Secure</span>
          </div>
        </motion.div>
      </motion.div>

      {/* Floating elements */}
      <motion.div
        className="floating-elements"
        animate={{
          y: [0, -10, 0],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      >
        <div className="floating-icon">💼</div>
        <div className="floating-icon">📊</div>
        <div className="floating-icon">💰</div>
        <div className="floating-icon">🎯</div>
      </motion.div>
    </div>
  );
};

export default Hero; 