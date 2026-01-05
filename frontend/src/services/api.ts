import axios, { AxiosInstance, AxiosError } from 'axios';
import {
  IAuthResponse,
  ILoginRequest,
  IRegisterRequest,
  IExpense,
  ICreateExpenseRequest,
  IUpdateExpenseRequest,
  ICategory,
  ICreateCategoryRequest,
  IPaginatedResponse,
  IOcrResult,
  IReportResponse,
  IApiResponse,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add auth token to requests
    this.client.interceptors.request.use((config) => {
      const token = localStorage.getItem('accessToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Handle token refresh on 401
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        if (error.response?.status === 401) {
          const refreshToken = localStorage.getItem('refreshToken');
          if (refreshToken) {
            try {
              const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
                refreshToken,
              });
              const { accessToken } = response.data.data;
              localStorage.setItem('accessToken', accessToken);
              error.config!.headers.Authorization = `Bearer ${accessToken}`;
              return this.client.request(error.config!);
            } catch {
              localStorage.removeItem('accessToken');
              localStorage.removeItem('refreshToken');
              window.location.href = '/login';
            }
          }
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth
  async login(credentials: ILoginRequest): Promise<IApiResponse<IAuthResponse>> {
    const response = await this.client.post('/auth/login', credentials);
    return response.data;
  }

  async register(data: IRegisterRequest): Promise<IApiResponse<IAuthResponse>> {
    const response = await this.client.post('/auth/register', data);
    return response.data;
  }

  async refreshToken(refreshToken: string): Promise<IApiResponse<{ accessToken: string }>> {
    const response = await this.client.post('/auth/refresh', { refreshToken });
    return response.data;
  }

  // Expenses
  async getExpenses(params?: {
    page?: number;
    limit?: number;
    categoryId?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<IApiResponse<IPaginatedResponse<IExpense>>> {
    const response = await this.client.get('/expenses', { params });
    return response.data;
  }

  async getExpense(id: string): Promise<IApiResponse<IExpense>> {
    const response = await this.client.get(`/expenses/${id}`);
    return response.data;
  }

  async createExpense(data: ICreateExpenseRequest): Promise<IApiResponse<IExpense>> {
    const response = await this.client.post('/expenses', data);
    return response.data;
  }

  async updateExpense(id: string, data: IUpdateExpenseRequest): Promise<IApiResponse<IExpense>> {
    const response = await this.client.put(`/expenses/${id}`, data);
    return response.data;
  }

  async deleteExpense(id: string): Promise<IApiResponse> {
    const response = await this.client.delete(`/expenses/${id}`);
    return response.data;
  }

  // Categories
  async getCategories(): Promise<IApiResponse<ICategory[]>> {
    const response = await this.client.get('/categories');
    return response.data;
  }

  async getCategory(id: string): Promise<IApiResponse<ICategory>> {
    const response = await this.client.get(`/categories/${id}`);
    return response.data;
  }

  async createCategory(data: ICreateCategoryRequest): Promise<IApiResponse<ICategory>> {
    const response = await this.client.post('/categories', data);
    return response.data;
  }

  async updateCategory(id: string, data: Partial<ICreateCategoryRequest>): Promise<IApiResponse<ICategory>> {
    const response = await this.client.put(`/categories/${id}`, data);
    return response.data;
  }

  async deleteCategory(id: string): Promise<IApiResponse> {
    const response = await this.client.delete(`/categories/${id}`);
    return response.data;
  }

  // OCR
  async processReceipt(file: File): Promise<IApiResponse<{ success: boolean; data?: IOcrResult; error?: string }>> {
    const formData = new FormData();
    formData.append('image', file);
    const response = await this.client.post('/ocr/process', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  // Reports
  async getReport(params: {
    startDate: string;
    endDate: string;
    groupBy?: 'day' | 'week' | 'month' | 'category';
  }): Promise<IApiResponse<IReportResponse>> {
    const response = await this.client.get('/reports', { params });
    return response.data;
  }
}

export const apiService = new ApiService();
