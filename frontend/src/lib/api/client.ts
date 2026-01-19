/**
 * API Client for Asset Borrowing System
 *
 * ⚠️ EXERCISE FOR YOU:
 * This is a basic implementation. You need to enhance it with:
 * - Better error handling with specific error types
 * - Request/response interceptors
 * - Automatic token refresh (if needed)
 * - Request cancellation
 * - Response caching hints
 * - Better TypeScript types for API responses
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

/**
 * Standard API response wrapper
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  details?: any;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

/**
 * API Client Class
 *
 * TODO: Enhance this class with:
 * - Automatic JWT token injection from localStorage
 * - Token refresh logic
 * - Request retry mechanism
 * - Better error classification (network, validation, auth, etc.)
 */
class ApiClient {
  private baseUrl: string;
  private defaultHeaders: HeadersInit;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
    };
  }

  /**
   * Get JWT token from localStorage
   * TODO: Implement secure token storage and retrieval
   */
  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('auth_token');
  }

  /**
   * Build headers with auth token
   */
  private buildHeaders(customHeaders?: HeadersInit): HeadersInit {
    const token = this.getToken();
    const headers: HeadersInit = {
      ...this.defaultHeaders,
      ...customHeaders,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  /**
   * Handle API errors
   * TODO: Implement specific error types and better error messages
   */
  private handleResponse<T>(response: Response, data: any): ApiResponse<T> {
    // Handle 401 Unauthorized - token expired or invalid
    if (response.status === 401) {
      // TODO: Implement token refresh or redirect to login
      if (typeof window !== 'undefined') {
        localStorage.removeItem('auth_token');
        // Optionally redirect to login page
        // window.location.href = '/login';
      }
    }

    return data as ApiResponse<T>;
  }

  /**
   * Generic fetch method
   *
   * TODO: Add request cancellation support using AbortController
   */
  private async fetch<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = this.buildHeaders(options?.headers);

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json();

      return this.handleResponse<T>(response, data);
    } catch (error) {
      // TODO: Better error handling - distinguish between network errors, timeout, etc.
      console.error('API request failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error occurred',
      };
    }
  }

  /**
   * GET request
   */
  async get<T>(endpoint: string, params?: Record<string, any>): Promise<ApiResponse<T>> {
    const queryString = params ? new URLSearchParams(params).toString() : '';
    const url = queryString ? `${endpoint}?${queryString}` : endpoint;

    return this.fetch<T>(url, {
      method: 'GET',
    });
  }

  /**
   * POST request
   */
  async post<T>(endpoint: string, body?: any): Promise<ApiResponse<T>> {
    return this.fetch<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  /**
   * PUT request
   */
  async put<T>(endpoint: string, body?: any): Promise<ApiResponse<T>> {
    return this.fetch<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  /**
   * PATCH request
   */
  async patch<T>(endpoint: string, body?: any): Promise<ApiResponse<T>> {
    return this.fetch<T>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  }

  /**
   * DELETE request
   */
  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.fetch<T>(endpoint, {
      method: 'DELETE',
    });
  }

  /**
   * Set auth token (call this after login)
   * TODO: Implement secure token storage
   */
  setToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', token);
    }
  }

  /**
   * Clear auth token (call this after logout)
   */
  clearToken(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
    }
  }

  /**
   * Check if user is authenticated
   * TODO: Implement proper token validation
   */
  isAuthenticated(): boolean {
    return !!this.getToken();
  }
}

// Create and export singleton instance
export const apiClient = new ApiClient();

// Export type for use in hooks
export type { ApiResponse };
