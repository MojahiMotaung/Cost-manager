export interface IExpense {
  id: string;
  userId: string;
  amount: number;
  description?: string | null;
  categoryId?: string | null;
  date: Date;
  receiptUrl?: string | null;
  createdAt: Date;
  updatedAt: Date;
  category?: ICategory | null;
}

export interface ICategory {
  id: string;
  name: string;
  userId: string;
  color?: string | null;
  icon?: string | null;
  createdAt: Date;
  updatedAt: Date;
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

export interface IUpdateCategoryRequest {
  name?: string;
  color?: string;
  icon?: string;
}

export interface IExpenseQueryParams {
  page?: number;
  limit?: number;
  categoryId?: string;
  startDate?: string;
  endDate?: string;
  minAmount?: number;
  maxAmount?: number;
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
