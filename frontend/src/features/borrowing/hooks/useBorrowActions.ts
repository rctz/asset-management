/**
 * TanStack Query Hooks for Borrowing Management
 *
 * ⚠️ EXERCISE FOR YOU:
 * This is a basic implementation. You need to enhance it with:
 * - Proper error handling with user-friendly error messages
 * - Better loading states with skeletons
 * - Request caching and invalidation strategies
 * - Optimistic updates for better UX
 * - Real-time updates for pending requests (polling or WebSocket)
 * - Status transition validation
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@lib/api/client';
import { BorrowRecord, BorrowRequest, BorrowApprove, BorrowQueryParams } from '@lib/validations/item.schema';

// Query keys
export const borrowingKeys = {
  all: ['borrowing'] as const,
  requests: () => [...borrowingKeys.all, 'requests'] as const,
  request: (id: string) => [...borrowingKeys.all, 'request', id] as const,
  myBorrowings: () => [...borrowingKeys.all, 'my'] as const,
};

/**
 * Fetch all borrow requests (Manager/Admin only)
 *
 * TODO: Add polling for real-time updates on pending requests
 * TODO: Implement filters by date range
 */
export function useBorrowRequests(params: BorrowQueryParams = { page: 1, limit: 10 }) {
  return useQuery({
    queryKey: [...borrowingKeys.requests(), params],
    queryFn: async () => {
      const response = await apiClient.get<{
        data: BorrowRecord[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          pages: number;
        };
      }>('/borrowing/requests', params);

      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to fetch borrow requests');
      }

      return response.data;
    },
    staleTime: 1000 * 60 * 2, // 2 minutes - shorter for managers to see updates
    refetchInterval: 1000 * 60 * 1, // Auto-refetch every minute
  });
}

/**
 * Fetch current user's borrowings
 *
 * TODO: Add filters by status
 * TODO: Implement infinite scroll
 */
export function useMyBorrowings(params: BorrowQueryParams = { page: 1, limit: 10 }) {
  return useQuery({
    queryKey: [...borrowingKeys.myBorrowings(), params],
    queryFn: async () => {
      const response = await apiClient.get<{
        data: BorrowRecord[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          pages: number;
        };
      }>('/borrowing/my-borrowings', params);

      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to fetch borrowings');
      }

      return response.data;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Fetch single borrow request by ID
 *
 * TODO: Add proper error handling for not found requests
 */
export function useBorrowRequest(id: string) {
  return useQuery({
    queryKey: borrowingKeys.request(id),
    queryFn: async () => {
      const response = await apiClient.get<BorrowRecord>(`/borrowing/${id}`);

      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to fetch borrow request');
      }

      return response.data;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

/**
 * Create new borrow request
 *
 * TODO: Add validation for item availability
 * TODO: Show confirmation dialog before submission
 * TODO: Add optimistic updates for better UX
 */
export function useCreateBorrowRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (requestData: BorrowRequest) => {
      const response = await apiClient.post<BorrowRecord>('/borrowing/request', requestData);

      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to create borrow request');
      }

      return response.data;
    },
    onSuccess: () => {
      // Invalidate my borrowings to show the new request
      queryClient.invalidateQueries({ queryKey: borrowingKeys.myBorrowings() });

      // Invalidate borrow requests for managers
      queryClient.invalidateQueries({ queryKey: borrowingKeys.requests() });
    },
    onError: (error: Error) => {
      // TODO: Show user-friendly error message via toast
      console.error('Create borrow request error:', error.message);
    },
  });
}

/**
 * Approve/Reject borrow request (Manager/Admin only)
 *
 * TODO: Add confirmation dialog
 * TODO: Add optimistic updates for better UX
 * TODO: Add email notification simulation
 */
export function useApproveBorrowRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, approveData }: { id: string; approveData: BorrowApprove }) => {
      const response = await apiClient.put<BorrowRecord>(
        `/borrowing/${id}/approve`,
        approveData
      );

      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to approve borrow request');
      }

      return response.data;
    },
    onSuccess: (data, variables) => {
      // Update specific request in cache
      queryClient.setQueryData(borrowingKeys.request(variables.id), data);

      // Invalidate borrow requests list
      queryClient.invalidateQueries({ queryKey: borrowingKeys.requests() });

      // Invalidate my borrowings (in case the borrower is viewing)
      queryClient.invalidateQueries({ queryKey: borrowingKeys.myBorrowings() });
    },
    onError: (error: Error) => {
      // TODO: Show user-friendly error message via toast
      console.error('Approve borrow request error:', error.message);
    },
  });
}

/**
 * Confirm item as borrowed (User only)
 *
 * TODO: Add confirmation dialog
 * TODO: Add optimistic updates for better UX
 */
export function useConfirmBorrow() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.put<BorrowRecord>(`/borrowing/${id}/confirm-borrow`);

      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to confirm borrowing');
      }

      return response.data;
    },
    onSuccess: (data, variables) => {
      // Update specific request in cache
      queryClient.setQueryData(borrowingKeys.request(variables), data);

      // Invalidate my borrowings
      queryClient.invalidateQueries({ queryKey: borrowingKeys.myBorrowings() });

      // Invalidate borrow requests for managers
      queryClient.invalidateQueries({ queryKey: borrowingKeys.requests() });
    },
    onError: (error: Error) => {
      // TODO: Show user-friendly error message via toast
      console.error('Confirm borrow error:', error.message);
    },
  });
}

/**
 * Return borrowed item
 *
 * TODO: Add condition confirmation (e.g., item condition)
 * TODO: Add optimistic updates for better UX
 */
export function useReturnItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.put<BorrowRecord>(`/borrowing/${id}/return`);

      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to return item');
      }

      return response.data;
    },
    onSuccess: (data, variables) => {
      // Update specific request in cache
      queryClient.setQueryData(borrowingKeys.request(variables), data);

      // Invalidate my borrowings
      queryClient.invalidateQueries({ queryKey: borrowingKeys.myBorrowings() });

      // Invalidate borrow requests for managers
      queryClient.invalidateQueries({ queryKey: borrowingKeys.requests() });
    },
    onError: (error: Error) => {
      // TODO: Show user-friendly error message via toast
      console.error('Return item error:', error.message);
    },
  });
}

/**
 * Get borrowing statistics (optional enhancement)
 *
 * TODO: Implement dashboard statistics
 * - Total pending requests
 * - Total borrowed items
 * - Total returned items
 * - Overdue items (if due date is implemented)
 */
export function useBorrowStats() {
  return useQuery({
    queryKey: [...borrowingKeys.all, 'stats'],
    queryFn: async () => {
      // This endpoint doesn't exist yet - you'd need to create it
      const response = await apiClient.get<{
        pending: number;
        borrowed: number;
        returned: number;
      }>('/borrowing/stats');

      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to fetch stats');
      }

      return response.data;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}
