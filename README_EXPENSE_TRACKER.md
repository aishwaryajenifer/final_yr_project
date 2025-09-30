# Smart Expense & ROI Tracker

An AI-powered financial document analysis system with React frontend and FastAPI backend.

## Features

### Backend (FastAPI)
- ✅ **Robust PDF Processing**: Extract text from PDF documents with comprehensive error handling
- ✅ **Financial Entity Extraction**: Automatically identify financial data (revenue, expenses, ROI, dates, etc.)
- ✅ **Regex-based NLP**: Advanced pattern matching for financial terms and amounts
- ✅ **Error Handling**: Proper error responses for various failure scenarios:
  - PDF cannot be read → `"Could not extract text from PDF"`
  - Empty text extraction → `"Empty text extracted from PDF"`
  - Processing errors → `"Failed to process file: <error_message>"`
- ✅ **CORS Support**: Configured for React frontend integration
- ✅ **API Documentation**: Auto-generated docs at `/docs`

### Frontend (React)
- ✅ **Drag & Drop Upload**: Easy PDF file upload with visual feedback
- ✅ **Loading States**: Real-time processing status with animations
- ✅ **Error Handling**: User-friendly error messages with retry functionality
- ✅ **Entity Visualization**: Interactive charts (Bar, Pie) for extracted data
- ✅ **Export Functionality**: Download extracted entities as Excel or CSV
- ✅ **Manual Expense Tracking**: Traditional expense entry with automatic merging
- ✅ **Responsive Design**: Modern UI with cards, shadows, and mobile support
- ✅ **Multi-view Interface**: Overview, Charts, and Entities tabs

## Installation & Setup

### 1. Install Python Dependencies
```bash
pip install fastapi uvicorn PyPDF2 python-multipart
```

### 2. Start FastAPI Backend
```bash
# Option 1: Direct command
uvicorn fastapi_backend_simple:app --host 0.0.0.0 --port 8000 --reload

# Option 2: Use batch file (Windows)
start_fastapi.bat

# Option 3: Python script
python fastapi_backend_simple.py
```

### 3. Start React Frontend
```bash
npm start
```

### 4. Install React Dependencies (if needed)
```bash
npm install xlsx file-saver axios react-chartjs-2 chart.js
```

## Usage

### 1. Access the Application
- Frontend: http://localhost:3000/expenses
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

### 2. Upload PDF Documents
1. **Drag & Drop**: Drag PDF files directly onto the upload area
2. **File Browser**: Click "Choose PDF File" to browse for documents
3. **Processing**: Watch real-time status as AI extracts financial data
4. **Results**: View extracted entities in Charts and Entities tabs

### 3. Error Scenarios Handled
- ❌ **Backend Not Running**: Clear message with setup instructions
- ❌ **Invalid File Type**: Validation for PDF files only
- ❌ **Empty/Corrupted PDFs**: Graceful handling with specific error messages
- ❌ **Network Timeouts**: 90-second timeout with timeout-specific error
- ❌ **Processing Failures**: Detailed error descriptions and retry options

### 4. Export Data
- **Excel Export**: Complete workbook with entities and summary sheets
- **CSV Export**: Simple CSV format for data analysis
- **Manual Expenses**: Traditional expense tracking with auto-merging

## API Endpoints

### POST /process/
Process PDF file and extract financial entities.

**Request**: Multipart form data with PDF file
**Response**: 
```json
{
  "entities": [...],
  "total_entities": 10,
  "text_preview": "..."
}
```

**Error Responses**:
```json
{"error": "Could not extract text from PDF"}
{"error": "Empty text extracted from PDF"}
{"error": "Failed to process file: <details>"}
```

### GET /health
Check backend status and version.

### GET /
Root endpoint with API information.

## Entity Types Detected

- **Revenue**: Income, sales, earnings, turnover
- **Expense**: Costs, spending, bills, fees
- **ROI**: Return on investment, profit margins, yields
- **Earnings**: Net income, profits, EBITDA
- **Ratio**: Financial ratios, percentages, margins
- **Date**: Periods, quarters, fiscal years
- **Market Event**: Stock activities, acquisitions, IPOs

## File Structure

```
Final-year-project/
├── fastapi_backend_simple.py    # FastAPI backend with error handling
├── start_fastapi.bat           # Windows batch file to start backend
├── src/components/
│   └── ExpenseTracker.js       # Enhanced React component
├── package.json                # React dependencies
└── README.md                   # This file
```

## Troubleshooting

### Backend Issues
- **Import Errors**: Ensure all packages are installed: `pip install fastapi uvicorn PyPDF2 python-multipart`
- **Port Conflicts**: Change port in startup command: `--port 8001`
- **Module Not Found**: Check Python environment and package installation

### Frontend Issues
- **Network Errors**: Ensure FastAPI backend is running on http://localhost:8000
- **CORS Errors**: Backend includes CORS middleware for localhost:3000
- **Upload Failures**: Check file format (PDF only) and file size

### PDF Processing Issues
- **No Text Extracted**: PDF may be scanned or image-based
- **Empty Results**: Document may not contain recognizable financial data
- **Processing Timeouts**: Large files may need more processing time

## Advanced Configuration

### Custom Entity Patterns
Modify `FINANCIAL_PATTERNS` and `ENTITY_KEYWORDS` in `fastapi_backend_simple.py` to add custom financial terms and patterns.

### Timeout Settings
Adjust upload timeout in React component:
```javascript
timeout: 90000, // 90 seconds
```

### Export Formats
Both Excel and CSV exports include:
- Entity text and classifications
- Confidence scores and extracted values
- Position information and timestamps

## Security Notes

- ⚠️ **Local Development Only**: Current setup is for development
- ⚠️ **File Validation**: Only PDF files are accepted
- ⚠️ **No Authentication**: Add authentication for production use
- ⚠️ **File Size Limits**: Consider adding file size restrictions

## Next Steps

1. **Enhanced NLP**: Add spaCy for better entity recognition
2. **Cloud Deployment**: Deploy to Azure/AWS for production
3. **Authentication**: Add user accounts and security
4. **Database Storage**: Persist extracted data
5. **Batch Processing**: Handle multiple file uploads
6. **Custom Training**: Train models on domain-specific documents