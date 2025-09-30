import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { 
  BarChart3, 
  DollarSign, 
  TrendingUp, 
  Users, 
  Calendar,
  Bell,
  Settings,
  Activity,
  Target,
  Briefcase,
  MessageSquare,
  PieChart,
  Clock,
  CheckCircle
} from 'lucide-react';
import './Dashboard.css';

function Dashboard() {
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [notifications] = useState([
    {
      id: 1,
      title: 'Welcome to your Dashboard!',
      message: 'Complete your profile to get personalized business insights.',
      time: '2 min ago',
      type: 'info',
      unread: true
    },
    {
      id: 2,
      title: 'New AI Insights Available',
      message: 'Your business analytics report is ready for review.',
      time: '1 hour ago',
      type: 'success',
      unread: true
    },
    {
      id: 3,
      title: 'Expense Tracking Reminder',
      message: "Don't forget to log today's business expenses.",
      time: '3 hours ago',
      type: 'warning',
      unread: false
    }
  ]);

  const [stats] = useState({
    totalRevenue: 124500,
    monthlyGrowth: 12.5,
    activeProjects: 8,
    teamMembers: 24
  });

  const [recentActivities] = useState([
    {
      id: 1,
      action: 'Generated BizIQ Report',
      description: 'AI analysis completed for Q4 projections',
      time: '30 min ago',
      icon: BarChart3,
      color: '#3b82f6'
    },
    {
      id: 2,
      action: 'Expense Added',
      description: 'Office supplies - $245.50',
      time: '2 hours ago',
      icon: DollarSign,
      color: '#10b981'
    },
    {
      id: 3,
      action: 'Chatbot Conversation',
      description: 'Marketing strategy discussion',
      time: '4 hours ago',
      icon: MessageSquare,
      color: '#8b5cf6'
    },
    {
      id: 4,
      action: 'Profile Updated',
      description: 'Business information completed',
      time: '1 day ago',
      icon: Settings,
      color: '#f59e0b'
    }
  ]);

  const [quickActions] = useState([
    {
      title: 'AI Business Analysis',
      description: 'Get insights with BizIQ',
      icon: BarChart3,
      color: '#3b82f6',
      path: '/biziq'
    },
    {
      title: 'Expense Tracker',
      description: 'Log and track expenses',
      icon: DollarSign,
      color: '#10b981',
      path: '/expenses'
    },
    {
      title: 'Business Chat',
      description: 'AI-powered assistance',
      icon: MessageSquare,
      color: '#8b5cf6',
      action: 'chat'
    },
    {
      title: 'Analytics Report',
      description: 'View detailed reports',
      icon: PieChart,
      color: '#f59e0b',
      path: '/analytics'
    }
  ]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date) => {
    return date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString([], { 
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const handleQuickAction = (action) => {
    if (action.action === 'chat') {
      // Trigger chatbot opening (this would need to be implemented)
      console.log('Opening chatbot...');
    } else if (action.path) {
      window.location.href = action.path;
    }
  };

  const unreadNotifications = notifications.filter(n => n.unread).length;

  return (
    <div className="dashboard">
      <div className="dashboard-container">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="dashboard-header"
        >
          <div className="header-content">
            <div className="welcome-section">
              <h1 className="dashboard-title">
                {getGreeting()}, {user?.name || 'User'}! 👋
              </h1>
              <p className="dashboard-subtitle">
                Here's what's happening with your business today
              </p>
            </div>
            <div className="header-info">
              <div className="time-display">
                <div className="current-time">{formatTime(currentTime)}</div>
                <div className="current-date">{formatDate(currentTime)}</div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="stats-grid"
        >
          <div className="stat-card">
            <div className="stat-icon revenue">
              <DollarSign size={24} />
            </div>
            <div className="stat-info">
              <h3 className="stat-value">${stats.totalRevenue.toLocaleString()}</h3>
              <p className="stat-label">Total Revenue</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon growth">
              <TrendingUp size={24} />
            </div>
            <div className="stat-info">
              <h3 className="stat-value">+{stats.monthlyGrowth}%</h3>
              <p className="stat-label">Monthly Growth</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon projects">
              <Briefcase size={24} />
            </div>
            <div className="stat-info">
              <h3 className="stat-value">{stats.activeProjects}</h3>
              <p className="stat-label">Active Projects</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon team">
              <Users size={24} />
            </div>
            <div className="stat-info">
              <h3 className="stat-value">{stats.teamMembers}</h3>
              <p className="stat-label">Team Members</p>
            </div>
          </div>
        </motion.div>

        {/* Main Content Grid */}
        <div className="dashboard-grid">
          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="dashboard-card quick-actions-card"
          >
            <div className="card-header">
              <h2 className="card-title">
                <Target size={20} />
                Quick Actions
              </h2>
            </div>
            <div className="quick-actions-grid">
              {quickActions.map((action, index) => (
                <motion.button
                  key={index}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="quick-action-btn"
                  onClick={() => handleQuickAction(action)}
                  style={{ '--accent-color': action.color }}
                >
                  <div className="action-icon">
                    <action.icon size={20} />
                  </div>
                  <div className="action-content">
                    <h4 className="action-title">{action.title}</h4>
                    <p className="action-description">{action.description}</p>
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="dashboard-card activity-card"
          >
            <div className="card-header">
              <h2 className="card-title">
                <Activity size={20} />
                Recent Activity
              </h2>
            </div>
            <div className="activity-list">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="activity-item">
                  <div 
                    className="activity-icon"
                    style={{ backgroundColor: activity.color + '20', color: activity.color }}
                  >
                    <activity.icon size={16} />
                  </div>
                  <div className="activity-content">
                    <h4 className="activity-action">{activity.action}</h4>
                    <p className="activity-description">{activity.description}</p>
                    <div className="activity-time">
                      <Clock size={12} />
                      <span>{activity.time}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Notifications */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="dashboard-card notifications-card"
          >
            <div className="card-header">
              <h2 className="card-title">
                <Bell size={20} />
                Notifications
                {unreadNotifications > 0 && (
                  <span className="notification-badge">{unreadNotifications}</span>
                )}
              </h2>
            </div>
            <div className="notifications-list">
              {notifications.map((notification) => (
                <div 
                  key={notification.id} 
                  className={`notification-item ${notification.unread ? 'unread' : ''} ${notification.type}`}
                >
                  <div className="notification-content">
                    <h4 className="notification-title">{notification.title}</h4>
                    <p className="notification-message">{notification.message}</p>
                    <div className="notification-time">{notification.time}</div>
                  </div>
                  {notification.unread && (
                    <div className="unread-indicator" />
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;