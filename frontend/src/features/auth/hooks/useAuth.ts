/**
 * TanStack Query Hooks for Authentication
 *
 * ⚠️ EXERCISE FOR YOU:
 * This is a basic implementation. You need to enhance it with:
 * - Proper error handling with user-friendly error messages
 * - Auto-refresh token mechanism
 * - Better loading states
 * - Request caching and invalidation strategies
 * - Optimistic updates for better UX
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@lib/api/client';
import { User, UserLogin, UserCreate } from '@lib/validations/item.schema';

// Query keys
export const authKeys = {
  all: ['auth'] as const,
  user: () => [...authKeys.all, 'user'] as const,
};

/**
 * Get current authenticated user
 *
 * TODO: Add proper error handling for expired tokens
 */
export function useAuth() {
  const queryClient = useQueryClient();

  const {
    data: user,
    isLoading,
    error,
  } = useQuery({
    queryKey: authKeys.user(),
    queryFn: async () => {
      const response = await apiClient.get<User>('/auth/me');

      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to fetch user');
      }

      return response.data;
    },
    retry: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const loginMutation = useMutation({
    mutationFn: async (credentials: UserLogin) => {
      const response = await apiClient.post<{
        token: string;
        user: User;
      }>('/auth/login', credentials);

      if (!response.success || !response.data) {
        throw new Error(response.error || 'Login failed');
      }

      return response.data;
    },
    onSuccess: (data) => {
      // Store token
      apiClient.setToken(data.token);

      // Set user data in cache
      queryClient.setQueryData(authKeys.user(), data.user);
    },
    onError: (error: Error) => {
      // TODO: Show user-friendly error message via toast
      console.error('Login error:', error.message);
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (userData: UserCreate) => {
      const response = await apiClient.post<{
        token: string;
        user: User;
      }>('/auth/register', userData);

      if (!response.success || !response.data) {
        throw new Error(response.error || 'Registration failed');
      }

      return response.data;
    },
    onSuccess: (data) => {
      // Store token
      apiClient.setToken(data.token);

      // Set user data in cache
      queryClient.setQueryData(authKeys.user(), data.user);
    },
    onError: (error: Error) => {
      // TODO: Show user-friendly error message via toast
      console.error('Registration error:', error.message);
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      // Clear token
      apiClient.clearToken();

      // Clear user data from cache
      queryClient.setQueryData(authKeys.user(), null);

      // Clear all queries
      queryClient.clear();
    },
  });

  return {
    user,
    isLoading,
    error,
    isAuthenticated: !!user,
    login: loginMutation.mutateAsync,
    register: registerMutation.mutateAsync,
    logout: logoutMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    isRegistering: registerMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
  };
}
