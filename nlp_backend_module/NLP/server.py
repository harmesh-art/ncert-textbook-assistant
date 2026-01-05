# server.py
import json
import os
from datetime import datetime
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from fastapi.middleware.cors import CORSMiddleware
from pymongo import MongoClient
from bson import ObjectId

# Import your custom NLP engine
from nlp_engine import NLPEngine

# Import RAG functionality
import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..', '..', 'rag'))
from retriver import retrieve_context

# Import for LLM structuring
import re
from typing import Dict, List, Any

# Import for OpenAI API
import openai
from dotenv import load_dotenv
import os

# Load environment variables
load_dotenv()

# Set OpenAI API key
openai.api_key = os.getenv('OPENAI_API_KEY', 'your_openai_api_key_here')

app = FastAPI()
nlp = NLPEngine()

# MongoDB setup
MONGODB_URI = "mongodb://localhost:27017"
DB_NAME = "ncert_chatbot"

try:
    client = MongoClient(MONGODB_URI)
    db = client[DB_NAME]
    
    # Create indexes (collections are created automatically when documents are inserted)
    db.users.create_index("email", unique=True)
    db.messages.create_index("userId")
    
    print("Connected to MongoDB successfully")
except Exception as e:
    print(f"MongoDB connection failed: {e}")

# Add CORS middleware to allow requests from frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- 1. SIMPLE STORAGE (JSON FILE) ---
HISTORY_FILE = "feedback_history.json"
chat_history = []

# Load existing history if file exists
if os.path.exists(HISTORY_FILE):
    with open(HISTORY_FILE, "r", encoding="utf-8") as f:
        try:
            chat_history = json.load(f)
        except:
            chat_history = []

def save_history():
    """Helper to save list to JSON file"""
    with open(HISTORY_FILE, "w", encoding="utf-8") as f:
        json.dump(chat_history, f, ensure_ascii=False, indent=4)


def structure_response_with_llm(context_text: str, query: str) -> str:
    """
    Function to structure the response using OpenAI API
    This creates a well-structured response based on the retrieved context
    """
    try:
        # Create a prompt for the OpenAI API to structure the response
        prompt = f"""Based on the following NCERT textbook content, provide a clear, structured response to the question '{query}'. 

Context: {context_text}

Please structure your response with:
1. Key Points
2. Detailed Explanation
3. Summary

Ensure the response is educational and appropriate for students:"""
        
        # Call OpenAI API to generate a structured response
        response = openai.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "You are an educational assistant that provides structured, clear responses based on provided context. Always ensure the information is educational and appropriate for students."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=500,
            temperature=0.3,
        )
        
        structured_response = response.choices[0].message.content
        return structured_response
    
    except Exception as e:
        print(f"Error in OpenAI API call: {e}")
        # Fallback to basic structuring
        lines = context_text.split('\n')
        main_points = []
        for line in lines:
            if len(line.strip()) > 10:  # Skip short lines that might be just connectors
                main_points.append(line.strip())
        
        # Create a basic structured response
        response_parts = []
        response_parts.append("Here's the information based on NCERT textbooks:")
        response_parts.append("")
        
        # Add main points
        if main_points:
            response_parts.append("**Key Points:**")
            for i, point in enumerate(main_points[:5], 1):  # Limit to top 5 points
                response_parts.append(f"{i}. {point}")
            response_parts.append("")
        
        # Add detailed explanation if available
        if len(context_text) > 50:
            response_parts.append("**Detailed Explanation:**")
            response_parts.append(context_text[:500] + "..." if len(context_text) > 500 else context_text)  # Limit length
            response_parts.append("")
        
        # Add summary
        response_parts.append("**Summary:**")
        response_parts.append(f"The information above relates to your query about '{query}'.")
        
        fallback_response = "\n".join(response_parts)
        return fallback_response

# --- 2. DATA MODELS (Contract with UI) ---
class ChatRequest(BaseModel):
    query: str
    language: Optional[str] = None  # Optional language parameter

class ChatResponse(BaseModel):
    chat_id: int
    response_text: str
    detected_language: str

class FeedbackRequest(BaseModel):
    chat_id: int
    score: int  # 1 (Good) or -1 (Bad)
    comment: Optional[str] = None

class UserCreateRequest(BaseModel):
    username: str
    email: str
    password: str

class UserResponse(BaseModel):
    id: str
    username: str
    email: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    language: Optional[str] = 'english'

class MessageCreateRequest(BaseModel):
    userId: str
    text: str
    sender: str  # 'user' or 'bot'
    timestamp: Optional[datetime] = None

class MessageResponse(BaseModel):
    id: str
    userId: str
    text: str
    sender: str
    timestamp: datetime

# --- 3. API ENDPOINTS ---

