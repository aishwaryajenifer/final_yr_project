from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import PyPDF2
try:
    import spacy
except ImportError:
    spacy = None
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

# Load spaCy model (install with: python -m spacy download en_core_web_sm)
try:
    nlp = spacy.load("en_core_web_sm")
    logger.info("SpaCy model loaded successfully")
except (OSError, ImportError) as e:
    logger.warning(f"SpaCy model 'en_core_web_sm' not found or SpaCy not installed: {e}. Using regex-only extraction.")
    nlp = None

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
        r'\d+\.?\d*\s*(?:USD|INR|EUR|GBP|dollars?|rupees?)',  # Amount with currency words
        r'\b\d{1,3}(?:,\d{3})*(?:\.\d{2})?\b',  # Numbers with commas
    ],
    'percentage': [
        r'\d+\.?\d*\s*%',  # Percentage
        r'\d+\.?\d*\s*percent',  # Percent word
    ],
    'date': [
        r'\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b',  # Date formats
        r'\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2},?\s+\d{2,4}\b',
    ]
}

# Entity classification keywords
ENTITY_KEYWORDS = {
    'Revenue': ['revenue', 'income', 'sales', 'earnings', 'profit', 'gain', 'turnover', 'receipts'],
    'Expense': ['expense', 'cost', 'spending', 'expenditure', 'outlay', 'payment', 'bill', 'fee'],
    'ROI': ['roi', 'return on investment', 'profit margin', 'yield', 'return rate'],
    'Earnings': ['earnings', 'net income', 'profits', 'ebitda', 'gross income'],
    'Ratio': ['ratio', 'rate', 'percentage', 'margin', 'proportion'],
    'Date': ['date', 'period', 'quarter', 'year', 'month', 'fiscal'],
    'Market Event': ['market', 'stock', 'share', 'bond', 'investment', 'trading']
}

def extract_text_from_pdf(file_content: bytes) -> str:
    """
    Extract text from PDF file content with proper error handling.
    """
    try:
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
    Extract financial entities using regex patterns and NLP.
    """
    entities = []
    
    # Use spaCy NER if available
    if nlp:
        doc = nlp(text)
        for ent in doc.ents:
            if ent.label_ in ['MONEY', 'PERCENT', 'DATE', 'ORG', 'CARDINAL']:
                # Get context (surrounding words)
                start_context = max(0, ent.start - 5)
                end_context = min(len(doc), ent.end + 5)
                context = " ".join([token.text for token in doc[start_context:end_context]])
                
                entity_group = classify_entity(ent.text, context)
                
                # Try to extract numeric value
                value = None
                if ent.label_ in ['MONEY', 'PERCENT', 'CARDINAL']:
                    value_match = re.search(r'[\d,]+\.?\d*', ent.text.replace(',', ''))
                    if value_match:
                        try:
                            value = float(value_match.group())
                        except ValueError:
                            pass
                
                entities.append({
                    "text": ent.text,
                    "label": ent.label_,
                    "entity_group": entity_group,
                    "start": ent.start_char,
                    "end": ent.end_char,
                    "confidence": 0.85,  # Default confidence for spaCy entities
                    "value": value
                })
    
    # Regex-based extraction as fallback or supplement
    for pattern_type, patterns in FINANCIAL_PATTERNS.items():
        for pattern in patterns:
            matches = re.finditer(pattern, text, re.IGNORECASE)
            for match in matches:
                # Get context for better classification
                start_idx = max(0, match.start() - 50)
                end_idx = min(len(text), match.end() + 50)
                context = text[start_idx:end_idx]
                
                entity_group = classify_entity(match.group(), context)
                
                # Extract numeric value
                value = None
                if pattern_type in ['amount', 'percentage']:
                    value_match = re.search(r'[\d,]+\.?\d*', match.group().replace(',', ''))
                    if value_match:
                        try:
                            value = float(value_match.group())
                        except ValueError:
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
                        "text": match.group(),
                        "label": pattern_type.title(),
                        "entity_group": entity_group,
                        "start": match.start(),
                        "end": match.end(),
                        "confidence": 0.75,  # Lower confidence for regex matches
                        "value": value
                    })
    
    # Sort entities by position in text
    entities.sort(key=lambda x: x['start'])
    
    return entities

@app.post("/process/", response_model=ProcessResponse)
async def process_pdf(file: UploadFile = File(...)):
    """
    Process uploaded PDF file and extract financial entities with proper error handling.
    """
    try:
        # Validate file type
        if not file.filename.lower().endswith('.pdf'):
            raise HTTPException(
                status_code=400, 
                detail="Invalid file type. Please upload a PDF file."
            )
        
        # Read file content
        try:
            file_content = await file.read()
            if not file_content:
                raise HTTPException(
                    status_code=400, 
                    detail="Empty file uploaded. Please select a valid PDF file."
                )
        except Exception as e:
            logger.error(f"File reading error: {e}")
            raise HTTPException(
                status_code=400, 
                detail="Failed to read uploaded file."
            )
        
        # Extract text from PDF
        try:
            extracted_text = extract_text_from_pdf(file_content)
        except ValueError as e:
            # Handle specific PDF extraction errors
            if "Could not extract text from PDF" in str(e):
                return {"error": "Could not extract text from PDF"}
            else:
                return {"error": f"PDF processing error: {str(e)}"}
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
    
    except HTTPException:
        # Re-raise HTTP exceptions
        raise
    except Exception as e:
        # Catch any other unexpected errors
        logger.error(f"Unexpected error in process_pdf: {e}")
        return {"error": f"Failed to process file: {str(e)}"}

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "spacy_available": nlp is not None,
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
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)