import axios from 'axios';
import { ScanResult, UploadResponse, DashboardStats, ThreatIntelligence } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const scanService = {
  // Upload file for scanning
  uploadFile: async (file: File): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post('/scan/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Get scan result by ID
  getScanResult: async (scanId: string): Promise<ScanResult> => {
    const response = await api.get(`/scan/${scanId}`);
    return response.data;
  },

  // Get all scan results with pagination
  getAllScans: async (page = 1, limit = 20, status?: string): Promise<{
    scans: ScanResult[];
    total: number;
    page: number;
    totalPages: number;
  }> => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });
    
    if (status) {
      params.append('status', status);
    }
    
    const response = await api.get(`/scan?${params}`);
    return response.data;
  },

  // Delete scan result
  deleteScan: async (scanId: string): Promise<void> => {
    await api.delete(`/scan/${scanId}`);
  },

  // Get dashboard statistics
  getDashboardStats: async (): Promise<DashboardStats> => {
    const response = await api.get('/dashboard/stats');
    return response.data;
  },

  // Get threat intelligence for a hash
  getThreatIntelligence: async (hash: string): Promise<ThreatIntelligence> => {
    const response = await api.get(`/threat-intel/${hash}`);
    return response.data;
  },

  // Rescan file
  rescanFile: async (scanId: string): Promise<{ message: string }> => {
    const response = await api.post(`/scan/${scanId}/rescan`);
    return response.data;
  },
};

export const healthService = {
  // Check API health
  checkHealth: async (): Promise<{ status: string; timestamp: string }> => {
    const response = await api.get('/health');
    return response.data;
  },
};

export default api;