import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Clock, Globe, Shield } from 'lucide-react';
import './CTASection.css';

const CTASection = () => {
  const stats = [
    { number: '24/7', label: 'Support Available', icon: Clock },
    { number: '3', label: 'Languages Supported', icon: Globe },
    { number: '100%', label: 'Data Security', icon: Shield }
  ];

  const handleCTAClick = (action) => {
    alert(`Thank you for your interest in "${action}"! We'll be in touch soon.`);
  };

  return (
    <div className="cta-slide">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h2>🚀 Ready to Transform Your Business?</h2>
        <p className="subtitle">
          Join thousands of successful entrepreneurs who trust our AI-powered platform
        </p>
        
        <motion.div
          className="cta-buttons"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <button 
            className="cta-button"
            onClick={() => handleCTAClick('Schedule Demo')}
          >
            🎯 Schedule Demo
          </button>
          <button 
            className="cta-button"
            onClick={() => handleCTAClick('Chat with Consultant')}
          >
            💬 Chat with Consultant
          </button>
          <Link to="/biziq" className="cta-button">
            📊 Try BizIQ Free
          </Link>
        </motion.div>

        <motion.div
          className="stats-container"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
        >
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              className="stat-box"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.7 + index * 0.1 }}
            >
              <stat.icon className="stat-icon" />
              <span className="stat-number">{stat.number}</span>
              <span className="stat-label">{stat.label}</span>
            </motion.div>
          ))}
        </motion.div>

        <motion.p
          className="contact-info"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1 }}
        >
          <strong>Contact:</strong> info@aibusinesssupport.com | +91-XXXX-XXXX-XX
        </motion.p>
      </motion.div>
    </div>
  );
};

export default CTASection; 