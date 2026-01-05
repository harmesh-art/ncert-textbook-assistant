# NCERT Textbook Assistant

A comprehensive AI-powered chatbot system for interacting with NCERT textbooks. This project provides an intelligent question-answering system that supports multiple languages, file uploads, and uses Retrieval Augmented Generation (RAG) to provide accurate answers from NCERT textbook content.

## 🌟 Features

- **Multi-language Support**: Supports English, Hindi, Odia, and Urdu with automatic language detection
- **Intelligent Q&A**: Uses RAG (Retrieval Augmented Generation) to provide accurate answers from NCERT textbooks
- **File Upload**: Support for PDF, image, and text file uploads
- **Subject Selection**: Filter by subject (Math, Science, Social Science, English, Urdu, Local Language)
- **Voice Input**: Voice-to-text functionality for hands-free interaction
- **User Authentication**: Login and registration system with user profiles
- **Chat History**: Persistent chat history with MongoDB
- **Feedback System**: Collect and store user feedback for continuous improvement
- **Responsive Design**: Modern, responsive UI that works on web and mobile devices

## 🏗️ Project Structure

```
ncert-textbook-assistant/
├── intel_project/          # Frontend React application
│   ├── src/                # React source code
│   │   ├── components/     # React components
│   │   ├── context/        # React context providers
│   │   └── utils/          # Utility functions
│   ├── server/             # Node.js backend server
│   └── package.json        # Frontend dependencies
├── nlp_backend_module/     # Python NLP backend
│   └── NLP/                # NLP engine and FastAPI server
│       ├── server.py       # FastAPI server
│       ├── nlp_engine.py   # NLP processing engine
│       └── requirements.txt
├── rag/                    # RAG (Retrieval Augmented Generation) module
│   └── retriver.py         # FAISS-based retrieval system
└── vector_store/           # Pre-built vector embeddings for NCERT content
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v16 or higher)
- **Python** (v3.8 or higher)
- **MongoDB** (running locally or connection string)
- **OpenAI API Key** (for LLM responses)

### Installation

#### 1. Frontend Setup

```bash
cd intel_project
npm install
```

#### 2. Backend Server Setup (Node.js)

```bash
cd intel_project/server
npm install
```

#### 3. NLP Backend Setup (Python)

```bash
cd nlp_backend_module/NLP
pip install -r requirements.txt
```

Create a `.env` file in `nlp_backend_module/NLP/`:

```env
OPENAI_API_KEY=your_openai_api_key_here
```

#### 4. MongoDB Setup

Make sure MongoDB is running on `localhost:27017` or update the connection string in:
- `nlp_backend_module/NLP/server.py` (line 40)

### Running the Application

#### Start the Frontend

```bash
cd intel_project
npm run dev
```

The frontend will be available at `http://localhost:5173` (or the port shown in terminal)

#### Start the Node.js Backend

```bash
cd intel_project/server
npm start
```

#### Start the NLP Backend (FastAPI)

```bash
cd nlp_backend_module/NLP
python -m uvicorn server:app --reload
```

The NLP API will be available at `http://localhost:8000`

## 📖 Usage

1. **Start all services** (Frontend, Node.js backend, and Python NLP backend)
2. **Open the application** in your browser
3. **Register/Login** to create an account
4. **Select a subject** (optional) from the dropdown
5. **Upload files** (PDF, images, or text) if needed
6. **Ask questions** via text input or voice
7. **View responses** generated from NCERT textbook content

## 🔧 Technology Stack

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **Lucide React** - Icons
- **MongoDB** - Database client

### Backend
- **Node.js/Express** - Backend server
- **FastAPI** - Python API server
- **MongoDB** - Database
- **OpenAI API** - LLM for response generation

### NLP & RAG
- **FastAPI** - Python web framework
- **Sentence Transformers** - Text embeddings
- **FAISS** - Vector similarity search
- **Deep Translator** - Multi-language translation
- **LangID** - Language detection

## 📡 API Endpoints

### NLP Backend (FastAPI - Port 8000)

- `POST /chat` - Send a chat message
  ```json
  {
    "query": "What is photosynthesis?",
    "language": "english",
    "subject": "science"
  }
  ```

- `POST /feedback` - Submit feedback
  ```json
  {
    "chat_id": 1,
    "score": 1,
    "comment": "Great answer!"
  }
  ```

- `POST /register` - User registration
- `POST /login` - User login

## 🗂️ Database Schema

### MongoDB Collections

- **users** - User accounts and profiles
- **messages** - Chat message history
- **feedback** - User feedback records

## 🔐 Environment Variables

Create a `.env` file in `nlp_backend_module/NLP/`:

```env
OPENAI_API_KEY=your_openai_api_key_here
MONGODB_URI=mongodb://localhost:27017
DB_NAME=ncert_chatbot
```

## 🛠️ Development

### Building for Production

```bash
cd intel_project
npm run build
```

The production build will be in the `dist/` directory.

### Project Structure Details

- **Frontend Components**: Located in `intel_project/src/components/`
- **API Utilities**: Located in `intel_project/src/utils/`
- **NLP Engine**: Located in `nlp_backend_module/NLP/nlp_engine.py`
- **RAG Retriever**: Located in `rag/retriver.py`

## 📝 Notes

- The vector store contains pre-processed embeddings of NCERT textbook content
- Large binary files (`.npy`, `.faiss.index`) are excluded from git (see `.gitignore`)
- Database files and feedback history are stored locally
- The system uses RAG to retrieve relevant context before generating responses

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is part of an educational initiative for NCERT textbook assistance.

## 👤 Author

**harmesh-art**

## 🙏 Acknowledgments

- NCERT for educational content
- OpenAI for LLM capabilities
- FastAPI and React communities

---

For detailed frontend documentation, see [intel_project/README.md](intel_project/README.md)

