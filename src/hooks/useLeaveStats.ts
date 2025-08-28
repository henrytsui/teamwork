import { useQuery } from '@tanstack/react-query'
import { startOfYear, endOfYear } from 'date-fns'

interface LeaveStats {
  totalTaken: number
  totalPending: number
  byType: {
    [key: string]: {
      name: string
      code: string
      taken: number
      pending: number
      color: string
    }
  }
}

export function useLeaveStats(year?: number) {
  const targetYear = year || new Date().getFullYear()
  
  return useQuery<LeaveStats>({
    queryKey: ['leave-stats', targetYear],
    queryFn: async () => {
      const response = await fetch(`/api/leave-requests?year=${targetYear}`)
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to fetch leave stats')
      }
      
      const data = await response.json()
      const requests = data.requests || data
      
      // Calculate stats
      const stats: LeaveStats = {
        totalTaken: 0,
        totalPending: 0,
        byType: {}
      }
      
      requests.forEach((request: any) => {
        const typeId = request.leaveTypeId
        const type = request.leaveType
        
        // Initialize type if not exists
        if (!stats.byType[typeId]) {
          stats.byType[typeId] = {
            name: type.name,
            code: type.code,
            taken: 0,
            pending: 0,
            color: type.color
          }
        }
        
        // Update counts based on status
        if (request.status === 'APPROVED') {
          stats.byType[typeId].taken += request.totalDays
          stats.totalTaken += request.totalDays
        } else if (request.status === 'PENDING') {
          stats.byType[typeId].pending += request.totalDays
          stats.totalPending += request.totalDays
        }
      })
      
      return stats
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (replaces cacheTime)
    retry: 2, // Retry failed requests up to 2 times
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
  })
}