import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface TypingData {
  sentence: string;
  keystroke_times: number[];
  typing_speed: number;
  duration: number;
}

export const apiService = {
  checkUser: async (username: string) => {
    const response = await api.post('/check_user', { username });
    return response.data;
  },

  login: async (username: string, password: string) => {
    const response = await api.post('/login', { username, password });
    return response.data;
  },

  trainUser: async (username: string, typingData: TypingData[]) => {
    const response = await api.post('/train', { username, typing_data: typingData });
    return response.data;
  },

  verifyUser: async (username: string, typingData: TypingData[]) => {
    const response = await api.post('/verify', { username, typing_data: typingData });
    return response.data;
  },
};