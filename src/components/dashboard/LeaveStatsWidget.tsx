"use client"

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { BarChart3, Calendar } from "lucide-react"
import { useLeaveStats } from "@/hooks/useLeaveStats"
import { useLeaveBalances } from "@/hooks/useLeaveRequests"

export function LeaveStatsWidget() {
  const { data: stats, isLoading: statsLoading, error: statsError } = useLeaveStats()
  const { data: balances, isLoading: balancesLoading, error: balancesError } = useLeaveBalances()

  const isLoading = statsLoading || balancesLoading
  const error = statsError || balancesError

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Leave Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-2">
                <div className="h-4 w-1/3 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-2 w-full bg-gray-200 rounded animate-pulse"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Leave Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-red-500 text-sm">Failed to load leave statistics</p>
        </CardContent>
      </Card>
    )
  }

  const leaveStats = stats
  const leaveBalances = balances || []

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Leave Statistics</CardTitle>
        <BarChart3 className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="space-y-4">
        {leaveStats && (
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold">{(leaveStats as any).totalTaken || 0}</div>
              <p className="text-xs text-muted-foreground">Days taken</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{(leaveStats as any).totalPending || 0}</div>
              <p className="text-xs text-muted-foreground">Days pending</p>
            </div>
          </div>
        )}

        <div className="space-y-3">
          <h4 className="text-sm font-medium">By Leave Type</h4>
          {leaveBalances.map((balance: any) => {
            const stat = (leaveStats as any)?.byType?.[balance.leaveTypeId]
            const taken = stat?.taken || 0
            const pending = stat?.pending || 0
            const totalUsed = taken + pending
            const percentage = balance.allocated > 0 
              ? Math.round((totalUsed / balance.allocated) * 100) 
              : 0

            return (
              <div key={balance.id} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium">{balance.leaveType.name}</span>
                  <span>{totalUsed} of {balance.allocated}</span>
                </div>
                <Progress 
                  value={percentage} 
                  className="h-2"
                  style={{ 
                    backgroundColor: 'hsl(var(--muted))',
                  }}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{taken} taken</span>
                  <span>{pending} pending</span>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  )
}