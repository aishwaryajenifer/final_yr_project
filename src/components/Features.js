import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Brain, 
  DollarSign, 
  TrendingUp, 
  Target, 
  BarChart3, 
  PieChart, 
  LineChart,
  Users,
  Zap,
  ChevronRight,
  ArrowLeft
} from 'lucide-react';
import BizIQ from './BizIQ';
import ExpenseTracker from './ExpenseTracker';
import SalesForecasting from './SalesForecasting';
import './Features.css';

const Features = () => {
  const [activeModule, setActiveModule] = useState(null);

  const modules = [
    {
      id: 'biziq',
      title: 'BizIQ - Business Analyzer',
      description: 'AI-powered business intelligence and startup success prediction',
      icon: Brain,
      color: '#667eea',
      features: [
        'SWOT Analysis automation',
        'Market opportunity assessment',
        'Competitive landscape mapping',
        'Business viability scoring'
      ],
      component: BizIQ
    },
    {
      id: 'expense',
      title: 'Smart Expense & ROI Tracker',
      description: 'Real-time expense management with intelligent insights',
      icon: DollarSign,
      color: '#10b981',
      features: [
        'Real-time expense categorization',
        'Activity-based cost tracking',
        'ROI calculation per initiative',
        'Profitability insights dashboard'
      ],
      component: ExpenseTracker
    },
    {
      id: 'sales',
      title: 'Sales Forecasting & Inventory AI',
      description: 'Predictive analytics for sales and inventory optimization',
      icon: TrendingUp,
      color: '#f59e0b',
      features: [
        'Predictive sales modeling',
        'Optimal stock level recommendations',
        'Demand pattern analysis',
        'Seasonal trend forecasting'
      ],
      component: SalesForecasting
    }
  ];

  const handleModuleClick = (moduleId) => {
    setActiveModule(moduleId);
  };

  const handleBackClick = () => {
    setActiveModule(null);
  };

  if (activeModule) {
    const module = modules.find(m => m.id === activeModule);
    const ModuleComponent = module.component;
    
    return (
      <div className="features-container">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="module-header"
        >
          <button 
            onClick={handleBackClick}
            className="back-button"
          >
            <ArrowLeft size={20} />
            <span>Back to Features</span>
          </button>
          <div className="module-title">
            <module.icon size={24} style={{ color: module.color }} />
            <h1>{module.title}</h1>
          </div>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="module-content"
        >
          <ModuleComponent />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="features-container">
      {/* Header Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="features-header"
      >
        <div className="header-content">
          <Zap className="header-icon" />
          <h1>AI Business Features</h1>
          <p>Comprehensive suite of AI-powered business tools to accelerate your growth</p>
        </div>
      </motion.div>

      {/* Features Grid */}
      <div className="features-grid">
        {modules.map((module, index) => {
          const IconComponent = module.icon;
          
          return (
            <motion.div
              key={module.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              className="feature-card"
              onClick={() => handleModuleClick(module.id)}
              whileHover={{ 
                scale: 1.02,
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)'
              }}
              whileTap={{ scale: 0.98 }}
            >
              {/* Card Header */}
              <div className="card-header">
                <div className="icon-container" style={{ backgroundColor: `${module.color}15` }}>
                  <IconComponent size={32} style={{ color: module.color }} />
                </div>
                <div className="card-title">
                  <h3>{module.title}</h3>
                  <p>{module.description}</p>
                </div>
              </div>

              {/* Features List */}
              <div className="features-list">
                {module.features.map((feature, featureIndex) => (
                  <motion.div
                    key={featureIndex}
                    className="feature-item"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.8 + index * 0.2 + featureIndex * 0.1 }}
                  >
                    <div className="feature-bullet" style={{ backgroundColor: module.color }} />
                    <span>{feature}</span>
                  </motion.div>
                ))}
              </div>

              {/* Action Button */}
              <div className="card-action">
                <button className="explore-button" style={{ borderColor: module.color, color: module.color }}>
                  <span>Explore Features</span>
                  <ChevronRight size={16} />
                </button>
              </div>

              {/* Visual Elements */}
              <div className="card-visual">
                {module.id === 'biziq' && (
                  <div className="visual-icons">
                    <Target size={20} style={{ color: module.color, opacity: 0.3 }} />
                    <BarChart3 size={24} style={{ color: module.color, opacity: 0.4 }} />
                    <Users size={18} style={{ color: module.color, opacity: 0.3 }} />
                  </div>
                )}
                {module.id === 'expense' && (
                  <div className="visual-icons">
                    <PieChart size={20} style={{ color: module.color, opacity: 0.3 }} />
                    <LineChart size={24} style={{ color: module.color, opacity: 0.4 }} />
                    <BarChart3 size={18} style={{ color: module.color, opacity: 0.3 }} />
                  </div>
                )}
                {module.id === 'sales' && (
                  <div className="visual-icons">
                    <TrendingUp size={20} style={{ color: module.color, opacity: 0.3 }} />
                    <LineChart size={24} style={{ color: module.color, opacity: 0.4 }} />
                    <Target size={18} style={{ color: module.color, opacity: 0.3 }} />
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Bottom CTA Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.8 }}
        className="features-cta"
      >
        <div className="cta-content">
          <h2>Ready to Transform Your Business?</h2>
          <p>Choose any module above to start leveraging AI-powered insights for your business growth.</p>
          <div className="cta-stats">
            <div className="stat-item">
              <div className="stat-number">3</div>
              <div className="stat-label">AI Modules</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">12+</div>
              <div className="stat-label">Features</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">∞</div>
              <div className="stat-label">Possibilities</div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Features;