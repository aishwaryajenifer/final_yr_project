import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  BarChart3, 
  Package, 
  Calendar,
  Target,
  AlertTriangle,
  CheckCircle,
  Clock,
  ArrowUp,
  ArrowDown,
  Zap
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import './AuthForm.css';

const SalesForecasting = () => {
  const [forecastData, setForecastData] = useState([]);
  const [inventoryData, setInventoryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('quarterly');
  const [activeTab, setActiveTab] = useState('forecast');

  // Mock data generation
  useEffect(() => {
    const generateForecastData = () => {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return months.map((month, index) => ({
        month,
        actual: Math.floor(Math.random() * 50000) + 30000,
        predicted: Math.floor(Math.random() * 55000) + 28000,
        confidence: Math.floor(Math.random() * 20) + 80,
        trend: index > 5 ? 'up' : Math.random() > 0.5 ? 'up' : 'down'
      }));
    };

    const generateInventoryData = () => {
      const products = ['Product A', 'Product B', 'Product C', 'Product D', 'Product E'];
      return products.map(product => ({
        product,
        current: Math.floor(Math.random() * 500) + 100,
        optimal: Math.floor(Math.random() * 300) + 200,
        reorderPoint: Math.floor(Math.random() * 100) + 50,
        status: Math.random() > 0.7 ? 'low' : Math.random() > 0.3 ? 'optimal' : 'high',
        turnover: (Math.random() * 10 + 2).toFixed(1)
      }));
    };

    setTimeout(() => {
      setForecastData(generateForecastData());
      setInventoryData(generateInventoryData());
      setLoading(false);
    }, 1000);
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'low': return '#ef4444';
      case 'optimal': return '#10b981';
      case 'high': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'low': return <AlertTriangle size={16} />;
      case 'optimal': return <CheckCircle size={16} />;
      case 'high': return <Clock size={16} />;
      default: return <Clock size={16} />;
    }
  };

  if (loading) {
    return (
      <div className="auth-form-container">
        <div className="auth-form" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Zap className="animate-pulse" size={48} style={{ color: '#f59e0b', marginBottom: '20px' }} />
            <h2>Loading Sales Forecasting AI...</h2>
            <p style={{ color: '#6b7280' }}>Analyzing market patterns and inventory data</p>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-form-container">
      <div className="auth-form" style={{ maxWidth: '1200px' }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="header-section"
          style={{ textAlign: 'center', marginBottom: '32px' }}
        >
          <TrendingUp size={48} style={{ color: '#f59e0b', marginBottom: '16px' }} />
          <h1 style={{ margin: '0 0 8px 0', color: '#1f2937' }}>Sales Forecasting & Inventory AI</h1>
          <p style={{ color: '#6b7280', margin: 0 }}>AI-powered sales predictions and intelligent inventory optimization</p>
        </motion.div>

        {/* Tab Navigation */}
        <div style={{ 
          display: 'flex', 
          marginBottom: '24px', 
          backgroundColor: '#f8fafc', 
          borderRadius: '12px', 
          padding: '4px' 
        }}>
          {[
            { id: 'forecast', label: 'Sales Forecast', icon: TrendingUp },
            { id: 'inventory', label: 'Inventory AI', icon: Package },
            { id: 'insights', label: 'AI Insights', icon: BarChart3 }
          ].map(tab => {
            const IconComponent = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  flex: 1,
                  padding: '12px 16px',
                  border: 'none',
                  borderRadius: '8px',
                  backgroundColor: activeTab === tab.id ? '#ffffff' : 'transparent',
                  color: activeTab === tab.id ? '#1f2937' : '#6b7280',
                  fontWeight: activeTab === tab.id ? '600' : '400',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  transition: 'all 0.2s ease',
                  boxShadow: activeTab === tab.id ? '0 2px 4px rgba(0,0,0,0.1)' : 'none'
                }}
              >
                <IconComponent size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content based on active tab */}
        {activeTab === 'forecast' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Period Selection */}
            <div style={{ marginBottom: '24px', display: 'flex', gap: '12px', alignItems: 'center' }}>
              <span style={{ color: '#374151', fontWeight: '500' }}>Forecast Period:</span>
              {['monthly', 'quarterly', 'yearly'].map(period => (
                <button
                  key={period}
                  onClick={() => setSelectedPeriod(period)}
                  style={{
                    padding: '6px 12px',
                    border: `2px solid ${selectedPeriod === period ? '#f59e0b' : '#e5e7eb'}`,
                    borderRadius: '6px',
                    backgroundColor: selectedPeriod === period ? '#fef3c7' : 'white',
                    color: selectedPeriod === period ? '#92400e' : '#6b7280',
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                    fontSize: '14px'
                  }}
                >
                  {period}
                </button>
              ))}
            </div>

            {/* KPI Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
              <div style={{ 
                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', 
                color: 'white', 
                padding: '20px', 
                borderRadius: '12px' 
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <Target size={20} />
                  <span style={{ fontSize: '14px', opacity: 0.9 }}>Forecast Accuracy</span>
                </div>
                <div style={{ fontSize: '24px', fontWeight: 'bold' }}>94.3%</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', marginTop: '4px' }}>
                  <ArrowUp size={12} />
                  <span>+2.1% vs last month</span>
                </div>
              </div>

              <div style={{ background: '#f8fafc', border: '1px solid #e5e7eb', padding: '20px', borderRadius: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <TrendingUp size={20} style={{ color: '#10b981' }} />
                  <span style={{ fontSize: '14px', color: '#6b7280' }}>Next Month Projection</span>
                </div>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937' }}>$127K</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', marginTop: '4px', color: '#10b981' }}>
                  <ArrowUp size={12} />
                  <span>+8.2% growth expected</span>
                </div>
              </div>

              <div style={{ background: '#f8fafc', border: '1px solid #e5e7eb', padding: '20px', borderRadius: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <Calendar size={20} style={{ color: '#6366f1' }} />
                  <span style={{ fontSize: '14px', color: '#6b7280' }}>Peak Season</span>
                </div>
                <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#1f2937' }}>Dec - Feb</div>
                <div style={{ fontSize: '12px', marginTop: '4px', color: '#6b7280' }}>
                  Prepare for 40% increase
                </div>
              </div>
            </div>

            {/* Sales Forecast Chart */}
            <div style={{ 
              background: 'white', 
              border: '1px solid #e5e7eb', 
              borderRadius: '12px', 
              padding: '24px',
              marginBottom: '24px'
            }}>
              <h3 style={{ margin: '0 0 20px 0', color: '#1f2937' }}>Sales Forecast vs Actual</h3>
              <div style={{ height: '300px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={forecastData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, '']} />
                    <Line 
                      type="monotone" 
                      dataKey="actual" 
                      stroke="#10b981" 
                      strokeWidth={3}
                      name="Actual Sales"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="predicted" 
                      stroke="#f59e0b" 
                      strokeWidth={3}
                      strokeDasharray="5 5"
                      name="Predicted Sales"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'inventory' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Inventory Overview */}
            <div style={{ 
              background: 'white', 
              border: '1px solid #e5e7eb', 
              borderRadius: '12px', 
              padding: '24px',
              marginBottom: '24px'
            }}>
              <h3 style={{ margin: '0 0 20px 0', color: '#1f2937' }}>Inventory Status Overview</h3>
              
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #f3f4f6' }}>
                      <th style={{ textAlign: 'left', padding: '12px 8px', color: '#6b7280', fontWeight: '500' }}>Product</th>
                      <th style={{ textAlign: 'center', padding: '12px 8px', color: '#6b7280', fontWeight: '500' }}>Current Stock</th>
                      <th style={{ textAlign: 'center', padding: '12px 8px', color: '#6b7280', fontWeight: '500' }}>Optimal Level</th>
                      <th style={{ textAlign: 'center', padding: '12px 8px', color: '#6b7280', fontWeight: '500' }}>Turnover Rate</th>
                      <th style={{ textAlign: 'center', padding: '12px 8px', color: '#6b7280', fontWeight: '500' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inventoryData.map((item, index) => (
                      <tr key={index} style={{ borderBottom: '1px solid #f3f4f6' }}>
                        <td style={{ padding: '16px 8px', fontWeight: '500', color: '#1f2937' }}>{item.product}</td>
                        <td style={{ textAlign: 'center', padding: '16px 8px', color: '#374151' }}>{item.current}</td>
                        <td style={{ textAlign: 'center', padding: '16px 8px', color: '#374151' }}>{item.optimal}</td>
                        <td style={{ textAlign: 'center', padding: '16px 8px', color: '#374151' }}>{item.turnover}x</td>
                        <td style={{ textAlign: 'center', padding: '16px 8px' }}>
                          <div style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '4px 8px',
                            borderRadius: '6px',
                            backgroundColor: `${getStatusColor(item.status)}15`,
                            color: getStatusColor(item.status),
                            fontSize: '12px',
                            fontWeight: '500'
                          }}>
                            {getStatusIcon(item.status)}
                            {item.status}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Inventory Chart */}
            <div style={{ 
              background: 'white', 
              border: '1px solid #e5e7eb', 
              borderRadius: '12px', 
              padding: '24px'
            }}>
              <h3 style={{ margin: '0 0 20px 0', color: '#1f2937' }}>Current vs Optimal Stock Levels</h3>
              <div style={{ height: '300px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={inventoryData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="product" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="current" fill="#3b82f6" name="Current Stock" />
                    <Bar dataKey="optimal" fill="#10b981" name="Optimal Level" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'insights' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div style={{ 
              background: 'white', 
              border: '1px solid #e5e7eb', 
              borderRadius: '12px', 
              padding: '32px',
              textAlign: 'center'
            }}>
              <Zap size={64} style={{ color: '#f59e0b', marginBottom: '24px' }} />
              <h2 style={{ margin: '0 0 16px 0', color: '#1f2937' }}>AI Insights Coming Soon</h2>
              <p style={{ color: '#6b7280', marginBottom: '32px', maxWidth: '500px', margin: '0 auto 32px' }}>
                Advanced AI algorithms are being developed to provide deep insights into your sales patterns, 
                customer behavior, and market trends. This feature will include predictive analytics, 
                automated recommendations, and intelligent alerts.
              </p>
              
              <div style={{ 
                background: '#fef3c7', 
                border: '1px solid #fbbf24', 
                borderRadius: '8px', 
                padding: '16px',
                marginBottom: '24px'
              }}>
                <h4 style={{ margin: '0 0 12px 0', color: '#92400e' }}>Upcoming Features:</h4>
                <ul style={{ 
                  listStyle: 'none', 
                  padding: 0, 
                  margin: 0, 
                  color: '#92400e',
                  textAlign: 'left'
                }}>
                  <li style={{ marginBottom: '8px' }}>✨ Customer behavior pattern analysis</li>
                  <li style={{ marginBottom: '8px' }}>🎯 Automated pricing optimization suggestions</li>
                  <li style={{ marginBottom: '8px' }}>📊 Market trend correlation analysis</li>
                  <li style={{ marginBottom: '8px' }}>🔮 Demand prediction with weather/events data</li>
                  <li>🚨 Intelligent low-stock and overstock alerts</li>
                </ul>
              </div>

              <button
                style={{
                  padding: '12px 24px',
                  border: '2px solid #f59e0b',
                  borderRadius: '8px',
                  backgroundColor: 'transparent',
                  color: '#f59e0b',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = '#f59e0b';
                  e.target.style.color = 'white';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = 'transparent';
                  e.target.style.color = '#f59e0b';
                }}
              >
                Notify Me When Available
              </button>
            </div>
          </motion.div>
        )}

        {/* Demo Notice */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.8 }}
          style={{ 
            background: '#f0f9ff', 
            border: '1px solid #0ea5e9', 
            borderRadius: '8px', 
            padding: '16px',
            marginTop: '24px',
            textAlign: 'center'
          }}
        >
          <p style={{ margin: 0, color: '#0369a1', fontSize: '14px' }}>
            <strong>Demo Mode:</strong> This is a preview of the Sales Forecasting & Inventory AI module. 
            Data shown is simulated for demonstration purposes. The full version will integrate with your real business data.
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default SalesForecasting;