"use client"

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { LeaveType, LeaveBalance, LeaveRequestFormData } from '@/types'

// Hook to fetch leave types
export function useLeaveTypes() {
  return useQuery<LeaveType[]>({
    queryKey: ['leave-types'],
    queryFn: async () => {
      const response = await fetch('/api/leave-types')
      if (!response.ok) {
        throw new Error('Failed to fetch leave types')
      }
      return response.json()
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// Hook to fetch leave balances
export function useLeaveBalances(year?: number) {
  const currentYear = year || new Date().getFullYear()
  
  return useQuery({
    queryKey: ['leave-balances', currentYear],
    queryFn: async () => {
      const response = await fetch(`/api/leave-balance?year=${currentYear}`)
      if (!response.ok) {
        throw new Error('Failed to fetch leave balances')
      }
      return response.json()
    },
    staleTime: 2 * 60 * 1000, // 2 minutes (more frequent updates for balances)
  })
}

// Hook to fetch leave requests
export function useLeaveRequests(filters?: {
  status?: string
  year?: number
  limit?: number
  offset?: number
}) {
  const queryParams = new URLSearchParams()
  
  if (filters?.status) queryParams.append('status', filters.status)
  if (filters?.year) queryParams.append('year', filters.year.toString())
  if (filters?.limit) queryParams.append('limit', filters.limit.toString())
  if (filters?.offset) queryParams.append('offset', filters.offset.toString())

  return useQuery({
    queryKey: ['leave-requests', filters],
    queryFn: async () => {
      const response = await fetch(`/api/leave-requests?${queryParams.toString()}`)
      if (!response.ok) {
        throw new Error('Failed to fetch leave requests')
      }
      return response.json()
    },
    staleTime: 30 * 1000, // 30 seconds
  })
}

// Hook to create leave request
export function useCreateLeaveRequest() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: LeaveRequestFormData) => {
      const response = await fetch('/api/leave-requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || errorData.error || 'Failed to create leave request')
      }
      
      return response.json()
    },
    onSuccess: () => {
      // Invalidate and refetch related queries
      queryClient.invalidateQueries({ queryKey: ['leave-requests'] })
      queryClient.invalidateQueries({ queryKey: ['leave-balances'] })
    },
  })
}

// Hook to cancel leave request
export function useCancelLeaveRequest() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/leave-requests/${id}`, {
        method: 'DELETE',
      })
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || errorData.error || 'Failed to cancel leave request')
      }
      
      return response.json()
    },
    onSuccess: () => {
      // Invalidate and refetch related queries
      queryClient.invalidateQueries({ queryKey: ['leave-requests'] })
      queryClient.invalidateQueries({ queryKey: ['leave-balances'] })
    },
  })
}

// Hook to update leave request
export function useUpdateLeaveRequest() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<LeaveRequestFormData> }) => {
      const response = await fetch(`/api/leave-requests/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || errorData.error || 'Failed to update leave request')
      }
      
      return response.json()
    },
    onSuccess: () => {
      // Invalidate and refetch related queries
      queryClient.invalidateQueries({ queryKey: ['leave-requests'] })
      queryClient.invalidateQueries({ queryKey: ['leave-balances'] })
    },
  })
}