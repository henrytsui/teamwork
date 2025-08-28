"use client"

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui"
import { Progress } from "@/components/ui"
import { Badge } from "@/components/ui"
import { LeaveBalance, LeaveType } from "@prisma/client"

interface LeaveBalanceWithType {
  id: string
  userId: string
  leaveTypeId: string
  year: number
  allocated: number
  used: number
  pending: number
  remaining: number
  carriedForward: number
  updatedAt: Date
  leaveType: LeaveType
}

interface LeaveBalanceCardProps {
  balances: LeaveBalanceWithType[]
}

export function LeaveBalanceCard({ balances }: LeaveBalanceCardProps) {
  // Filter out balances with zero allocation
  const activeBalances = balances.filter(balance => balance.allocated > 0)

  if (activeBalances.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Leave Balances</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-4">
            No leave balances available
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Leave Balances</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {activeBalances.map((balance) => {
          const percentage = balance.allocated > 0 
            ? Math.round(((balance.used + balance.pending) / balance.allocated) * 100) 
            : 0
          
          const remainingDays = balance.remaining
          const totalDays = balance.allocated

          return (
            <div key={balance.id} className="space-y-2">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Badge 
                    className="w-3 h-3 rounded-full p-0" 
                    style={{ backgroundColor: balance.leaveType.color }}
                  />
                  <span className="font-medium">
                    {balance.leaveType.name} ({balance.leaveType.code})
                  </span>
                </div>
                <span className="text-sm font-medium">
                  {remainingDays} of {totalDays} days
                </span>
              </div>
              
              <Progress 
                value={percentage} 
                className="h-2"
                style={{ 
                  backgroundColor: 'hsl(var(--muted))',
                }}
              />
              
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>
                  {balance.used} used
                  {balance.pending > 0 && (
                    <span className="ml-1">({balance.pending} pending)</span>
                  )}
                </span>
                <span>{balance.carriedForward > 0 ? `${balance.carriedForward} carried` : ''}</span>
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}