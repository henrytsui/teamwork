import { useQuery } from '@tanstack/react-query'

interface UseDepartmentsParams {
  enabled?: boolean
}

export function useDepartments(params?: UseDepartmentsParams) {
  const { enabled = true } = params || {}
  
  return useQuery<string[]>({
    queryKey: ['departments'],
    queryFn: async () => {
      const response = await fetch('/api/users')
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to fetch departments')
      }
      const data = await response.json()
      return data.departments
    },
    staleTime: 1000 * 60 * 60, // 1 hour
    gcTime: 2 * 1000 * 60 * 60, // 2 hours (replaces cacheTime)
    retry: 2, // Retry failed requests up to 2 times
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
    enabled
  })
}