import React from 'react';
import { motion } from 'framer-motion';
import { TrendingDown, AlertTriangle, Users, DollarSign } from 'lucide-react';
import './ProblemSection.css';

const ProblemSection = () => {
  const stats = [
    { number: '80%', label: 'of startups fail within 5 years', icon: TrendingDown },
    { number: '65%', label: 'struggle with financial planning', icon: DollarSign },
    { number: '70%', label: 'lack proper market analysis', icon: AlertTriangle }
  ];

  const problems = [
    'Limited access to business expertise and guidance',
    'Poor financial tracking and ROI visibility',
    'Inadequate market research and validation',
    'Inventory mismanagement and sales forecasting issues',
    'Language barriers in accessing business tools'
  ];

  return (
    <div className="problem-slide">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h2>📊 The Challenge for Small Businesses</h2>
        
        <div className="stats-container">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              className="stat-box"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 + index * 0.1 }}
            >
              <stat.icon className="stat-icon" />
              <span className="stat-number">{stat.number}</span>
              <span className="stat-label">{stat.label}</span>
            </motion.div>
          ))}
        </div>

        <motion.ul
          className="benefits-list"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
        >
          {problems.map((problem, index) => (
            <motion.li
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.7 + index * 0.1 }}
            >
              {problem}
            </motion.li>
          ))}
        </motion.ul>
      </motion.div>
    </div>
  );
};

export default ProblemSection; 