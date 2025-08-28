"use client"

import { useState } from 'react'
import { Calendar, momentLocalizer, View, Views } from 'react-big-calendar'
import moment from 'moment'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import { CalendarEvent } from '@/types'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCalendarEvents } from '@/hooks/useCalendarEvents'
import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, startOfDay, endOfDay } from 'date-fns'

const localizer = momentLocalizer(moment)

interface TeamCalendarProps {
  events?: CalendarEvent[]
  onEventClick?: (event: CalendarEvent) => void
  onDateClick?: (date: Date) => void
  filters?: {
    departments?: string[]
    leaveTypes?: string[]
    status?: string
  }
}

export function TeamCalendar({ events, onEventClick, onDateClick, filters = {} }: TeamCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [currentView, setCurrentView] = useState<View>(Views.MONTH)

  // Calculate date range based on current view
  const getDateRange = () => {
    switch (currentView) {
      case Views.MONTH:
        return {
          start: startOfMonth(currentDate),
          end: endOfMonth(currentDate)
        }
      case Views.WEEK:
        return {
          start: startOfWeek(currentDate),
          end: endOfWeek(currentDate)
        }
      case Views.DAY:
        return {
          start: startOfDay(currentDate),
          end: endOfDay(currentDate)
        }
      default:
        return {
          start: startOfMonth(currentDate),
          end: endOfMonth(currentDate)
        }
    }
  }

  const { start, end } = getDateRange()

  // Fetch calendar events
  const { data: fetchedEvents, isLoading, error } = useCalendarEvents({
    startDate: start,
    endDate: end,
    departments: filters.departments,
    leaveTypes: filters.leaveTypes,
    status: filters.status
  })

  const calendarEvents = events || (fetchedEvents as CalendarEvent[]) || []

  const eventStyleGetter = (event: CalendarEvent) => {
    const backgroundColor = event.resource.leaveType.color
    const isPending = event.resource.status === 'PENDING'
    
    return {
      style: {
        backgroundColor: isPending ? `${backgroundColor}80` : backgroundColor, // Add opacity for pending
        borderRadius: '4px',
        opacity: isPending ? 0.7 : 0.9,
        color: 'white',
        border: isPending ? `2px dashed ${backgroundColor}` : '0px',
        display: 'block',
        fontSize: '12px',
        padding: '2px 4px'
      }
    }
  }

  const handleSelectEvent = (event: CalendarEvent) => {
    onEventClick?.(event)
  }

  const handleSelectSlot = ({ start }: { start: Date }) => {
    onDateClick?.(start)
  }

  const handleNavigate = (date: Date) => {
    setCurrentDate(date)
  }

  const handleViewChange = (view: View) => {
    setCurrentView(view)
  }

  const CustomToolbar = ({ onNavigate, onView, view, date }: any) => {
    return (
      <div className="flex items-center justify-between mb-4 p-4 bg-gray-50 rounded-t-lg">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigate('PREV')}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigate('TODAY')}
          >
            Today
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigate('NEXT')}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        
        <h2 className="text-lg font-semibold">
          {moment(date).format('MMMM YYYY')}
        </h2>
        
        <div className="flex gap-2">
          <Button
            variant={view === 'month' ? 'default' : 'outline'}
            size="sm"
            onClick={() => onView('month')}
          >
            Month
          </Button>
          <Button
            variant={view === 'week' ? 'default' : 'outline'}
            size="sm"
            onClick={() => onView('week')}
          >
            Week
          </Button>
          <Button
            variant={view === 'day' ? 'default' : 'outline'}
            size="sm"
            onClick={() => onView('day')}
          >
            Day
          </Button>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <Card className="w-full">
        <CardContent className="p-0">
          <div className="h-[600px] flex items-center justify-center">
            <p>Loading calendar events...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="w-full">
        <CardContent className="p-0">
          <div className="h-[600px] flex items-center justify-center">
            <p className="text-red-500">Error loading calendar events: {error.message}</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full">
      <CardContent className="p-0">
        <div className="h-[600px]">
          <Calendar
            localizer={localizer}
            events={calendarEvents}
            startAccessor="start"
            endAccessor="end"
            date={currentDate}
            view={currentView}
            onNavigate={handleNavigate}
            onView={handleViewChange}
            onSelectEvent={handleSelectEvent}
            onSelectSlot={handleSelectSlot}
            selectable
            eventPropGetter={eventStyleGetter}
            components={{
              toolbar: CustomToolbar,
            }}
            popup
            popupOffset={30}
            style={{ height: '100%' }}
            formats={{
              monthHeaderFormat: (date) => moment(date).format('MMMM YYYY'),
              dayHeaderFormat: (date) => moment(date).format('dddd, MMM DD'),
              timeGutterFormat: (date) => moment(date).format('h A'),
            }}
          />
        </div>
      </CardContent>
    </Card>
  )
}