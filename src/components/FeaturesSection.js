import React from 'react';
import { motion } from 'framer-motion';
import { Search, TrendingUp, Zap, Users, Store } from 'lucide-react';
import './FeaturesSection.css';

const FeaturesSection = () => {
  const features = [
    {
      icon: Search,
      title: 'BizIQ - Business Analyzer',
      desc: [
        'SWOT Analysis automation',
        'Market opportunity assessment',
        'Competitive landscape mapping',
        'Business viability scoring'
      ]
    },
    {
      icon: TrendingUp,
      title: 'Smart Expense & ROI Tracker',
      desc: [
        'Real-time expense categorization',
        'Activity-based cost tracking',
        'ROI calculation per initiative',
        'Profitability insights dashboard'
      ]
    },
    {
      icon: Zap,
      title: 'Sales Forecasting & Inventory AI',
      desc: [
        'Predictive sales modeling',
        'Optimal stock level recommendations',
        'Demand pattern analysis',
        'Automated reorder alerts'
      ]
    },
    {
      icon: Users,
      title: 'Virtual Business Consultant',
      desc: [
        '24/7 multilingual support',
        'Industry-specific guidance',
        'Step-by-step business planning',
        'Regulatory compliance assistance'
      ]
    },
    {
      icon: Store,
      title: 'Franchise Saver Wallet',
      desc: [
        'Goal-based savings plans',
        'Franchise opportunity matching',
        'Investment milestone tracking',
        'Financial readiness assessment'
      ]
    }
  ];

  return (
    <div className="features-section">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h2>🎯 Core Features Breakdown</h2>
        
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
              <div className="feature-desc">
                {feature.desc.map((item, idx) => (
                  <div key={idx} className="feature-item">• {item}</div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default FeaturesSection; 