// Database utility - API calls to backend
const API_BASE_URL = 'http://localhost:8000'; // Backend server URL

export const initDB = async () => {
  try {
    // Test connection to backend
    const response = await fetch(`${API_BASE_URL}/docs`, {
      method: 'GET',
    });
    
    if (response.ok) {
      return { connected: true, message: 'Connected to backend successfully' };
    } else {
      return { connected: false, message: 'Backend connection failed' };
    }
  } catch (error) {
    console.error('Backend connection error:', error);
    return { connected: false, message: `Backend connection failed: ${error.message}` };
  }
};

// Initialize the database connection
initDB();

export const createUser = async (userData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || 'Failed to create user');
    }
    
    return response.json();
  } catch (error) {
    throw error;
  }
};

export const getUserByEmail = async (email) => {
  try {
    const response = await fetch(`${API_BASE_URL}/users?email=${encodeURIComponent(email)}`);
    
    if (!response.ok) {
      throw new Error('Failed to get user');
    }
    
    return response.json();
  } catch (error) {
    throw error;
  }
};

export const getUserById = async (userId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/users/${userId}`);
    
    if (!response.ok) {
      throw new Error('Failed to get user');
    }
    
    return response.json();
  } catch (error) {
    throw error;
  }
};

export const saveMessage = async (message) => {
  try {
    const response = await fetch(`${API_BASE_URL}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(message),
    });
    
    if (!response.ok) {
      throw new Error('Failed to save message');
    }
    
    return response.json();
  } catch (error) {
    throw error;
  }
};

export const getMessagesByUserId = async (userId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/messages?userId=${userId}`);
    
    if (!response.ok) {
      throw new Error('Failed to get messages');
    }
    
    return response.json();
  } catch (error) {
    throw error;
  }
};

export const deleteUserMessages = async (userId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/messages?userId=${userId}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      throw new Error('Failed to delete messages');
    }
    
    return response.json();
  } catch (error) {
    throw error;
  }
};

export const getDatabaseStatus = () => {
  // For now, we'll assume the backend is connected if the app is running
  // In a real implementation, you might want to check the actual backend status
  return {
    connected: true, // Assuming backend is running
    message: 'Connected to backend successfully',
  };
};

