from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import re
from typing import List, Dict, Any, Optional
import io
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Smart Expense & ROI Tracker API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Response models
class EntityResponse(BaseModel):
    text: str
    label: str
    entity_group: str
    start: int
    end: int
    confidence: Optional[float] = None
    value: Optional[float] = None

class ProcessResponse(BaseModel):
    entities: List[EntityResponse]
    total_entities: int
    text_preview: str

class ErrorResponse(BaseModel):
    error: str
    details: Optional[str] = None

# Financial patterns for regex extraction
FINANCIAL_PATTERNS = {
    'amount': [
        r'[\$₹£€¥]\s*[\d,]+\.?\d*',  # Currency symbols
        r'\d+\.?\d*\s*(?:USD|INR|EUR|GBP|dollars?|rupees?|cents?)',  # Amount with currency words
        r'\b\d{1,3}(?:,\d{3})*(?:\.\d{2})?\b',  # Numbers with commas
        r'\b\d+\.\d{2}\b',  # Decimal amounts
    ],
    'percentage': [
        r'\d+\.?\d*\s*%',  # Percentage
        r'\d+\.?\d*\s*percent',  # Percent word
        r'\d+\.?\d*\s*per\s*cent',  # Per cent
    ],
    'date': [
        r'\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b',  # Date formats
        r'\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2},?\s+\d{2,4}\b',
        r'\b\d{4}[-/]\d{1,2}[-/]\d{1,2}\b',  # YYYY-MM-DD
        r'\b(?:Q[1-4]|quarter\s+[1-4])\s+\d{4}\b',  # Quarters
    ]
}

# Entity classification keywords
ENTITY_KEYWORDS = {
    'Revenue': [
        'revenue', 'income', 'sales', 'earnings', 'profit', 'gain', 'turnover', 'receipts',
        'gross income', 'net sales', 'total sales', 'annual revenue', 'quarterly revenue'
    ],
    'Expense': [
        'expense', 'cost', 'spending', 'expenditure', 'outlay', 'payment', 'bill', 'fee',
        'operating expense', 'administrative cost', 'marketing cost', 'salary', 'rent', 'utilities'
    ],
    'ROI': [
        'roi', 'return on investment', 'profit margin', 'yield', 'return rate', 'investment return',
        'capital gains', 'dividend yield'
    ],
    'Earnings': [
        'earnings', 'net income', 'profits', 'ebitda', 'gross income', 'operating income',
        'earnings per share', 'eps'
    ],
    'Ratio': [
        'ratio', 'rate', 'percentage', 'margin', 'proportion', 'debt ratio', 'current ratio',
        'profit margin', 'operating margin'
    ],
    'Date': [
        'date', 'period', 'quarter', 'year', 'month', 'fiscal', 'annual', 'quarterly', 'monthly',
        'financial year', 'fy', 'reporting period'
    ],
    'Market Event': [
        'market', 'stock', 'share', 'bond', 'investment', 'trading', 'acquisition', 'merger',
        'ipo', 'dividend', 'split'
    ]
}

def extract_text_from_pdf(file_content: bytes) -> str:
    """
    Extract text from PDF file content with proper error handling.
    """
    try:
        import PyPDF2
        # Create a file-like object from bytes
        pdf_file = io.BytesIO(file_content)
        
        # Try to read with PyPDF2
        pdf_reader = PyPDF2.PdfReader(pdf_file)
        
        if len(pdf_reader.pages) == 0:
            raise ValueError("PDF has no pages")
        
        text = ""
        for page_num, page in enumerate(pdf_reader.pages):
            try:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
            except Exception as page_error:
                logger.warning(f"Error extracting text from page {page_num + 1}: {page_error}")
                continue
        
        if not text.strip():
            raise ValueError("No text could be extracted from any page")
        
        return text.strip()
    
    except ImportError:
        raise ValueError("PyPDF2 library not installed. Please install it to process PDF files.")
    except Exception as e:
        logger.error(f"PDF text extraction error: {e}")
        raise ValueError(f"Could not extract text from PDF: {str(e)}")

def classify_entity(text: str, context: str = "") -> str:
    """
    Classify extracted entity based on keywords and context.
    """
    text_lower = text.lower()
    context_lower = context.lower()
    combined_text = f"{text_lower} {context_lower}"
    
    # Score each entity type based on keyword matches
    scores = {}
    for entity_type, keywords in ENTITY_KEYWORDS.items():
        score = sum(1 for keyword in keywords if keyword in combined_text)
        if score > 0:
            scores[entity_type] = score
    
    # Return the highest scoring entity type, default to 'Other'
    if scores:
        return max(scores, key=scores.get)
    return 'Other'

