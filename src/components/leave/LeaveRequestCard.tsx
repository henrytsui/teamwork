"use client"

import { useState } from "react"
import { format } from "date-fns"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  Calendar, 
  Clock, 
  AlertCircle, 
  CheckCircle, 
  XCircle, 
  MoreHorizontal,
  Edit,
  X
} from "lucide-react"
import { LeaveRequestWithRelations } from "@/types"

interface LeaveRequestCardProps {
  request: LeaveRequestWithRelations
  onCancel?: (id: string) => void
  onEdit?: (request: LeaveRequestWithRelations) => void
}

export function LeaveRequestCard({ request, onCancel, onEdit }: LeaveRequestCardProps) {
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false)
  const [isCancelling, setIsCancelling] = useState(false)

  const handleCancel = async () => {
    setIsCancelling(true)
    try {
      await onCancel?.(request.id)
      setIsCancelDialogOpen(false)
    } finally {
      setIsCancelling(false)
    }
  }

  const getStatusBadge = () => {
    switch (request.status) {
      case "PENDING":
        return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300">Pending</Badge>
      case "APPROVED":
        return <Badge variant="outline" className="bg-green-100 text-green-800 border-green-300">Approved</Badge>
      case "REJECTED":
        return <Badge variant="outline" className="bg-red-100 text-red-800 border-red-300">Rejected</Badge>
      case "CANCELLED":
        return <Badge variant="outline" className="bg-gray-100 text-gray-800 border-gray-300">Cancelled</Badge>
      default:
        return <Badge variant="outline">{request.status}</Badge>
    }
  }

  const canCancel = request.status === "PENDING" || request.status === "APPROVED"
  const canEdit = request.status === "PENDING"

  return (
    <>
      <Card className="w-full">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-2">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: request.leaveType.color }}
              />
              <CardTitle className="text-lg flex items-center gap-2">
                {request.leaveType.name}
                <Badge variant="secondary">{request.leaveType.code}</Badge>
              </CardTitle>
            </div>
            {getStatusBadge()}
          </div>
          <CardDescription>
            {format(new Date(request.startDate), "MMMM d, yyyy")} - {format(new Date(request.endDate), "MMMM d, yyyy")}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="pb-3">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span>
                {format(new Date(request.startDate), "EEE, MMM d")} - {format(new Date(request.endDate), "EEE, MMM d")}
              </span>
            </div>
            
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span>{request.totalDays} working day{request.totalDays !== 1 ? 's' : ''}</span>
            </div>
            
            {request.reason && (
              <div className="text-sm">
                <p className="text-muted-foreground">Reason:</p>
                <p className="mt-1">{request.reason}</p>
              </div>
            )}
            
            {request.status === "REJECTED" && request.reviewComments && (
              <Alert variant="destructive" className="mt-2">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <p className="font-medium">Rejection Reason</p>
                  <p>{request.reviewComments}</p>
                </AlertDescription>
              </Alert>
            )}
            
            {request.status === "APPROVED" && request.reviewer && (
              <div className="text-sm text-muted-foreground">
                <p>Approved by {request.reviewer.firstName} {request.reviewer.lastName}</p>
                {request.reviewedAt && (
                  <p className="text-xs">on {format(new Date(request.reviewedAt), "MMMM d, yyyy 'at' h:mm a")}</p>
                )}
              </div>
            )}
          </div>
        </CardContent>
        
        {(canCancel || canEdit) && (
          <CardFooter className="flex justify-end gap-2">
            {canEdit && onEdit && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => onEdit(request)}
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </Button>
            )}
            
            {canCancel && onCancel && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setIsCancelDialogOpen(true)}
              >
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            )}
          </CardFooter>
        )}
      </Card>
      
      {/* Cancel Confirmation Dialog */}
      <Dialog open={isCancelDialogOpen} onOpenChange={setIsCancelDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Leave Request</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel this {request.leaveType.name} request? 
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: request.leaveType.color }}
              />
              <span className="font-medium">{request.leaveType.name}</span>
              <Badge variant="secondary">{request.leaveType.code}</Badge>
            </div>
            
            <div className="mt-3 text-sm">
              <p className="font-medium">Request Period:</p>
              <p>{format(new Date(request.startDate), "MMMM d, yyyy")} - {format(new Date(request.endDate), "MMMM d, yyyy")}</p>
            </div>
          </div>
          
          <DialogFooter className="gap-2 sm:gap-0">
            <Button 
              variant="outline" 
              onClick={() => setIsCancelDialogOpen(false)}
              disabled={isCancelling}
            >
              Keep Request
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleCancel}
              disabled={isCancelling}
            >
              {isCancelling ? "Cancelling..." : "Cancel Request"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}