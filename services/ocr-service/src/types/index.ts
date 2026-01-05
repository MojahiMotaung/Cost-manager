export interface IOcrResult {
  text: string;
  amount?: number;
  date?: string;
  merchant?: string;
  items?: Array<{ description: string; amount: number }>;
  confidence: number;
}

export interface IOcrResponse {
  success: boolean;
  data?: IOcrResult;
  error?: string;
}

export interface IApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
