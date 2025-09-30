import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { 
  PieChart, Pie, Cell, Tooltip as ReTooltip, ResponsiveContainer, 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Legend
} from 'recharts';
import { 
  Upload, FileText, DollarSign, Loader, Download, 
  TrendingUp, Package, AlertCircle, CheckCircle,
  Filter, Calendar, RefreshCw
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend as ChartLegend,
  ArcElement,
} from 'chart.js';
import { Bar as ChartBar, Line as ChartLine, Pie as ChartPie } from 'react-chartjs-2';
import './AuthForm.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  ChartLegend
);

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6', '#f43f5e', '#84cc16'];

const ENTITY_TYPES = {
  'Revenue': { color: '#10b981', icon: '💰' },
  'Expense': { color: '#ef4444', icon: '💸' },
  'ROI': { color: '#3b82f6', icon: '📈' },
  'Earnings': { color: '#8b5cf6', icon: '💼' },
  'Ratio': { color: '#f59e0b', icon: '📊' },
  'Date': { color: '#14b8a6', icon: '📅' },
  'Market Event': { color: '#f43f5e', icon: '📰' },
  'Other': { color: '#64748b', icon: '📋' }
};

function ExpenseTracker() {
  const [form, setForm] = useState({ amount: '', category: 'Food', merchant: '', note: '' });
  const [summary, setSummary] = useState({ total: 0, by_category: [], by_day: [] });
  const [recent, setRecent] = useState([]);
  const sinceRef = useRef(null);
  
  // PDF Upload and FastAPI Integration states
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [extractedEntities, setExtractedEntities] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [processingStatus, setProcessingStatus] = useState('');
  const fileInputRef = useRef(null);

  // UI State
  const [activeView, setActiveView] = useState('overview'); // overview, charts, entities
  const [selectedEntityType, setSelectedEntityType] = useState('all');
  const [isExporting, setIsExporting] = useState(false);

  // Computed values
  const pieData = useMemo(() => summary.by_category || [], [summary]);
  const lineData = useMemo(() => summary.by_day || [], [summary]);
  const inr = useMemo(() => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }), []);
  const inr2 = useMemo(() => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }), []);
  const totalSpend = useMemo(() => Number(summary.total || 0), [summary]);
  const avgDaily = useMemo(() => {
    const arr = lineData || [];
    if (!arr.length) return 0;
    const sum = arr.reduce((a, b) => a + Number(b.amount || 0), 0);
    return sum / arr.length;
  }, [lineData]);

  const loadSummary = async () => {
    try {
      const res = await axios.get('/api/expenses/summary');
      setSummary(res.data);
    } catch (e) {
      // keep UI responsive if backend not ready
    }
  };

  const loadRecent = async () => {
    try {
      const params = sinceRef.current ? { since: sinceRef.current } : {};
      const res = await axios.get('/api/expenses', { params });
      const items = res.data.items || [];
      setRecent((prev) => {
        const merged = [...prev, ...items];
        return merged.sort((a, b) => (a.ts || 0) - (b.ts || 0)).slice(-20);
      });
      if (items.length > 0) {
        const lastTs = items[items.length - 1].ts;
        sinceRef.current = lastTs;
      }
    } catch (e) {
      // ignore until backend is up
    }
  };

  useEffect(() => {
    loadSummary();
    loadRecent();
    let sse;
    try {
      sse = new EventSource('/api/expenses/stream');
      sse.onmessage = (evt) => {
        try {
          const msg = JSON.parse(evt.data);
          if (msg.type === 'expense') {
            setRecent((prev) => [...prev.slice(-19), msg.payload]);
            loadSummary();
            sinceRef.current = msg.payload.ts;
          }
        } catch {}
      };
    } catch {}
    return () => sse && sse.close && sse.close();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      amount: parseFloat(form.amount || '0'),
      category: form.category,
      merchant: form.merchant,
      note: form.note,
      ts: Date.now() / 1000,
    };
    try {
      await axios.post('/api/expenses', payload);
      loadSummary(); // Refresh summary after adding expense
    } catch (e) {
      // ignore on failure
    }
    setForm({ amount: '', category: 'Food', merchant: '', note: '' });
  };

  // PDF Upload Functions with FastAPI Integration
  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type === 'application/pdf') {
        handleFileUpload(file);
      } else {
        setUploadError('Please upload a PDF file only.');
      }
    }
  }, []);

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type === 'application/pdf') {
        handleFileUpload(file);
      } else {
        setUploadError('Please upload a PDF file only.');
      }
    }
  };

  const handleFileUpload = async (file) => {
    setIsUploading(true);
    setUploadError('');
    setUploadSuccess(false);
    setExtractedEntities(null);
    setProcessingStatus('Uploading file...');

    const formData = new FormData();
    formData.append('file', file);

    try {
      setProcessingStatus('Processing PDF with AI...');
      
      // Send to FastAPI backend with improved error handling
      const response = await axios.post('http://localhost:8000/process/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 90000, // 90 second timeout for PDF processing
      });
      
      console.log('FastAPI Response:', response.data);
      
      // Handle error responses from backend
      if (response.data && response.data.error) {
        throw new Error(response.data.error);
      }
      
      // Handle successful response with entities
      if (response.data && response.data.entities) {
        setExtractedEntities(response.data.entities);
        setUploadSuccess(true);
        setProcessingStatus(`Processing completed! Found ${response.data.total_entities || response.data.entities.length} entities.`);
        
        // Merge with existing expenses
        await mergeExtractedEntities(response.data.entities);
      } else {
        throw new Error('No entities found in the response. The PDF may not contain recognizable financial data.');
      }
      
    } catch (error) {
      console.error('FastAPI Upload error:', error);
      
      // Handle different types of errors with user-friendly messages
      if (error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
        setUploadError('❌ FastAPI backend not running. Please start the FastAPI server on http://localhost:8000 and try again.');
      } else if (error.response?.status === 400) {
        // Handle backend validation errors
        const errorDetail = error.response.data?.detail || error.response.data?.error || 'Invalid request';
        setUploadError(`❌ ${errorDetail}`);
      } else if (error.response?.status === 422) {
        setUploadError('❌ Invalid file format. Please upload a valid PDF file.');
      } else if (error.response?.status === 500) {
        setUploadError('❌ Server error processing PDF. The file may be corrupted or contain unsupported content.');
      } else if (error.message.includes('timeout')) {
        setUploadError('❌ Processing timeout. The PDF file may be too large or complex. Please try a smaller file.');
      } else if (error.message.includes('Could not extract text from PDF')) {
        setUploadError('❌ Could not extract text from PDF. The file may be scanned or password-protected.');
      } else if (error.message.includes('Empty text extracted from PDF')) {
        setUploadError('❌ No readable text found in PDF. Please ensure the PDF contains text content.');
      } else if (error.message.includes('No entities found')) {
        setUploadError('⚠️ PDF processed successfully, but no financial entities were detected. Try uploading a document with financial data.');
      } else if (error.response?.data?.error) {
        setUploadError(`❌ ${error.response.data.error}`);
      } else {
        setUploadError('❌ Failed to process PDF. Please check the file format and ensure the FastAPI server is running.');
      }
    } finally {
      setIsUploading(false);
      // Keep success message visible for a few seconds
      if (!uploadError) {
        setTimeout(() => setProcessingStatus(''), 3000);
      } else {
        setProcessingStatus('');
      }
    }
  };

  const mergeExtractedEntities = async (entities) => {
    // Convert extracted financial entities to expense entries
    const expenseEntities = entities.filter(entity => 
      entity.entity_group === 'Expense' && entity.value && entity.value > 0
    );
    
    for (const entity of expenseEntities) {
      const expensePayload = {
        amount: entity.value,
        category: entity.label || 'Other',
        merchant: 'PDF Extract',
        note: `Extracted: ${entity.text}`,
        ts: Date.now() / 1000,
      };
      
      try {
        await axios.post('/api/expenses', expensePayload);
      } catch (e) {
        console.error('Error adding extracted expense:', e);
      }
    }
    
    // Refresh summary after merging
    setTimeout(() => {
      loadSummary();
      loadRecent();
    }, 1000);
  };

  const resetUpload = () => {
    setUploadError('');
    setUploadSuccess(false);
    setExtractedEntities(null);
    setProcessingStatus('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Export functionality
  const exportToExcel = async () => {
    if (!extractedEntities || extractedEntities.length === 0) {
      alert('No financial entities to export');
      return;
    }

    setIsExporting(true);
    
    try {
      // Prepare data for Excel export
      const exportData = extractedEntities.map((entity, index) => ({
        ID: index + 1,
        Text: entity.text,
        Label: entity.label,
        Value: entity.value || '',
        Confidence: entity.confidence ? (entity.confidence * 100).toFixed(1) + '%' : '',
        Entity_Group: entity.entity_group,
        Start_Position: entity.start,
        End_Position: entity.end,
        Extracted_Date: new Date().toISOString().split('T')[0]
      }));

      // Create workbook
      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Financial Entities');

      // Add summary sheet
      const summaryData = Object.entries(
        extractedEntities.reduce((acc, entity) => {
          acc[entity.entity_group] = (acc[entity.entity_group] || 0) + 1;
          return acc;
        }, {})
      ).map(([type, count]) => ({ Entity_Type: type, Count: count }));

      const summaryWs = XLSX.utils.json_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(wb, summaryWs, 'Summary');

      // Save file
      const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      saveAs(data, `financial_entities_${new Date().toISOString().split('T')[0]}.xlsx`);
      
    } catch (error) {
      console.error('Export error:', error);
      alert('Error exporting data');
    } finally {
      setIsExporting(false);
    }
  };

  const exportToCSV = () => {
    if (!extractedEntities || extractedEntities.length === 0) {
      alert('No financial entities to export');
      return;
    }

    const csvContent = [
      ['Text', 'Label', 'Value', 'Confidence', 'Entity_Group', 'Start', 'End'].join(','),
      ...extractedEntities.map(entity => [
        `"${entity.text}"`,
        `"${entity.label || ''}"`,
        entity.value || '',
        entity.confidence ? (entity.confidence * 100).toFixed(1) + '%' : '',
        entity.entity_group,
        entity.start,
        entity.end
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, `financial_entities_${new Date().toISOString().split('T')[0]}.csv`);
  };

  // Data processing for visualizations
  const processedData = useMemo(() => {
    if (!extractedEntities) return null;

    // Count entities by type
    const entityCounts = extractedEntities.reduce((acc, entity) => {
      acc[entity.entity_group] = (acc[entity.entity_group] || 0) + 1;
      return acc;
    }, {});

    // Calculate proportions for pie chart
    const revenueEntities = extractedEntities.filter(e => e.entity_group === 'Revenue');
    const expenseEntities = extractedEntities.filter(e => e.entity_group === 'Expense');
    const roiEntities = extractedEntities.filter(e => e.entity_group === 'ROI');

    const proportionData = [
      { name: 'Revenue', value: revenueEntities.length, color: '#10b981' },
      { name: 'Expenses', value: expenseEntities.length, color: '#ef4444' },
      { name: 'ROI', value: roiEntities.length, color: '#3b82f6' },
      { name: 'Other', value: extractedEntities.length - revenueEntities.length - expenseEntities.length - roiEntities.length, color: '#64748b' }
    ].filter(item => item.value > 0);

    return {
      entityCounts,
      proportionData,
      totalEntities: extractedEntities.length
    };
  }, [extractedEntities]);

  const filteredEntities = useMemo(() => {
    if (!extractedEntities) return [];
    if (selectedEntityType === 'all') return extractedEntities;
    return extractedEntities.filter(entity => entity.entity_group === selectedEntityType);
  }, [extractedEntities, selectedEntityType]);

  return (
    <div className="auth-form-container">
      <div className="auth-form" style={{ maxWidth: 1200 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <h2 className="auth-title" style={{ marginBottom: 8 }}>Smart Expense & ROI Tracker</h2>
            <p style={{ marginTop: 0, color: '#6b7280' }}>AI-powered financial analysis with FastAPI integration</p>
          </div>
          
          {/* View Toggle */}
          <div style={{ display: 'flex', gap: 8, background: '#f1f5f9', borderRadius: 8, padding: 4 }}>
            {['overview', 'charts', 'entities'].map(view => (
              <button
                key={view}
                onClick={() => setActiveView(view)}
                style={{
                  background: activeView === view ? '#3b82f6' : 'transparent',
                  color: activeView === view ? 'white' : '#64748b',
                  border: 'none',
                  padding: '8px 16px',
                  borderRadius: 6,
                  cursor: 'pointer',
                  textTransform: 'capitalize',
                  fontWeight: 500
                }}
              >
                {view}
              </button>
            ))}
          </div>
        </div>

        {/* PDF Upload Section */}
        <div style={{ 
          background: dragActive ? '#eff6ff' : '#f8fafc', 
          border: '2px dashed #cbd5e1', 
          borderRadius: 12, 
          padding: '32px 24px', 
          marginBottom: 24,
          textAlign: 'center',
          transition: 'all 0.3s ease',
          borderColor: dragActive ? '#3b82f6' : uploadError ? '#ef4444' : uploadSuccess ? '#10b981' : '#cbd5e1',
          cursor: 'pointer',
          position: 'relative',
          minHeight: '160px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center'
        }}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !isUploading && fileInputRef.current?.click()}
        >
          <div style={{ marginBottom: 16 }}>
            <FileText size={48} color={dragActive ? '#3b82f6' : uploadError ? '#ef4444' : uploadSuccess ? '#10b981' : '#64748b'} />
          </div>
          
          <h3 style={{ margin: '0 0 8px 0', color: '#1f2937', fontSize: '18px' }}>
            {dragActive ? 'Drop your PDF here' : isUploading ? 'Processing...' : 'Upload Financial Document'}
          </h3>
          <p style={{ margin: '0 0 20px 0', color: '#6b7280', maxWidth: '400px', lineHeight: '1.5' }}>
            {dragActive 
              ? 'Release to start processing your PDF document'
              : isUploading 
              ? 'Please wait while we extract financial data from your document'
              : 'Drag and drop a PDF file here, or click to browse. AI will extract financial entities and data automatically.'
            }
          </p>
          
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            onChange={handleFileInputChange}
            style={{ display: 'none' }}
          />
          
          {!dragActive && (
            <button
              className="auth-btn"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              disabled={isUploading}
              style={{ 
                marginBottom: 16, 
                marginRight: 12,
                padding: '12px 24px',
                fontSize: '16px',
                background: isUploading ? '#9ca3af' : '#3b82f6',
                cursor: isUploading ? 'not-allowed' : 'pointer'
              }}
            >
              {isUploading ? (
                <>
                  <Loader className="animate-spin" size={18} style={{ marginRight: 8 }} />
                  Processing...
                </>
              ) : (
                <>
                  <Upload size={18} style={{ marginRight: 8 }} />
                  Choose PDF File
                </>
              )}
            </button>
          )}

          {extractedEntities && extractedEntities.length > 0 && (
            <div style={{ 
              display: 'flex', 
              gap: 8, 
              justifyContent: 'center',
              flexWrap: 'wrap',
              marginTop: 16 
            }}>
              <button
                onClick={exportToExcel}
                disabled={isExporting}
                style={{
                  background: isExporting ? '#9ca3af' : '#10b981',
                  color: 'white',
                  border: 'none',
                  padding: '10px 16px',
                  borderRadius: 8,
                  cursor: isExporting ? 'not-allowed' : 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: '14px',
                  fontWeight: 500,
                  transition: 'all 0.2s ease',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}
              >
                <Download size={16} />
                {isExporting ? 'Exporting...' : 'Export Excel'}
              </button>
              
              <button
                onClick={exportToCSV}
                disabled={isExporting}
                style={{
                  background: isExporting ? '#9ca3af' : '#3b82f6',
                  color: 'white',
                  border: 'none',
                  padding: '10px 16px',
                  borderRadius: 8,
                  cursor: isExporting ? 'not-allowed' : 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: '14px',
                  fontWeight: 500,
                  transition: 'all 0.2s ease',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}
              >
                <Download size={16} />
                Export CSV
              </button>
            </div>
          )}
          
          {processingStatus && (
            <div style={{ 
              background: uploadSuccess ? '#f0fdf4' : '#dbeafe', 
              border: uploadSuccess ? '1px solid #bbf7d0' : '1px solid #93c5fd', 
              borderRadius: 8, 
              padding: 12, 
              color: uploadSuccess ? '#166534' : '#1d4ed8',
              marginTop: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              transition: 'all 0.3s ease'
            }}>
              {isUploading ? (
                <Loader className="animate-spin" size={16} />
              ) : uploadSuccess ? (
                <CheckCircle size={16} />
              ) : null}
              {processingStatus}
            </div>
          )}
          
          {uploadError && (
            <div style={{ 
              background: '#fef2f2', 
              border: '1px solid #fecaca', 
              borderRadius: 8, 
              padding: 16, 
              color: '#dc2626',
              marginTop: 16,
              display: 'flex',
              alignItems: 'flex-start',
              gap: 12,
              lineHeight: '1.5'
            }}>
              <AlertCircle size={20} style={{ marginTop: 2, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, marginBottom: 8 }}>Upload Failed</div>
                <div style={{ marginBottom: 12 }}>{uploadError}</div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <button 
                    onClick={resetUpload}
                    style={{ 
                      background: '#dc2626', 
                      color: 'white', 
                      border: 'none', 
                      padding: '6px 12px',
                      borderRadius: 4,
                      cursor: 'pointer',
                      fontSize: 14,
                      fontWeight: 500
                    }}
                  >
                    <RefreshCw size={14} style={{ marginRight: 4 }} />
                    Try Again
                  </button>
                  {uploadError.includes('FastAPI backend not running') && (
                    <div style={{ 
                      fontSize: 12, 
                      color: '#7f1d1d',
                      background: '#fee2e2',
                      padding: '4px 8px',
                      borderRadius: 4,
                      border: '1px solid #fca5a5'
                    }}>
                      💡 Run: <code>uvicorn fastapi_main:app --reload</code>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {uploadSuccess && (
            <div style={{ 
              background: '#f0fdf4', 
              border: '1px solid #bbf7d0', 
              borderRadius: 8, 
              padding: 16, 
              color: '#166534',
              marginTop: 16,
              display: 'flex',
              alignItems: 'flex-start',
              gap: 12
            }}>
              <CheckCircle size={20} style={{ marginTop: 2, flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 600, marginBottom: 4 }}>✅ Processing Complete!</div>
                <div>
                  Successfully extracted {processedData?.totalEntities || extractedEntities?.length || 0} financial entities from your PDF.
                  {processedData?.totalEntities > 0 && (
                    <span style={{ display: 'block', marginTop: 4, fontSize: 14, opacity: 0.8 }}>
                      View the extracted data in the Charts and Entities tabs above.
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Main Content Area */}
        {activeView === 'overview' && (
          <>
            {/* Manual Expense Entry */}
            <form onSubmit={handleSubmit} style={{ 
              display: 'grid', 
              gridTemplateColumns: '1fr 1fr 1fr 2fr auto', 
              gap: 8, 
              alignItems: 'center', 
              marginBottom: 24,
              background: 'white',
              padding: 20,
              borderRadius: 12,
              border: '1px solid #e5e7eb'
            }}>
              <input 
                className="auth-input" 
                type="number" 
                name="amount" 
                placeholder="Amount (₹)" 
                step="0.01" 
                value={form.amount} 
                onChange={handleChange} 
                required 
              />
              <select className="auth-input" name="category" value={form.category} onChange={handleChange}>
                <option>Food</option>
                <option>Transport</option>
                <option>Shopping</option>
                <option>Bills</option>
                <option>Entertainment</option>
                <option>Health</option>
                <option>Marketing</option>
                <option>Technology</option>
                <option>Other</option>
              </select>
              <input 
                className="auth-input" 
                type="text" 
                name="merchant" 
                placeholder="Merchant / Source" 
                value={form.merchant} 
                onChange={handleChange} 
              />
              <input 
                className="auth-input" 
                type="text" 
                name="note" 
                placeholder="Description" 
                value={form.note} 
                onChange={handleChange} 
              />
              <button className="auth-btn" type="submit">
                <DollarSign size={16} style={{ marginRight: 4 }} />
                Add
              </button>
            </form>

            {/* Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
              <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: 12, padding: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                  <div style={{ background: '#f0fdf4', padding: 8, borderRadius: 8 }}>
                    <DollarSign size={20} color="#10b981" />
                  </div>
                  <div style={{ color: '#64748b', fontSize: 14 }}>Total Spend</div>
                </div>
                <div style={{ fontSize: 24, fontWeight: 700, color: '#1f2937' }}>{inr.format(totalSpend)}</div>
              </div>

              <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: 12, padding: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                  <div style={{ background: '#eff6ff', padding: 8, borderRadius: 8 }}>
                    <Calendar size={20} color="#3b82f6" />
                  </div>
                  <div style={{ color: '#64748b', fontSize: 14 }}>Avg Daily</div>
                </div>
                <div style={{ fontSize: 24, fontWeight: 700, color: '#1f2937' }}>{inr.format(avgDaily)}</div>
              </div>

              <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: 12, padding: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                  <div style={{ background: '#fef3c7', padding: 8, borderRadius: 8 }}>
                    <Package size={20} color="#f59e0b" />
                  </div>
                  <div style={{ color: '#64748b', fontSize: 14 }}>Categories</div>
                </div>
                <div style={{ fontSize: 24, fontWeight: 700, color: '#1f2937' }}>{(pieData || []).length}</div>
              </div>

              {extractedEntities && (
                <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: 12, padding: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                    <div style={{ background: '#f3e8ff', padding: 8, borderRadius: 8 }}>
                      <TrendingUp size={20} color="#8b5cf6" />
                    </div>
                    <div style={{ color: '#64748b', fontSize: 14 }}>Extracted Entities</div>
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: '#1f2937' }}>{extractedEntities.length}</div>
                </div>
              )}
            </div>

            {/* Quick Charts Overview */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
              <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: 12, padding: 20 }}>
                <h3 style={{ marginTop: 0, marginBottom: 16 }}>Expenses by Category</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie dataKey="value" data={pieData} outerRadius={90}>
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <ReTooltip formatter={(value) => inr.format(value)} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: 12, padding: 20 }}>
                <h3 style={{ marginTop: 0, marginBottom: 16 }}>Daily Spend Trend</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={lineData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis tickFormatter={(v) => inr.format(v).replace('₹', '₹\u00A0')} width={80} />
                    <ReTooltip formatter={(value) => inr.format(value)} />
                    <Legend />
                    <Line type="monotone" dataKey="amount" stroke="#3b82f6" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Transactions */}
            <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: 12, padding: 20 }}>
              <h3 style={{ marginTop: 0, marginBottom: 16 }}>Recent Transactions</h3>
              <div style={{ maxHeight: 300, overflowY: 'auto' }}>
                {recent.slice().reverse().map((e, index) => (
                  <div key={e.id || index} style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    padding: '12px 0', 
                    borderBottom: index < recent.length - 1 ? '1px solid #f1f5f9' : 'none'
                  }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 500, color: '#1f2937' }}>{e.merchant}</div>
                      <div style={{ fontSize: 12, color: '#6b7280' }}>{e.category} • {e.note}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 600, color: '#ef4444' }}>{inr2.format(Number(e.amount) || 0)}</div>
                      <div style={{ fontSize: 12, color: '#6b7280' }}>
                        {new Date((e.ts || 0) * 1000).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
                {recent.length === 0 && (
                  <div style={{ textAlign: 'center', padding: 40, color: '#6b7280' }}>
                    No transactions yet. Add your first expense above!
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {activeView === 'charts' && processedData && (
          <div style={{ display: 'grid', gap: 24 }}>
            {/* Entity Count Bar Chart */}
            <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: 12, padding: 24 }}>
              <h3 style={{ margin: '0 0 20px 0', color: '#1f2937' }}>Financial Entities by Type</h3>
              <div style={{ height: '350px' }}>
                <ChartBar 
                  data={{
                    labels: Object.keys(processedData.entityCounts),
                    datasets: [{
                      label: 'Count',
                      data: Object.values(processedData.entityCounts),
                      backgroundColor: Object.keys(processedData.entityCounts).map((_, index) => 
                        COLORS[index % COLORS.length]
                      ),
                      borderColor: Object.keys(processedData.entityCounts).map((_, index) => 
                        COLORS[index % COLORS.length]
                      ),
                      borderWidth: 1,
                      borderRadius: 8,
                      borderSkipped: false,
                    }]
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { display: false },
                      tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: 'white',
                        bodyColor: 'white',
                        borderColor: '#e5e7eb',
                        borderWidth: 1,
                      }
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                        grid: { color: '#f1f5f9' },
                        ticks: { color: '#6b7280' }
                      },
                      x: {
                        grid: { display: false },
                        ticks: { color: '#6b7280' }
                      }
                    }
                  }}
                />
              </div>
            </div>

            {/* Proportion Pie Chart */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: 12, padding: 24 }}>
                <h3 style={{ margin: '0 0 20px 0', color: '#1f2937' }}>Financial Entity Proportions</h3>
                <div style={{ height: '300px' }}>
                  <ChartPie 
                    data={{
                      labels: processedData.proportionData.map(item => item.name),
                      datasets: [{
                        data: processedData.proportionData.map(item => item.value),
                        backgroundColor: processedData.proportionData.map(item => item.color),
                        borderColor: '#ffffff',
                        borderWidth: 2,
                      }]
                    }}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: 'bottom',
                          labels: { padding: 20, usePointStyle: true }
                        },
                        tooltip: {
                          backgroundColor: 'rgba(0, 0, 0, 0.8)',
                          titleColor: 'white',
                          bodyColor: 'white',
                        }
                      }
                    }}
                  />
                </div>
              </div>

              <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: 12, padding: 24 }}>
                <h3 style={{ margin: '0 0 20px 0', color: '#1f2937' }}>Entity Statistics</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {Object.entries(processedData.entityCounts).map(([type, count]) => (
                    <div key={type} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ 
                          width: 16, 
                          height: 16, 
                          borderRadius: 4, 
                          background: ENTITY_TYPES[type]?.color || '#64748b' 
                        }} />
                        <span style={{ fontWeight: 500 }}>{type}</span>
                      </div>
                      <div style={{ 
                        background: '#f8fafc', 
                        padding: '4px 12px', 
                        borderRadius: 20, 
                        fontWeight: 600,
                        color: '#1f2937'
                      }}>
                        {count}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeView === 'entities' && extractedEntities && (
          <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: 12, padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ margin: 0, color: '#1f2937' }}>Extracted Financial Entities</h3>
              
              {/* Entity Type Filter */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Filter size={16} color="#6b7280" />
                <select 
                  value={selectedEntityType}
                  onChange={(e) => setSelectedEntityType(e.target.value)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 6,
                    border: '1px solid #d1d5db',
                    background: 'white',
                    color: '#374151'
                  }}
                >
                  <option value="all">All Types</option>
                  {processedData && Object.keys(processedData.entityCounts).map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ maxHeight: 500, overflowY: 'auto', border: '1px solid #f1f5f9', borderRadius: 8 }}>
              {filteredEntities.map((entity, index) => (
                <div key={index} style={{ 
                  padding: 16, 
                  borderBottom: index < filteredEntities.length - 1 ? '1px solid #f1f5f9' : 'none',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 16
                }}>
                  <div style={{ 
                    background: ENTITY_TYPES[entity.entity_group]?.color || '#64748b',
                    color: 'white',
                    padding: '4px 8px',
                    borderRadius: 4,
                    fontSize: 12,
                    fontWeight: 600,
                    minWidth: 80,
                    textAlign: 'center'
                  }}>
                    {entity.entity_group}
                  </div>
                  
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, color: '#1f2937', marginBottom: 4 }}>
                      {entity.text}
                    </div>
                    {entity.label && (
                      <div style={{ color: '#6b7280', fontSize: 14, marginBottom: 4 }}>
                        Label: {entity.label}
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: 16, fontSize: 12, color: '#9ca3af' }}>
                      {entity.value && <span>Value: {entity.value}</span>}
                      {entity.confidence && (
                        <span>Confidence: {(entity.confidence * 100).toFixed(1)}%</span>
                      )}
                      <span>Position: {entity.start}-{entity.end}</span>
                    </div>
                  </div>
                </div>
              ))}
              
              {filteredEntities.length === 0 && (
                <div style={{ textAlign: 'center', padding: 40, color: '#6b7280' }}>
                  No entities found for the selected filter.
                </div>
              )}
            </div>
          </div>
        )}

        {!extractedEntities && activeView !== 'overview' && (
          <div style={{ 
            background: '#f8fafc', 
            border: '1px solid #e5e7eb', 
            borderRadius: 12, 
            padding: 40, 
            textAlign: 'center' 
          }}>
            <FileText size={48} color="#9ca3af" style={{ marginBottom: 16 }} />
            <h3 style={{ color: '#6b7280', marginBottom: 8 }}>No Financial Data Available</h3>
            <p style={{ color: '#9ca3af', margin: 0 }}>
              Upload a PDF document to extract and visualize financial entities.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ExpenseTracker;