def extract_financial_entities(text: str) -> List[Dict[str, Any]]:
    """
    Extract financial entities using regex patterns.
    """
    entities = []
    
    # Regex-based extraction
    for pattern_type, patterns in FINANCIAL_PATTERNS.items():
        for pattern in patterns:
            matches = re.finditer(pattern, text, re.IGNORECASE)
            for match in matches:
                # Get context for better classification (50 characters before and after)
                start_idx = max(0, match.start() - 50)
                end_idx = min(len(text), match.end() + 50)
                context = text[start_idx:end_idx]
                
                entity_group = classify_entity(match.group(), context)
                
                # Extract numeric value
                value = None
                if pattern_type in ['amount', 'percentage']:
                    # Remove currency symbols and extract number
                    number_text = re.sub(r'[^\d.,]', '', match.group().replace(',', ''))
                    if number_text:
                        try:
                            # Handle different decimal formats
                            if '.' in number_text and number_text.count('.') == 1:
                                value = float(number_text)
                            else:
                                # Remove all dots except the last one (for European format)
                                parts = number_text.split('.')
                                if len(parts) > 1:
                                    integer_part = ''.join(parts[:-1])
                                    decimal_part = parts[-1]
                                    if len(decimal_part) <= 2:  # Likely decimal
                                        value = float(f"{integer_part}.{decimal_part}")
                                    else:  # Likely thousands separator
                                        value = float(''.join(parts))
                                else:
                                    value = float(number_text)
                        except (ValueError, IndexError):
                            pass
                
                # Avoid duplicates by checking if similar entity already exists
                duplicate = False
                for existing in entities:
                    if (abs(existing['start'] - match.start()) < 10 and 
                        existing['text'].lower().strip() == match.group().lower().strip()):
                        duplicate = True
                        break
                
                if not duplicate:
                    entities.append({
                        "text": match.group().strip(),
                        "label": pattern_type.title(),
                        "entity_group": entity_group,
                        "start": match.start(),
                        "end": match.end(),
                        "confidence": 0.75,  # Confidence for regex matches
                        "value": value
                    })
    
    # Additional pattern matching for common financial terms
    financial_terms = [
        (r'(?:total\s+)?(?:revenue|income|sales|earnings)', 'Revenue'),
        (r'(?:total\s+)?(?:expenses?|costs?|spending)', 'Expense'),
        (r'profit\s+margin|operating\s+margin|net\s+margin', 'Ratio'),
        (r'(?:net\s+)?profit|(?:net\s+)?income|ebitda', 'Earnings'),
        (r'Q[1-4]\s+\d{4}|(?:quarter|fiscal\s+year)', 'Date')
    ]
    
    for pattern, entity_type in financial_terms:
        matches = re.finditer(pattern, text, re.IGNORECASE)
        for match in matches:
            # Check for nearby numbers
            nearby_text = text[max(0, match.start()-20):match.end()+20]
            number_matches = re.finditer(r'[\d,]+\.?\d*', nearby_text)
            
            for num_match in number_matches:
                try:
                    value = float(num_match.group().replace(',', ''))
                    entities.append({
                        "text": f"{match.group()} {num_match.group()}",
                        "label": "Financial Term",
                        "entity_group": entity_type,
                        "start": match.start(),
                        "end": match.end(),
                        "confidence": 0.80,
                        "value": value
                    })
                    break  # Take first number found
                except ValueError:
                    continue
    
    # Sort entities by position in text
    entities.sort(key=lambda x: x['start'])
    
    # Remove duplicates based on text similarity and position
    unique_entities = []
    for entity in entities:
        is_duplicate = False
        for existing in unique_entities:
            # Check if entities are too similar
            if (abs(entity['start'] - existing['start']) < 15 and
                entity['text'].lower().strip() in existing['text'].lower() or
                existing['text'].lower().strip() in entity['text'].lower()):
                is_duplicate = True
                break
        
        if not is_duplicate:
            unique_entities.append(entity)
    
    return unique_entities

@app.post("/process/")
async def process_pdf(file: UploadFile = File(...)):
    """
    Process uploaded PDF file and extract financial entities with proper error handling.
    """
    try:
        # Validate file type
        if not file.filename or not file.filename.lower().endswith('.pdf'):
            return {"error": "Invalid file type. Please upload a PDF file."}
        
        # Read file content
        try:
            file_content = await file.read()
            if not file_content:
                return {"error": "Empty file uploaded. Please select a valid PDF file."}
        except Exception as e:
            logger.error(f"File reading error: {e}")
            return {"error": "Failed to read uploaded file."}
        
        # Extract text from PDF
        try:
            extracted_text = extract_text_from_pdf(file_content)
        except ValueError as e:
            # Handle specific PDF extraction errors
            error_msg = str(e)
            if "Could not extract text from PDF" in error_msg:
                return {"error": "Could not extract text from PDF"}
            elif "No text could be extracted" in error_msg:
                return {"error": "Empty text extracted from PDF"}
            else:
                return {"error": f"Failed to process file: {error_msg}"}
        except Exception as e:
            logger.error(f"Unexpected PDF extraction error: {e}")
            return {"error": f"Failed to process file: {str(e)}"}
        
        # Check if extracted text is empty
        if not extracted_text or len(extracted_text.strip()) == 0:
            return {"error": "Empty text extracted from PDF"}
        
        # Extract financial entities
        try:
            entities = extract_financial_entities(extracted_text)
            
            # Convert to response format
            entity_responses = [
                EntityResponse(
                    text=entity["text"],
                    label=entity["label"],
                    entity_group=entity["entity_group"],
                    start=entity["start"],
                    end=entity["end"],
                    confidence=entity.get("confidence"),
                    value=entity.get("value")
                )
                for entity in entities
            ]
            
            # Create text preview (first 200 characters)
            text_preview = extracted_text[:200] + "..." if len(extracted_text) > 200 else extracted_text
            
            logger.info(f"Successfully processed PDF: {len(entity_responses)} entities extracted")
            
            return ProcessResponse(
                entities=entity_responses,
                total_entities=len(entity_responses),
                text_preview=text_preview
            )
            
        except Exception as e:
            logger.error(f"Entity extraction error: {e}")
            return {"error": f"Failed to process file: Entity extraction failed - {str(e)}"}
    
    except Exception as e:
        # Catch any other unexpected errors
        logger.error(f"Unexpected error in process_pdf: {e}")
        return {"error": f"Failed to process file: {str(e)}"}

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "version": "1.0.0"
    }

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Smart Expense & ROI Tracker FastAPI Backend",
        "version": "1.0.0",
        "docs": "/docs"
    }

if __name__ == "__main__":
    try:
        import uvicorn
        uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
    except ImportError:
        print("Uvicorn not installed. Install it with: pip install uvicorn")
        print("Then run: python fastapi_main.py")