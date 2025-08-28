import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { z } from 'zod'

// Request validation schema for approval actions
const approvalActionSchema = z.object({
  action: z.enum(['APPROVE', 'REJECT']),
  comment: z.string().optional()
})

/**
 * GET /api/approvals
 * 
 * Fetch pending leave requests for approval by the current user
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Only supervisors and admins can approve requests
    if (session.user.role !== 'SUPERVISOR' && session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      )
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') || 'PENDING'
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 50
    const offset = searchParams.get('offset') ? parseInt(searchParams.get('offset')!) : 0

    // Build where clause for requests that need approval
    const where: any = {
      status,
      user: {
        supervisorId: session.user.id
      }
    }

    const [requests, total] = await Promise.all([
      prisma.leaveRequest.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              employeeId: true,
              department: true,
              position: true
            }
          },
          leaveType: {
            select: {
              id: true,
              name: true,
              code: true,
              color: true
            }
          }
        },
        orderBy: {
          appliedAt: 'desc'
        },
        skip: offset,
        take: limit
      }),
      prisma.leaveRequest.count({ where })
    ])

    return NextResponse.json({
      requests,
      total,
      hasMore: total > offset + limit
    })
  } catch (error) {
    console.error('Error fetching approval requests:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * PATCH /api/approvals/[id]
 * 
 * Approve or reject a leave request
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Only supervisors and admins can approve requests
    if (session.user.role !== 'SUPERVISOR' && session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      )
    }

    const leaveRequestId = params.id
    const body = await request.json()
    
    // Validate request data
    const validation = approvalActionSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { 
          error: 'Validation failed',
          details: validation.error.errors
        },
        { status: 400 }
      )
    }

    const { action, comment } = validation.data

    // Find the leave request
    const leaveRequest = await prisma.leaveRequest.findUnique({
      where: { id: leaveRequestId },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            supervisorId: true
          }
        },
        leaveType: {
          select: {
            id: true,
            name: true,
            code: true
          }
        }
      }
    })

    if (!leaveRequest) {
      return NextResponse.json(
        { error: 'Leave request not found' },
        { status: 404 }
      )
    }

    // Verify that the current user is the supervisor of the request owner
    if (leaveRequest.user.supervisorId !== session.user.id) {
      return NextResponse.json(
        { error: 'Access denied. You are not the supervisor for this request.' },
        { status: 403 }
      )
    }

    // Verify that the request is pending
    if (leaveRequest.status !== 'PENDING') {
      return NextResponse.json(
        { error: 'Request is not in pending status' },
        { status: 400 }
      )
    }

    // Update the leave request based on the action
    const updatedRequest = await prisma.$transaction(async (tx) => {
      const status = action === 'APPROVE' ? 'APPROVED' : 'REJECTED'
      
      // Update the leave request
      const request = await tx.leaveRequest.update({
        where: { id: leaveRequestId },
        data: {
          status,
          reviewedAt: new Date(),
          reviewedBy: session.user.id,
          reviewComments: comment || null
        },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              employeeId: true,
              department: true
            }
          },
          leaveType: {
            select: {
              id: true,
              name: true,
              code: true,
              color: true
            }
          },
          reviewer: {
            select: {
              firstName: true,
              lastName: true
            }
          }
        }
      })

      // If approved, update the leave balance
      if (action === 'APPROVE') {
        const year = request.startDate.getFullYear()
        
        // Update leave balance (convert pending to used)
        await tx.leaveBalance.update({
          where: {
            userId_leaveTypeId_year: {
              userId: request.userId,
              leaveTypeId: request.leaveTypeId,
              year
            }
          },
          data: {
            used: {
              increment: request.totalDays
            },
            pending: {
              decrement: request.totalDays
            }
          }
        })
      } else {
        // If rejected, return pending days to remaining balance
        const year = request.startDate.getFullYear()
        
        // Update leave balance (return pending to remaining)
        await tx.leaveBalance.update({
          where: {
            userId_leaveTypeId_year: {
              userId: request.userId,
              leaveTypeId: request.leaveTypeId,
              year
            }
          },
          data: {
            pending: {
              decrement: request.totalDays
            },
            remaining: {
              increment: request.totalDays
            }
          }
        })
      }

      return request
    })

    return NextResponse.json(updatedRequest)
  } catch (error) {
    console.error('Error processing approval:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}