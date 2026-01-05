export interface IUser {
  id: string;
  email: string;
}

export interface IAuthResponse {
  accessToken: string;
  refreshToken: string;
  user: IUser;
}

export interface IExpense {
  id: string;
  userId: string;
  amount: number;
  description?: string | null;
  categoryId?: string | null;
  date: string;
  receiptUrl?: string | null;
  createdAt: string;
  updatedAt: string;
  category?: ICategory | null;
}

export interface ICategory {
  id: string;
  name: string;
  userId: string;
  color?: string | null;
  icon?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ICreateExpenseRequest {
  amount: number;
  description?: string;
  categoryId?: string;
  date?: string;
  receiptUrl?: string;
}

export interface IUpdateExpenseRequest {
  amount?: number;
  description?: string;
  categoryId?: string;
  date?: string;
  receiptUrl?: string;
}

export interface ICreateCategoryRequest {
  name: string;
  color?: string;
  icon?: string;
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

export interface IOcrResult {
  text: string;
  amount?: number;
  date?: string;
  merchant?: string;
  items?: Array<{ description: string; amount: number }>;
  confidence: number;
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
