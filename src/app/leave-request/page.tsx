"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
// Toast notifications will be implemented later

import { LeaveRequestForm } from '@/components/leave/LeaveRequestForm'
import { RequestHistory } from '@/components/leave/RequestHistory'
import { LeaveRequestFormData, LeaveRequestWithRelations } from '@/types'
import { 
  useLeaveTypes, 
  useLeaveBalances, 
  useCreateLeaveRequest,
  useUpdateLeaveRequest,
  useLeaveRequests,
  useCancelLeaveRequest
} from '@/hooks/useLeaveRequests'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'
import { CalendarPlus, AlertCircle, History } from 'lucide-react'

export default function LeaveRequestPage() {
  const router = useRouter()
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [editRequest, setEditRequest] = useState<LeaveRequestWithRelations | null>(null)

  // Fetch data for the form
  const { data: leaveTypes, isLoading: loadingTypes, error: typesError } = useLeaveTypes()
  const { data: leaveBalances, isLoading: loadingBalances, error: balancesError } = useLeaveBalances()
  
  // Fetch user's leave requests for history
  const { 
    data: leaveRequestsData, 
    isLoading: loadingRequests, 
    error: requestsError,
    refetch: refetchRequests
  } = useLeaveRequests()
  
  // Mutation for creating leave request
  const createLeaveRequest = useCreateLeaveRequest()
  
  // Mutation for updating leave request
  const updateLeaveRequest = useUpdateLeaveRequest()
  
  // Mutation for cancelling leave request
  const cancelLeaveRequest = useCancelLeaveRequest()

  // Handle form submission
  const handleSubmit = async (formData: LeaveRequestFormData) => {
    setSubmitError(null)
    
    try {
      if (editRequest) {
        // Update existing request
        await updateLeaveRequest.mutateAsync({
          id: editRequest.id,
          data: formData
        })
      } else {
        // Create new request
        await createLeaveRequest.mutateAsync(formData)
      }
      
      // Show success message
      setSubmitError(null)
      // TODO: Add toast notification
      
      // Refresh requests to show the new one
      refetchRequests()
      
      // Reset edit mode
      setEditRequest(null)
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred'
      setSubmitError(errorMessage)
    }
  }

  // Handle request cancellation
  const handleCancelRequest = async (id: string) => {
    try {
      await cancelLeaveRequest.mutateAsync(id)
    } catch (error) {
      console.error('Error cancelling leave request:', error)
      // TODO: Show error notification
    }
  }

  // Handle request editing
  const handleEditRequest = (request: LeaveRequestWithRelations) => {
    setEditRequest(request)
    // Scroll to form
    document.getElementById('leave-request-form')?.scrollIntoView({ behavior: 'smooth' })
  }

  // Reset edit mode when form is submitted
  useEffect(() => {
    if (!createLeaveRequest.isPending && createLeaveRequest.isSuccess) {
      setEditRequest(null)
    }
  }, [createLeaveRequest.isPending, createLeaveRequest.isSuccess])

  // Loading state
  if (loadingTypes || loadingBalances) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-80" />
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <Skeleton className="h-10 w-full" />
              <div className="grid grid-cols-2 gap-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-10 w-32" />
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Error state
  if (typesError || balancesError) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Submit Leave Request</h1>
          <p className="text-muted-foreground">
            Request time off with automatic balance validation and approval workflow.
          </p>
        </div>

        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <div>
            <h4>Error Loading Data</h4>
            <p className="text-sm">
              {typesError?.message || balancesError?.message || 'Failed to load required data. Please try refreshing the page.'}
            </p>
          </div>
        </Alert>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <CalendarPlus className="w-8 h-8" />
          Submit Leave Request
        </h1>
        <p className="text-muted-foreground mt-2">
          Request time off with automatic balance validation and approval workflow.
        </p>
      </div>

      {/* Current Balance Overview */}
      {leaveBalances && leaveBalances.length > 0 && (
        <div className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Your Leave Balance Overview</CardTitle>
              <CardDescription>
                Current available balances for {new Date().getFullYear()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {leaveBalances.map((balance: any) => (
                  <div 
                    key={balance.id}
                    className="flex items-center justify-between p-3 bg-muted rounded-lg"
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: balance.leaveType.color }}
                      />
                      <span className="font-medium">{balance.leaveType.code}</span>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">{balance.remaining}</div>
                      <div className="text-xs text-muted-foreground">days left</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Submit Error Alert */}
      {submitError && (
        <div className="mb-8">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <div>
              <h4>Submission Failed</h4>
              <p className="text-sm">{submitError}</p>
            </div>
          </Alert>
        </div>
      )}

      {/* Leave Request Form */}
      <div id="leave-request-form">
        <LeaveRequestForm
          onSubmit={handleSubmit}
          leaveTypes={leaveTypes || []}
          leaveBalances={leaveBalances || []}
          initialData={editRequest ? {
            leaveTypeId: editRequest.leaveTypeId,
            startDate: editRequest.startDate.toISOString().split('T')[0],
            endDate: editRequest.endDate.toISOString().split('T')[0],
            reason: editRequest.reason || undefined
          } : undefined}
          mode={editRequest ? 'edit' : 'create'}
        />
      </div>

      {/* Request History Section */}
      <div className="mt-12">
        <div className="flex items-center gap-2 mb-6">
          <History className="w-5 h-5" />
          <h2 className="text-2xl font-bold">Your Leave Request History</h2>
        </div>
        
        <RequestHistory
          requests={leaveRequestsData?.requests || []}
          isLoading={loadingRequests}
          isError={!!requestsError}
          error={requestsError?.message}
          onRefresh={refetchRequests}
          onCancel={handleCancelRequest}
          onEdit={handleEditRequest}
        />
      </div>

      {/* Help Text */}
      <div className="mt-8 text-center text-sm text-muted-foreground">
        <p>
          Need help? Contact your supervisor or HR department for assistance with leave requests.
        </p>
      </div>
    </div>
  )
}