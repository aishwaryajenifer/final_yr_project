import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { MessageCircle, Send, Bot, User, Loader, X, Minimize2, Maximize2, Settings, TrendingUp } from 'lucide-react';
import './BusinessChatbot.css';

const BusinessChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [showProfileSetup, setShowProfileSetup] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  const [conversationCount, setConversationCount] = useState(0);
  const [userProfile, setUserProfile] = useState({
    businessType: null,
    companySize: null,
    primaryChallenges: [],
    interactionCount: 0
  });
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Initialize personalized greeting
  useEffect(() => {
    const getPersonalizedGreeting = () => {
      const hour = new Date().getHours();
      const greeting = hour < 12 ? 'Good morning!' : hour < 18 ? 'Good afternoon!' : 'Good evening!';
      
      return `${greeting} 🤖 I'm your AI Business Assistant, powered by advanced machine learning algorithms. I specialize in providing personalized business insights tailored to your specific industry and company size. 

To give you the most relevant advice, let me know:
• What type of business do you run?
• What's your biggest challenge right now?
• What size is your company?

I can help with financial planning, business strategies, market analysis, AI implementation, and much more. How can I assist you today?`;
    };

    setMessages([{
      id: 1,
      text: getPersonalizedGreeting(),
      sender: 'bot',
      timestamp: new Date(),
      isPersonalized: true
    }]);
  }, [sessionId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      text: inputMessage.trim(),
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);
    setConversationCount(prev => prev + 1);

    try {
      const response = await axios.post('/api/chatbot', {
        message: userMessage.text,
        context: 'ai_business_support',
        sessionId: sessionId,
        userInfo: userProfile
      });

      const botMessage = {
        id: Date.now() + 1,
        text: response.data.response,
        sender: 'bot',
        timestamp: new Date(),
        isAI: true,
        isPersonalized: true
      };

      setMessages(prev => [...prev, botMessage]);

      // Update user profile from response
      if (response.data.userProfile) {
        setUserProfile(response.data.userProfile);
        // Profile updated - no need to reload questions since we removed them
      }
    } catch (error) {
      console.error('AI Chatbot error:', error);
      const errorMessage = {
        id: Date.now() + 1,
        text: "I apologize, but I'm experiencing technical difficulties. My AI systems are temporarily unavailable. Please try again in a moment.",
        sender: 'bot',
        timestamp: new Date(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGetPersonalizedAdvice = async () => {
    const adviceRequest = "Get Personalized Advice";
    
    const userMessage = {
      id: Date.now(),
      text: adviceRequest,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setConversationCount(prev => prev + 1);

    try {
      const response = await axios.post('/api/chatbot', {
        message: adviceRequest,
        context: 'personalized_advice_request',
        sessionId: sessionId,
        userInfo: userProfile,
        requestType: 'personalized_advice'
      });

      const botMessage = {
        id: Date.now() + 1,
        text: response.data.response,
        sender: 'bot',
        timestamp: new Date(),
        isAI: true,
        isPersonalized: true
      };

      setMessages(prev => [...prev, botMessage]);

      // Update user profile from response
      if (response.data.userProfile) {
        setUserProfile(response.data.userProfile);
      }
    } catch (error) {
      console.error('AI Chatbot error:', error);
      const errorMessage = {
        id: Date.now() + 1,
        text: "I apologize, but I'm experiencing technical difficulties. Please try again in a moment.",
        sender: 'bot',
        timestamp: new Date(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleProfileUpdate = async (profileData) => {
    try {
      await axios.post(`/api/chatbot/profile/${sessionId}`, profileData);
      setUserProfile(prev => ({ ...prev, ...profileData }));
      setShowProfileSetup(false);
      
      // Add a message about profile update
      const profileMessage = {
        id: Date.now(),
        text: `Perfect! I've updated your profile. You're in the ${profileData.businessType || 'business'} industry${profileData.companySize ? ` with a ${profileData.companySize} company` : ''}. This helps me provide more personalized advice for your specific situation.`,
        sender: 'bot',
        timestamp: new Date(),
        isAI: true,
        isPersonalized: true
      };
      setMessages(prev => [...prev, profileMessage]);
    } catch (error) {
      console.error('Failed to update profile:', error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (timestamp) => {
    return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const ProfileSetupModal = () => (
    <div className="profile-setup-modal">
      <div className="profile-setup-content">
        <h3>🎯 Let's Personalize Your Experience</h3>
        <p>Help me provide better, more relevant business advice:</p>
        
        <div className="profile-form">
          <div className="form-group">
            <label>What type of business do you run?</label>
            <select 
              onChange={(e) => setUserProfile(prev => ({ ...prev, businessType: e.target.value }))}
              value={userProfile.businessType || ''}
            >
              <option value="">Select your industry...</option>
              <option value="restaurant">Restaurant/Food Service</option>
              <option value="retail">Retail/E-commerce</option>
              <option value="technology">Technology/Software</option>
              <option value="consulting">Consulting/Professional Services</option>
              <option value="manufacturing">Manufacturing</option>
              <option value="healthcare">Healthcare</option>
              <option value="education">Education</option>
              <option value="finance">Finance/Banking</option>
              <option value="real estate">Real Estate</option>
            </select>
          </div>
          
          <div className="form-group">
            <label>What's your company size?</label>
            <select 
              onChange={(e) => setUserProfile(prev => ({ ...prev, companySize: e.target.value }))}
              value={userProfile.companySize || ''}
            >
              <option value="">Select company size...</option>
              <option value="startup">Startup (0-10 employees)</option>
              <option value="small">Small Business (11-50 employees)</option>
              <option value="medium">Medium Company (51-200 employees)</option>
              <option value="large">Large Enterprise (200+ employees)</option>
            </select>
          </div>
          
          <div className="profile-actions">
            <button 
              className="profile-btn secondary"
              onClick={() => setShowProfileSetup(false)}
            >
              Skip for now
            </button>
            <button 
              className="profile-btn primary"
              onClick={() => handleProfileUpdate(userProfile)}
              disabled={!userProfile.businessType && !userProfile.companySize}
            >
              Save & Continue
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Main component render
  return (
    <>
      {/* Profile Setup Modal */}
      {showProfileSetup && <ProfileSetupModal />}

      {/* Chatbot Toggle Button */}
      {!isOpen && (
        <button
          className="chatbot-toggle-btn"
          onClick={() => setIsOpen(true)}
          title="Open Business Assistant"
        >
          <MessageCircle size={24} />
          <span className="chatbot-toggle-text">
            AI Business Assistant
            {userProfile.businessType && (
              <span className="profile-indicator">
                {userProfile.businessType} • {userProfile.interactionCount} chats
              </span>
            )}
          </span>
        </button>
      )}

      {/* Chatbot Window */}
      {isOpen && (
        <div className={`chatbot-window ${isMinimized ? 'minimized' : ''}`}>
          {/* Header */}
          <div className="chatbot-header">
            <div className="chatbot-header-info">
              <Bot size={20} />
              <div>
                <h3>AI Business Assistant</h3>
                <span className="status-indicator">
                  AI Online • {conversationCount} exchanges
                  {userProfile.businessType && (
                    <span className="profile-tag">
                      {userProfile.businessType}
                      {userProfile.companySize && ` • ${userProfile.companySize}`}
                    </span>
                  )}
                </span>
              </div>
            </div>
            <div className="chatbot-header-actions">
              <button
                onClick={() => setShowProfileSetup(true)}
                className="settings-btn"
                title="Personalize Experience"
              >
                <Settings size={16} />
              </button>
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="minimize-btn"
                title={isMinimized ? "Maximize" : "Minimize"}
              >
                {isMinimized ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="close-btn"
                title="Close"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          {!isMinimized && (
            <>
              <div className="chatbot-messages">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`message ${message.sender} ${message.isPersonalized ? 'personalized' : ''}`}
                  >
                    <div className="message-avatar">
                      {message.sender === 'bot' ? (
                        <Bot size={16} />
                      ) : (
                        <User size={16} />
                      )}
                    </div>
                    <div className="message-content">
                      <div className="message-text">
                        {message.isPersonalized && message.sender === 'bot' && (
                          <div className="personalized-indicator">
                            <TrendingUp size={12} />
                            <span>Personalized for you</span>
                          </div>
                        )}
                        {message.text}
                      </div>
                      <div className="message-time">
                        {formatTime(message.timestamp)}
                      </div>
                    </div>
                  </div>
                ))}
                
                {isLoading && (
                  <div className="message bot">
                    <div className="message-avatar">
                      <Bot size={16} />
                    </div>
                    <div className="message-content">
                      <div className="message-text">
                        <Loader className="loading-spinner" size={16} />
                        Analyzing your business context...
                      </div>
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>

              {/* Personalized Advice Section */}
              {(messages.length <= 2 || (!userProfile.businessType && messages.length <= 5)) && (
                <div className="quick-questions">
                  <h4>🎯 AI-Powered Business Consulting</h4>
                  <p className="advice-description">
                    Get tailored business recommendations based on your industry, company size, and current challenges.
                  </p>
                  
                  <div className="personalized-advice-container">
                    <button
                      className="get-advice-btn"
                      onClick={handleGetPersonalizedAdvice}
                      disabled={isLoading}
                    >
                      <TrendingUp size={20} />
                      <div className="advice-btn-content">
                        <span className="advice-btn-title">Get Personalized Advice</span>
                        <span className="advice-btn-subtitle">
                          {userProfile.businessType 
                            ? `Tailored for ${userProfile.businessType} ${userProfile.companySize || 'business'}`
                            : 'Custom recommendations for your business'
                          }
                        </span>
                      </div>
                    </button>
                  </div>
                  
                  {!userProfile.businessType && (
                    <div className="personalization-cta">
                      <button 
                        className="personalize-btn"
                        onClick={() => setShowProfileSetup(true)}
                      >
                        <Settings size={16} />
                        Complete your profile for better recommendations
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Input Area */}
              <div className="chatbot-input">
                <div className="input-container">
                  <textarea
                    ref={inputRef}
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder={
                      userProfile.businessType 
                        ? `Ask me anything about ${userProfile.businessType} business, finance, or strategy...`
                        : "Ask me anything about business, finance, or strategy..."
                    }
                    rows="1"
                    disabled={isLoading}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={!inputMessage.trim() || isLoading}
                    className="send-btn"
                  >
                    <Send size={16} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
};

export default BusinessChatbot;
