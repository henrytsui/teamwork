"use client"

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useQuery } from '@tanstack/react-query'
import { LeaveType } from '@/types'

interface CalendarLegendProps {
  showStatus?: boolean
}

export function CalendarLegend({ showStatus = true }: CalendarLegendProps) {
  // Fetch leave types
  const { data: leaveTypes, isLoading } = useQuery({
    queryKey: ['leave-types'],
    queryFn: async () => {
      const response = await fetch('/api/leave-types')
      if (!response.ok) {
        throw new Error('Failed to fetch leave types')
      }
      const data = await response.json()
      return data.leaveTypes as LeaveType[]
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  })

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Legend</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded w-1/3"></div>
            <div className="h-3 bg-gray-200 rounded w-full"></div>
            <div className="h-3 bg-gray-200 rounded w-full"></div>
            <div className="h-3 bg-gray-200 rounded w-2/3"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium">Legend</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Leave Types */}
        <div>
          <h4 className="text-xs font-medium text-gray-700 mb-2">Leave Types</h4>
          <div className="grid grid-cols-1 gap-2">
            {leaveTypes?.map(leaveType => (
              <div key={leaveType.id} className="flex items-center gap-2">
                <div 
                  className="w-4 h-4 rounded" 
                  style={{ backgroundColor: leaveType.color }}
                />
                <span className="text-xs">{leaveType.name}</span>
                <Badge variant="secondary" className="text-xs">
                  {leaveType.code}
                </Badge>
              </div>
            ))}
          </div>
        </div>

        {/* Status Legend */}
        {showStatus && (
          <div>
            <h4 className="text-xs font-medium text-gray-700 mb-2">Status</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-blue-500 rounded" />
                <span className="text-xs">Approved</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-blue-300 rounded border-2 border-dashed border-blue-500" />
                <span className="text-xs">Pending Approval</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-red-200 rounded" />
                <span className="text-xs">Rejected</span>
              </div>
            </div>
          </div>
        )}

        {/* Additional Info */}
        <div className="pt-2 border-t border-gray-200">
          <div className="text-xs text-gray-500 space-y-1">
            <p>• Click on events to view details</p>
            <p>• Click on dates to create new requests</p>
            <p>• Use filters to customize the view</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}