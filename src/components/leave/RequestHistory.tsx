"use client"

import { useState } from "react"
import { format } from "date-fns"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  Calendar, 
  Clock, 
  Filter,
  AlertCircle,
  CheckCircle,
  XCircle
} from "lucide-react"
import { LeaveRequestWithRelations, RequestStatus } from "@/types"
import { LeaveRequestCard } from "./LeaveRequestCard"

interface RequestHistoryProps {
  requests: LeaveRequestWithRelations[]
  isLoading?: boolean
  isError?: boolean
  error?: string
  onRefresh?: () => void
  onCancel?: (id: string) => void
  onEdit?: (request: LeaveRequestWithRelations) => void
}

export function RequestHistory({ 
  requests = [], 
  isLoading = false, 
  isError = false, 
  error,
  onRefresh,
  onCancel,
  onEdit
}: RequestHistoryProps) {
  const [statusFilter, setStatusFilter] = useState<RequestStatus | "ALL">("ALL")
  const [yearFilter, setYearFilter] = useState<number>(new Date().getFullYear())

  // Get unique years from requests
  const availableYears = Array.from(
    new Set(requests.map(req => new Date(req.startDate).getFullYear()))
  ).sort((a, b) => b - a)

  // Add current year if not present
  if (!availableYears.includes(new Date().getFullYear())) {
    availableYears.unshift(new Date().getFullYear())
  }

  // Filter requests based on selected filters
  const filteredRequests = requests.filter(request => {
    const matchesStatus = statusFilter === "ALL" || request.status === statusFilter
    const matchesYear = new Date(request.startDate).getFullYear() === yearFilter
    return matchesStatus && matchesYear
  })

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Leave Request History
              </CardTitle>
              <CardDescription>
                View and manage your previous leave requests
              </CardDescription>
            </div>
            <Skeleton className="h-10 w-32" />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-40 w-full" />
          ))}
        </CardContent>
      </Card>
    )
  }

  if (isError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Leave Request History
          </CardTitle>
          <CardDescription>
            View and manage your previous leave requests
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {error || "Failed to load leave request history. Please try again later."}
            </AlertDescription>
          </Alert>
          {onRefresh && (
            <div className="mt-4">
              <Button onClick={onRefresh}>Retry</Button>
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Leave Request History
            </CardTitle>
            <CardDescription>
              View and manage your previous leave requests
            </CardDescription>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <Select 
                value={statusFilter} 
                onValueChange={(value) => setStatusFilter(value as RequestStatus | "ALL")}
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Statuses</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="APPROVED">Approved</SelectItem>
                  <SelectItem value="REJECTED">Rejected</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Select 
              value={yearFilter.toString()} 
              onValueChange={(value) => setYearFilter(parseInt(value))}
            >
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {availableYears.map(year => (
                  <SelectItem key={year} value={year.toString()}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        {filteredRequests.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Calendar className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-1">No leave requests found</h3>
            <p className="text-muted-foreground mb-4">
              {statusFilter === "ALL" 
                ? `You haven't submitted any leave requests for ${yearFilter}.` 
                : `You don't have any ${statusFilter.toLowerCase()} leave requests for ${yearFilter}.`}
            </p>
            {onRefresh && (
              <Button variant="outline" onClick={onRefresh}>
                Refresh
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredRequests.map((request) => (
              <LeaveRequestCard 
                key={request.id} 
                request={request}
                onCancel={onCancel}
                onEdit={onEdit}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}