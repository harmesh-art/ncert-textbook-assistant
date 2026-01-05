# NCERT Textbook Assistant - Frontend UI

A modern, responsive chat interface for interacting with NCERT textbooks.
## Features

- Responsive Design: Works seamlessly on both web and mobile devices
- Chat Interface: Modern chat UI with message history
- File Upload: Support for PDF and image uploads
- Subject Selection: Filter by subject (Math, Science, Social Science, English, Urdu, Local Language)
- Smart Responses: Mock system that shows "I don't know" for out-of-scope queries


## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The app will open at `http://localhost:3000`

### Build

```bash
npm run build
```

## Usage

1. Select a Subject (optional): Choose from the dropdown in the header
2. Upload Files: Click the upload button to add PDF or image files
3. Ask Questions: Type your question in the input field and press Enter or click Send
4. View Responses: The bot will respond based on the mock knowledge base

## Mock Knowledge Base

The app includes a mock knowledge base with common terms. If a query doesn't match any terms, the bot will respond with "I don't know" - simulating out-of-scope query handling.

## Technology Stack

- React 18
- Vite
- Tailwind CSS
- Lucide React (Icons)









