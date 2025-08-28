import { useQuery } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'

interface DashboardData {
  pendingRequestsCount: number
  teamAvailability: number
  leavesThisMonth: number
  currentYear: number
}

export function useDashboardData() {
  const { data: session } = useSession()
  
  return useQuery<DashboardData>({
    queryKey: ['dashboard-data'],
    queryFn: async () => {
      // In a real implementation, we would fetch this data from our API
      // For now, we'll return mock data
      return {
        pendingRequestsCount: 2,
        teamAvailability: 85,
        leavesThisMonth: 5,
        currentYear: new Date().getFullYear()
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (replaces cacheTime)
    retry: 2, // Retry failed requests up to 2 times
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
    // Only fetch if user is authenticated
    enabled: !!session?.user
  })
}