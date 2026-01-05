// API service to connect frontend with backend
const API_BASE_URL = 'http://localhost:8000';

// Chat API
export const chatAPI = {
  sendMessage: async (message, language = null) => {
    try {
      const requestBody = {
        query: message,
      };
      
      // If language is specified, include it in the request
      if (language) {
        requestBody.language = language;
      }
      
      const response = await fetch(`${API_BASE_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  },

  sendFeedback: async (chatId, feedbackScore, comment = null) => {
    try {
      const response = await fetch(`${API_BASE_URL}/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: chatId,
          score: feedbackScore,
          comment: comment,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error sending feedback:', error);
      throw error;
    }
  },
};

// Health check for backend
export const healthCheck = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/docs`);
    return response.ok;
  } catch (error) {
    console.error('Backend health check failed:', error);
    return false;
  }
};