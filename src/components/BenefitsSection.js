import React from 'react';
import { motion } from 'framer-motion';
import './BenefitsSection.css';

const BenefitsSection = () => {
  const benefits = [
    { text: 'Simple & Intuitive: Designed for non-technical users with step-by-step guidance' },
    { text: 'Multilingual Support: Available in Tamil, English, and Hindi for regional accessibility' },
    { text: 'AI-Powered Intelligence: Advanced algorithms provide actionable business insights' },
    { text: 'Cost-Effective: Affordable pricing model tailored for small business budgets' },
    { text: 'Comprehensive Solution: All-in-one platform eliminating need for multiple tools' },
    { text: 'Scalable Growth: System grows with your business from startup to established enterprise' },
    { text: 'Real-Time Analytics: Instant insights for faster, data-driven decision making' },
    { text: 'Industry Expertise: Built-in knowledge base covering various business sectors' }
  ];

  return (
    <div className="benefits-section">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h2>🌟 Why Choose Our System?</h2>
        
        <motion.ul
          className="benefits-list"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          {benefits.map((benefit, index) => (
            <motion.li
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
            >
              {benefit.text}
            </motion.li>
          ))}
        </motion.ul>
      </motion.div>
    </div>
  );
};

export default BenefitsSection; 