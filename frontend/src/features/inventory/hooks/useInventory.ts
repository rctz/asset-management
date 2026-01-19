/**
 * TanStack Query Hooks for Inventory Management
 *
 * ⚠️ EXERCISE FOR YOU:
 * This is a basic implementation. You need to enhance it with:
 * - Proper error handling with user-friendly error messages
 * - Better loading states with skeletons
 * - Request caching and invalidation strategies
 * - Optimistic updates for better UX
 * - Pagination cursor handling
 * - Advanced filtering and sorting
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@lib/api/client';
import { Item, ItemCreate, ItemUpdate, ItemQueryParams } from '@lib/validations/item.schema';

// Query keys
export const inventoryKeys = {
  all: ['inventory'] as const,
  lists: () => [...inventoryKeys.all, 'list'] as const,
  list: (params: ItemQueryParams) => [...inventoryKeys.lists(), params] as const,
  details: () => [...inventoryKeys.all, 'detail'] as const,
  detail: (id: string) => [...inventoryKeys.details(), id] as const,
};

/**
 * Fetch items with pagination, filtering, and sorting
 *
 * TODO: Add retry logic for failed requests
 * TODO: Implement infinite scroll for better UX
 */
export function useItems(params: ItemQueryParams = { page: 1, limit: 10 }) {
  return useQuery({
    queryKey: inventoryKeys.list(params),
    queryFn: async () => {
      const response = await apiClient.get<{
        data: Item[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          pages: number;
        };
      }>('/items', params);

      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to fetch items');
      }

      return response.data;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Fetch single item by ID
 *
 * TODO: Add proper error handling for not found items
 */
export function useItem(id: string) {
  return useQuery({
    queryKey: inventoryKeys.detail(id),
    queryFn: async () => {
      const response = await apiClient.get<Item>(`/items/${id}`);

      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to fetch item');
      }

      return response.data;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Create new item
 *
 * TODO: Add optimistic updates for better UX
 * TODO: Show progress feedback for image uploads
 */
export function useCreateItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (itemData: ItemCreate) => {
      const response = await apiClient.post<Item>('/items', itemData);

      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to create item');
      }

      return response.data;
    },
    onSuccess: () => {
      // Invalidate items list to refetch
      queryClient.invalidateQueries({ queryKey: inventoryKeys.lists() });
    },
    onError: (error: Error) => {
      // TODO: Show user-friendly error message via toast
      console.error('Create item error:', error.message);
    },
  });
}

/**
 * Update existing item
 *
 * TODO: Add optimistic updates for better UX
 * TODO: Show progress feedback for image uploads
 */
export function useUpdateItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, itemData }: { id: string; itemData: ItemUpdate }) => {
      const response = await apiClient.put<Item>(`/items/${id}`, itemData);

      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to update item');
      }

      return response.data;
    },
    onSuccess: (data, variables) => {
      // Update specific item in cache
      queryClient.setQueryData(inventoryKeys.detail(variables.id), data);

      // Invalidate items list
      queryClient.invalidateQueries({ queryKey: inventoryKeys.lists() });
    },
    onError: (error: Error) => {
      // TODO: Show user-friendly error message via toast
      console.error('Update item error:', error.message);
    },
  });
}

/**
 * Delete item
 *
 * TODO: Add confirmation dialog
 * TODO: Add optimistic updates for better UX
 */
export function useDeleteItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.delete<{ message: string }>(`/items/${id}`);

      if (!response.success) {
        throw new Error(response.error || 'Failed to delete item');
      }

      return response.data;
    },
    onSuccess: (_, variables) => {
      // Remove item from cache
      queryClient.removeQueries({ queryKey: inventoryKeys.detail(variables) });

      // Invalidate items list
      queryClient.invalidateQueries({ queryKey: inventoryKeys.lists() });
    },
    onError: (error: Error) => {
      // TODO: Show user-friendly error message via toast
      console.error('Delete item error:', error.message);
    },
  });
}

/**
 * Bulk operations for items (optional enhancement)
 *
 * TODO: Implement bulk delete, bulk update, etc.
 */
export function useBulkDeleteItems() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (ids: string[]) => {
      // Delete items in parallel
      await Promise.all(
        ids.map((id) => apiClient.delete(`/items/${id}`))
      );

      return ids;
    },
    onSuccess: (deletedIds) => {
      // Remove items from cache
      deletedIds.forEach((id) => {
        queryClient.removeQueries({ queryKey: inventoryKeys.detail(id) });
      });

      // Invalidate items list
      queryClient.invalidateQueries({ queryKey: inventoryKeys.lists() });
    },
    onError: (error: Error) => {
      // TODO: Show user-friendly error message via toast
      console.error('Bulk delete error:', error.message);
    },
  });
}
