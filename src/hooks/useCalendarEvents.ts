import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { CalendarEvent } from '@/types'

interface UseCalendarEventsParams {
  startDate?: Date
  endDate?: Date
  departments?: string[]
  leaveTypes?: string[]
  status?: string
}

interface CalendarEventMutationVariables {
  type: 'create' | 'update' | 'delete'
  event?: CalendarEvent
  eventId?: string
}

export function useCalendarEvents(params?: UseCalendarEventsParams) {
  const {
    startDate,
    endDate,
    departments = [],
    leaveTypes = [],
    status = 'APPROVED'
  } = params || {}

  const queryString = new URLSearchParams({
    ...(startDate && { start: startDate.toISOString() }),
    ...(endDate && { end: endDate.toISOString() }),
    ...(departments.length > 0 && { departments: departments.join(',') }),
    ...(leaveTypes.length > 0 && { leaveTypes: leaveTypes.join(',') }),
    status
  }).toString()

  const url = `/api/calendar/events${queryString ? `?${queryString}` : ''}`

  return useQuery<CalendarEvent[]>({
    queryKey: ['calendar-events', startDate, endDate, departments, leaveTypes, status],
    queryFn: async () => {
      const response = await fetch(url)
      if (!response.ok) {
        throw new Error('Failed to fetch calendar events')
      }
      const data = await response.json()
      return data.events as CalendarEvent[]
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (replaces cacheTime)
    retry: 2, // Retry failed requests up to 2 times
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
  })
}

/**
 * Hook for optimistic updates to calendar events
 */
export function useCalendarEventMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ type, event, eventId }: CalendarEventMutationVariables) => {
      // In a real implementation, this would call actual API endpoints
      // For now, we're just returning a promise to simulate API call
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({ type, event, eventId })
        }, 500)
      })
    },
    
    // Optimistic update
    onMutate: async (variables) => {
      // Cancel any outgoing refetches to avoid overwriting our optimistic update
      await queryClient.cancelQueries({ queryKey: ['calendar-events'] })
      
      // Snapshot the previous value
      const previousEvents = queryClient.getQueryData<CalendarEvent[]>(['calendar-events'])
      
      // Optimistically update to the new value
      if (variables.type === 'create' && variables.event) {
        queryClient.setQueryData<CalendarEvent[]>(['calendar-events'], (old = []) => [
          ...old,
          variables.event as CalendarEvent
        ])
      } else if (variables.type === 'delete' && variables.eventId) {
        queryClient.setQueryData<CalendarEvent[]>(['calendar-events'], (old = []) =>
          old.filter(event => event.id !== variables.eventId)
        )
      }
      
      // Return a context object with the snapshotted value
      return { previousEvents }
    },
    
    // If the mutation fails, use the context returned from onMutate to roll back
    onError: (err, variables, context) => {
      if (context?.previousEvents) {
        queryClient.setQueryData(['calendar-events'], context.previousEvents)
      }
    },
    
    // Always refetch after error or success
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar-events'] })
    },
  })
}