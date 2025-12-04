/// <reference types="vite/client" />
import axios from 'axios';

// Create axios instance
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000, // 60 seconds for AI responses
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Add custom settings from localStorage
    const savedSettings = localStorage.getItem('chatSettings');
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      if (settings.apiKey) {
        config.headers['x-openai-key'] = settings.apiKey;
      }
      if (settings.model) {
        config.headers['x-openai-model'] = settings.model;
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// API Functions
export const chatAPI = {
  // Send message and get AI response
  sendMessage: async (message, conversationId = null) => {
    const response = await apiClient.post('/api/chat', {
      message,
      conversationId,
    });
    return response.data;
  },

  // Get conversation history
  getHistory: async (conversationId) => {
    const response = await apiClient.get(`/api/chat/history/${conversationId}`);
    return response.data;
  },

  // Clear conversation
  clearConversation: async (conversationId) => {
    const response = await apiClient.delete(`/api/chat/history/${conversationId}`);
    return response.data;
  },
};

export const ingestAPI = {
  // Upload document
  uploadDocument: async (file, onProgress) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post('/api/ingest', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress) {
          const percent = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onProgress(percent);
        }
      },
    });
    return response.data;
  },

  // Get all documents
  getDocuments: async () => {
    const response = await apiClient.get('/api/documents');
    return response.data;
  },

  // Delete document
  deleteDocument: async (documentId) => {
    const response = await apiClient.delete(`/api/documents/${documentId}`);
    return response.data;
  },

  // Get document details
  getDocument: async (documentId) => {
    const response = await apiClient.get(`/api/documents/${documentId}`);
    return response.data;
  },
};

export const healthAPI = {
  // Check API health
  check: async () => {
    const response = await apiClient.get('/health');
    return response.data;
  },
};

export default apiClient;
