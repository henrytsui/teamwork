"use client"

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { usePendingApprovals } from "@/hooks/usePendingApprovals"
import { FileText, Clock } from "lucide-react"
import Link from "next/link"

export function PendingRequestsWidget() {
  const { data, isLoading, error } = usePendingApprovals({ limit: 5 })

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Pending Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center space-x-3">
                <div className="h-4 w-4 bg-gray-200 rounded-full animate-pulse"></div>
                <div className="h-4 flex-1 bg-gray-200 rounded animate-pulse"></div>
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
          <CardTitle>Pending Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-red-500 text-sm">Failed to load pending requests</p>
        </CardContent>
      </Card>
    )
  }

  const pendingCount = (data as any)?.total || 0
  const requests = (data as any)?.requests || []

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
        <Clock className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {pendingCount === 0 ? (
          <div className="text-center py-4">
            <p className="text-muted-foreground text-sm">No pending requests</p>
          </div>
        ) : (
          <div className="space-y-3">
            {requests.map((request: any) => (
              <div key={request.id} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{request.user.firstName} {request.user.lastName}</p>
                  <p className="text-xs text-muted-foreground">
                    {request.leaveType.name} • {new Date(request.startDate).toLocaleDateString()}
                  </p>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/approvals">Review</Link>
                </Button>
              </div>
            ))}
            {pendingCount > requests.length && (
              <p className="text-xs text-muted-foreground">
                +{pendingCount - requests.length} more requests
              </p>
            )}
            <Button className="w-full mt-2" variant="outline" asChild>
              <Link href="/approvals">
                View all {pendingCount} requests
              </Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}