## NLP & Feedback Module Setup

1. Install Dependencies:
   Open the terminal in this folder and run:
   pip install -r requirements.txt

2. Run the Server:
   Run this command:
   python -m uvicorn server:app --reload

3. API Endpoints for UI Integration:
   - Server URL: http://localhost:8000

   - Chat API (POST): http://localhost:8000/chat
     Body: { "query": "Your question here" }

   - Feedback API (POST): http://localhost:8000/feedback
     Body: { "chat_id": 1, "score": -1, "comment": "Bad translation" }