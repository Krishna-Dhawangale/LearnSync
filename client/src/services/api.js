import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

/**
 * Create a new study session
 */
export const createStudySession = async (sessionData) => {
  try {
    const response = await axios.post(`${API_URL}/sessions`, sessionData, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Network error' };
  }
};

/**
 * Get user's study sessions
 */
export const getUserSessions = async (userId) => {
  try {
    const response = await axios.get(`${API_URL}/sessions/${userId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Network error' };
  }
};

/**
 * Get dashboard analytics
 */
export const getDashboard = async (userId) => {
  try {
    const response = await axios.get(`${API_URL}/dashboard?userId=${userId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Network error' };
  }
};

/**
 * Get topic mastery
 */
export const getMastery = async (userId) => {
  try {
    const response = await axios.get(`${API_URL}/mastery?userId=${userId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Network error' };
  }
};

/**
 * Get weak topics
 */
export const getWeakTopics = async (userId) => {
  try {
    const response = await axios.get(`${API_URL}/weak-topics?userId=${userId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Network error' };
  }
};

/**
 * Get exam prediction
 */
export const getPrediction = async (userId) => {
  try {
    const response = await axios.get(`${API_URL}/prediction?userId=${userId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Network error' };
  }
};
