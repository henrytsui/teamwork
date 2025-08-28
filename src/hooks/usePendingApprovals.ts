import { useQuery } from '@tanstack/react-query'
import { LeaveRequestWithRelations } from '@/types'

interface UsePendingApprovalsParams {
  limit?: number
  offset?: number
}

export function usePendingApprovals(params?: UsePendingApprovalsParams) {
  const { limit = 5, offset = 0 } = params || {}
  
  return useQuery({
    queryKey: ['pending-approvals', limit, offset],
    queryFn: async () => {
      const response = await fetch(`/api/approvals?status=PENDING&limit=${limit}&offset=${offset}`)
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to fetch pending approvals')
      }
      const data = await response.json()
      return data
    },
    staleTime: 30 * 1000, // 30 seconds
    gcTime: 60 * 1000, // 1 minute (replaces cacheTime)
    retry: 2, // Retry failed requests up to 2 times
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
  })
}