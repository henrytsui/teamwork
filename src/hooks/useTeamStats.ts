import { useQuery } from '@tanstack/react-query'

interface TeamStats {
  totalEmployees: number
  availableEmployees: number
  onLeaveEmployees: number
  pendingRequests: number
  availabilityPercentage: number
}

interface DepartmentStats {
  name: string
  totalEmployees: number
  availableEmployees: number
  onLeaveEmployees: number
}

interface TeamStatsResponse {
  date: string
  teamStats: TeamStats
  departments: DepartmentStats[]
}

export function useTeamStats(date?: string) {
  return useQuery<TeamStatsResponse>({
    queryKey: ['team-stats', date],
    queryFn: async () => {
      const url = date ? `/api/calendar/team?date=${date}` : '/api/calendar/team'
      const response = await fetch(url)
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to fetch team stats')
      }
      return response.json()
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (replaces cacheTime)
    retry: 2, // Retry failed requests up to 2 times
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
  })
}