@app.post("/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    # A. Use provided language or detect from query
    if request.language:
        # Map language from frontend to backend language code
        lang_mapping = {
            'english': 'en',
            'hindi': 'hi',
            'odia': 'or',  # Using 'or' for Odia
            'urdu': 'ur'
        }
        user_lang = lang_mapping.get(request.language, 'en')
    else:
        user_lang = nlp.detect_language(request.query)
    
    print(f"User Query: {request.query} | Requested/Detected: {user_lang}")

    # B. Translate to English (for the RAG system)
    query_in_english = nlp.translate(request.query, "en")

    # C. RAG LOGIC - Retrieve relevant context from vector store
    try:
        retrieved_contexts = retrieve_context(query_in_english)
        if retrieved_contexts:
            # Combine the retrieved contexts to form the context for the response
            context_text = "\n\n".join([item["text"] for item in retrieved_contexts[:3]])  # Use top 3 results
                
            # Use LLM to structure the response
            rag_answer_english = structure_response_with_llm(context_text, query_in_english)
        else:
            rag_answer_english = f"I couldn't find specific information in the NCERT textbooks about: '{query_in_english}'. Please try rephrasing your question."
    except Exception as e:
        print(f"Error in RAG retrieval: {e}")
        rag_answer_english = f"Gravity is a force. (Derived from: '{query_in_english}')"  # Fallback response

    # D. Translate Answer back to User's Language
    final_response = nlp.translate(rag_answer_english, user_lang)

    # E. Create Record ID
    new_id = len(chat_history) + 1

    # F. Save to Memory
    log_entry = {
        "id": new_id,
        "timestamp": str(datetime.now()),
        "original_query": request.query,
        "english_query": query_in_english,
        "detected_lang": user_lang,
        "bot_response": final_response,
        "feedback_score": None, # Waiting for user
        "feedback_comment": None
    }
    chat_history.append(log_entry)
    save_history()

    return {
        "chat_id": new_id,
        "response_text": final_response,
        "detected_language": user_lang
    }

@app.post("/feedback")
async def feedback_endpoint(feedback: FeedbackRequest):
    # Find the chat by ID
    for entry in chat_history:
        if entry["id"] == feedback.chat_id:
            entry["feedback_score"] = feedback.score
            entry["feedback_comment"] = feedback.comment
            save_history() # Update the JSON file
            return {"status": "success", "message": "Feedback received"}
    
    raise HTTPException(status_code=404, detail="Chat ID not found")

@app.post("/users", response_model=UserResponse)
async def create_user(user_data: UserCreateRequest):
    try:
        # Check if user already exists
        existing_user = db.users.find_one({"email": user_data.email})
        if existing_user:
            raise HTTPException(status_code=400, detail="User with this email already exists")
        
        # Create new user
        user_doc = {
            "username": user_data.username,
            "email": user_data.email,
            "password": user_data.password,  # In a real app, hash the password
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            "language": "english"  # Default language
        }
        
        result = db.users.insert_one(user_doc)
        user_doc["id"] = str(result.inserted_id)
        user_doc.pop("_id", None)  # Remove the original _id field
        user_doc.pop("password", None)  # Don't return password
        
        return UserResponse(**user_doc)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating user: {str(e)}")

@app.get("/users/{user_id}", response_model=UserResponse)
async def get_user_by_id(user_id: str):
    try:
        user = db.users.find_one({"_id": ObjectId(user_id)})
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        user["id"] = str(user["_id"])
        user.pop("_id", None)
        user.pop("password", None)  # Don't return password
        
        return UserResponse(**user)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching user: {str(e)}")

@app.get("/users")
async def get_user_by_email(email: str):
    try:
        user = db.users.find_one({"email": email})
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        user["id"] = str(user["_id"])
        user.pop("_id", None)
        user.pop("password", None)  # Don't return password
        
        return UserResponse(**user)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching user: {str(e)}")

@app.post("/messages", response_model=MessageResponse)
async def create_message(message_data: MessageCreateRequest):
    try:
        message_doc = {
            "userId": message_data.userId,
            "text": message_data.text,
            "sender": message_data.sender,
            "timestamp": message_data.timestamp or datetime.utcnow()
        }
        
        result = db.messages.insert_one(message_doc)
        message_doc["id"] = str(result.inserted_id)
        message_doc.pop("_id", None)  # Remove the original _id field
        
        return MessageResponse(**message_doc)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error saving message: {str(e)}")

@app.get("/messages")
async def get_messages_by_user_id(userId: str):
    try:
        messages = list(db.messages.find({"userId": userId}).sort("timestamp", -1))
        
        result = []
        for msg in messages:
            msg["id"] = str(msg["_id"])
            msg.pop("_id", None)
            result.append(MessageResponse(**msg))
        
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching messages: {str(e)}")

@app.delete("/messages")
async def delete_messages_by_user_id(userId: str):
    try:
        result = db.messages.delete_many({"userId": userId})
        return {"deleted_count": result.deleted_count}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting messages: {str(e)}")

# Run with: uvicorn server:app --reload