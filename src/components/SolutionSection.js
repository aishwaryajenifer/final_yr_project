import React from 'react';
import { motion } from 'framer-motion';
import { Brain, DollarSign, Target, Bot } from 'lucide-react';
import './SolutionSection.css';

const SolutionSection = () => {
  const features = [
    {
      icon: Brain,
      title: 'Smart Business Intelligence',
      desc: 'AI-driven insights and analysis to guide critical business decisions'
    },
    {
      icon: DollarSign,
      title: 'Financial Management',
      desc: 'Comprehensive expense tracking and ROI analysis for every business activity'
    },
    {
      icon: Target,
      title: 'Predictive Analytics',
      desc: 'Advanced forecasting for sales and inventory optimization'
    },
    {
      icon: Bot,
      title: '24/7 Virtual Consultant',
      desc: 'Multi-language AI chatbot providing instant business guidance'
    }
  ];

  return (
    <div className="solution-slide">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h2>💡 Our AI-Powered Solution</h2>
        <p className="subtitle">
          A comprehensive, intelligent business support ecosystem designed specifically for MSMEs and new entrepreneurs
        </p>
        
        <div className="features-grid">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              className="feature-card"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 + index * 0.1 }}
              whileHover={{ y: -10 }}
            >
              <div className="feature-icon">
                <feature.icon />
              </div>
              <div className="feature-title">{feature.title}</div>
              <div className="feature-desc">{feature.desc}</div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default SolutionSection; 