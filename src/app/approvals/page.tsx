"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle, XCircle } from "lucide-react";
import { format } from "date-fns";
import { ApprovalActions } from "@/components/leave/ApprovalActions";
import { RequestDetailsModal } from "@/components/leave/RequestDetailsModal";

interface LeaveRequest {
  id: string;
  userId: string;
  leaveTypeId: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";
  appliedAt: string;
  reviewedAt: string | null;
  reviewedBy: string | null;
  reviewComments: string | null;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    employeeId: string;
    department: string;
    position: string;
  };
  leaveType: {
    id: string;
    name: string;
    code: string;
    color: string;
  };
}

export default function ApprovalsPage() {
  const { data: session, status } = useSession();
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchPendingRequests = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/approvals?status=PENDING");
        const data = await res.json();
        
        if (!res.ok) {
          throw new Error(data.error || "Failed to fetch approval requests");
        }
        
        setRequests(data.requests);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An unknown error occurred");
      } finally {
        setLoading(false);
      }
    };

    if (session?.user) {
      fetchPendingRequests();
    }
  }, [session]);

  const handleApprove = async (id: string, comment?: string) => {
    try {
      const res = await fetch(`/api/approvals/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action: "APPROVE", comment }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to approve request");
      }

      // Update the local state
      setRequests(requests.filter(req => req.id !== id));
      
      // Close modal if it was open for this request
      if (selectedRequest?.id === id) {
        setIsModalOpen(false);
        setSelectedRequest(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred");
    }
  };

  const handleReject = async (id: string, comment: string) => {
    try {
      const res = await fetch(`/api/approvals/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action: "REJECT", comment }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to reject request");
      }

      // Update the local state
      setRequests(requests.filter(req => req.id !== id));
      
      // Close modal if it was open for this request
      if (selectedRequest?.id === id) {
        setIsModalOpen(false);
        setSelectedRequest(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred");
    }
  };

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Access Denied</CardTitle>
          </CardHeader>
          <CardContent>
            <p>You must be logged in to view this page.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (session.user.role !== "SUPERVISOR" && session.user.role !== "ADMIN") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Access Denied</CardTitle>
          </CardHeader>
          <CardContent>
            <p>You do not have permission to access this page.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Leave Approvals</h1>
          <p className="text-muted-foreground">
            Review and approve pending leave requests from your team
          </p>
        </div>
        <Badge variant="outline" className="text-lg py-2 px-4">
          {requests.length} Pending Requests
        </Badge>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-destructive/10 text-destructive rounded-lg">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 mr-2" />
            <span>{error}</span>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : requests.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <CheckCircle className="h-16 w-16 mx-auto text-green-500 mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Pending Requests</h3>
            <p className="text-muted-foreground">
              There are no pending leave requests to approve at this time.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {requests.map((request) => (
            <Card key={request.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">
                      {request.user.firstName} {request.user.lastName}
                    </CardTitle>
                    <CardDescription>{request.user.position}</CardDescription>
                  </div>
                  <Badge 
                    className="text-xs" 
                    style={{ backgroundColor: request.leaveType.color }}
                  >
                    {request.leaveType.code}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Dates:</span>
                    <span>
                      {format(new Date(request.startDate), "MMM d")} - {format(new Date(request.endDate), "MMM d, yyyy")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Duration:</span>
                    <span>{request.totalDays} days</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Department:</span>
                    <span>{request.user.department}</span>
                  </div>
                  {request.reason && (
                    <div>
                      <span className="text-muted-foreground">Reason:</span>
                      <p className="mt-1 text-sm">{request.reason}</p>
                    </div>
                  )}
                  <div className="flex justify-between pt-2">
                    <span className="text-muted-foreground">Submitted:</span>
                    <span>{format(new Date(request.appliedAt), "MMM d, yyyy")}</span>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button 
                    className="flex-1" 
                    onClick={() => {
                      setSelectedRequest(request);
                      setIsModalOpen(true);
                    }}
                  >
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {selectedRequest && (
        <RequestDetailsModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedRequest(null);
          }}
          request={selectedRequest}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      )}
    </div>
  );
}