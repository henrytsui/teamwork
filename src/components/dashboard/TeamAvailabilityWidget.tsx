"use client"

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Users, Calendar } from "lucide-react"
import { useTeamStats } from "@/hooks/useTeamStats"

export function TeamAvailabilityWidget() {
  const { data, isLoading, error } = useTeamStats()

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Team Availability</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="h-4 w-1/3 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-6 w-full bg-gray-200 rounded animate-pulse"></div>
            </div>
            <div className="space-y-2">
              <div className="h-4 w-1/4 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-2 w-full bg-gray-200 rounded animate-pulse"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Team Availability</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-red-500 text-sm">Failed to load team availability</p>
        </CardContent>
      </Card>
    )
  }

  const teamStats = (data as any)?.teamStats
  const departments = (data as any)?.departments || []

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Team Availability</CardTitle>
        <Users className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="space-y-4">
        {teamStats && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Available today</span>
              <span className="font-medium">{(teamStats as any).availabilityPercentage}%</span>
            </div>
            <Progress value={(teamStats as any).availabilityPercentage} className="h-2" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{(teamStats as any).availableEmployees} of {(teamStats as any).totalEmployees} employees</span>
              <span>{(teamStats as any).onLeaveEmployees} on leave</span>
            </div>
          </div>
        )}

        <div className="space-y-3">
          <h4 className="text-sm font-medium">By Department</h4>
          {departments.map((dept: any) => {
            const availabilityPercentage = dept.totalEmployees > 0 
              ? Math.round((dept.availableEmployees / dept.totalEmployees) * 100) 
              : 0
              
            return (
              <div key={dept.name} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium">{dept.name}</span>
                  <span>{availabilityPercentage}%</span>
                </div>
                <Progress value={availabilityPercentage} className="h-1.5" />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{dept.availableEmployees} available</span>
                  <span>{dept.onLeaveEmployees} on leave</span>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}