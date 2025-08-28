"use client"

import { useState } from 'react'
import { AppLayout } from '@/components/layout/AppLayout'
import { TeamCalendar } from '@/components/calendar/TeamCalendar'
import { CalendarFilters } from '@/components/calendar/CalendarFilters'
import { CalendarLegend } from '@/components/calendar/CalendarLegend'
import { CalendarEvent, CalendarFilters as CalendarFiltersType } from '@/types'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function CalendarPage() {
  const router = useRouter()
  const [filters, setFilters] = useState<CalendarFiltersType>({
    departments: [],
    leaveTypes: [],
    startDate: undefined,
    endDate: undefined
  })

  const handleEventClick = (event: CalendarEvent) => {
    console.log('Event clicked:', event)
    // TODO: Implement event click handler
  }

  const handleDateClick = (date: Date) => {
    console.log('Date clicked:', date)
    // TODO: Implement date click handler (e.g., open leave request form)
  }

  const handleFiltersChange = (newFilters: CalendarFiltersType) => {
    setFilters(newFilters)
  }

  const handleRequestLeave = () => {
    router.push('/leave-request')
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Team Calendar</h1>
            <p className="text-gray-600">View and manage team leave schedules</p>
          </div>
          <Button onClick={handleRequestLeave} className="gap-2">
            <Plus className="h-4 w-4" />
            Request Leave
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3 space-y-6">
            <Card>
              <CardContent className="p-4">
                <TeamCalendar 
                  onEventClick={handleEventClick}
                  onDateClick={handleDateClick}
                  filters={filters}
                />
              </CardContent>
            </Card>
          </div>
          
          <div className="space-y-6">
            <CalendarFilters 
              filters={filters}
              onFiltersChange={handleFiltersChange}
            />
            <CalendarLegend />
          </div>
        </div>
      </div>
    </AppLayout>
  )
}