import React from 'react';
import { motion } from 'framer-motion';
import { Rocket, Building, ShoppingCart, Users, Store } from 'lucide-react';
import './TargetMarketSection.css';

const TargetMarketSection = () => {
  const targets = [
    {
      icon: Rocket,
      title: 'New Entrepreneurs',
      desc: 'First-time business owners needing guidance and validation for their ideas'
    },
    {
      icon: Building,
      title: 'MSME Owners',
      desc: 'Small and medium enterprises looking to optimize operations and grow systematically'
    },
    {
      icon: ShoppingCart,
      title: 'Retail Businesses',
      desc: 'Store owners managing inventory, sales forecasting, and customer demand'
    },
    {
      icon: Users,
      title: 'Service Providers',
      desc: 'Professional services tracking project ROI and client profitability'
    },
    {
      icon: Store,
      title: 'Aspiring Franchisees',
      desc: 'Individuals saving towards franchise ownership with systematic planning'
    }
  ];

  return (
    <div className="target-market-section">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h2>🎯 Perfect For</h2>
        
        <div className="features-grid">
          {targets.map((target, index) => (
            <motion.div
              key={index}
              className="feature-card"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 + index * 0.1 }}
              whileHover={{ y: -10 }}
            >
              <div className="feature-icon">
                <target.icon />
              </div>
              <div className="feature-title">{target.title}</div>
              <div className="feature-desc">{target.desc}</div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default TargetMarketSection; 