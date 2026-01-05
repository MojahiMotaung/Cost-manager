export interface IExpenseDocument {
  id: string;
  userId: string;
  amount: number;
  description?: string;
  categoryId?: string;
  categoryName?: string;
  date: string;
  receiptUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ISearchRequest {
  query?: string;
  userId: string;
  page?: number;
  limit?: number;
  categoryId?: string;
  startDate?: string;
  endDate?: string;
  minAmount?: number;
  maxAmount?: number;
}

export interface IReportRequest {
  userId: string;
  startDate: string;
  endDate: string;
  groupBy?: 'day' | 'week' | 'month' | 'category';
}

export interface IReportResponse {
  total: number;
  count: number;
  period: {
    start: string;
    end: string;
  };
  breakdown?: Array<{
    period: string;
    amount: number;
    count: number;
  }>;
  byCategory?: Array<{
    categoryId: string;
    categoryName: string;
    amount: number;
    count: number;
  }>;
}

export interface IApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface IPaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
