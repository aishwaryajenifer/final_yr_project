import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthProvider } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ProblemSection from './components/ProblemSection';
import SolutionSection from './components/SolutionSection';
import FeaturesSection from './components/FeaturesSection';
import BenefitsSection from './components/BenefitsSection';
import TargetMarketSection from './components/TargetMarketSection';
import CTASection from './components/CTASection';
import Features from './components/Features';
import BizIQ from './components/BizIQ';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import ExpenseTracker from './components/ExpenseTracker';
import BusinessChatbot from './components/BusinessChatbot';
import './App.css';

function App() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const slides = [
    { id: 0, component: Hero },
    { id: 1, component: ProblemSection },
    { id: 2, component: SolutionSection },
    { id: 3, component: FeaturesSection },
    { id: 4, component: BenefitsSection },
    { id: 5, component: TargetMarketSection },
    { id: 6, component: CTASection }
  ];

  const scrollToSlide = (slideIndex) => {
    setCurrentSlide(slideIndex);
    const element = document.getElementById(`slide-${slideIndex}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleScroll = () => {
    const scrollPosition = window.scrollY + window.innerHeight / 2;
    const slideElements = slides.map((_, index) => 
      document.getElementById(`slide-${index}`)
    );
    
    slideElements.forEach((element, index) => {
      if (element) {
        const elementTop = element.offsetTop;
        const elementBottom = elementTop + element.offsetHeight;
        
        if (scrollPosition >= elementTop && scrollPosition < elementBottom) {
          setCurrentSlide(index);
        }
      }
    });
  };

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          
          <Routes>
            <Route path="/" element={
              <div className="presentation-container">
                <AnimatePresence>
                  {slides.map((slide, index) => {
                    const SlideComponent = slide.component;
                    return (
                      <motion.div
                        key={slide.id}
                        id={`slide-${slide.id}`}
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: index * 0.1 }}
                        className="slide"
                      >
                        <SlideComponent />
                      </motion.div>
                    );
                  })}
                </AnimatePresence>

                {/* Navigation Dots */}
                <div className="navigation">
                  {slides.map((slide, index) => (
                    <div
                      key={slide.id}
                      className={`nav-dot ${currentSlide === index ? 'active' : ''}`}
                      onClick={() => scrollToSlide(index)}
                    />
                  ))}
                </div>
              </div>
            } />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/features" element={<Features />} />
            <Route path="/biziq" element={<BizIQ />} />
            <Route path="/expenses" element={<ExpenseTracker />} />
          </Routes>
          
          {/* Business Chatbot - Available on all pages */}
          <BusinessChatbot />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App; 