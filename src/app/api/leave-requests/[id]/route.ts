import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

/**
 * Calculate working days between two dates (excluding weekends)
 */
function calculateWorkingDays(start: Date, end: Date): number {
  if (start > end) return 0
  
  let count = 0
  const current = new Date(start)
  
  while (current <= end) {
    const dayOfWeek = current.getDay()
    // Skip weekends (0 = Sunday, 6 = Saturday)
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      count++
    }
    current.setDate(current.getDate() + 1)
  }
  
  return count
}

/**
 * DELETE /api/leave-requests/[id]
 * 
 * Cancel a leave request (only allowed for PENDING or APPROVED requests)
 */
export async function DELETE(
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

    const { id } = params

    // Fetch the leave request
    const leaveRequest = await prisma.leaveRequest.findUnique({
      where: { id },
      include: {
        leaveType: true
      }
    })

    if (!leaveRequest) {
      return NextResponse.json(
        { error: 'Leave request not found' },
        { status: 404 }
      )
    }

    // Check if user owns this request
    if (leaveRequest.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Not authorized to cancel this request' },
        { status: 403 }
      )
    }

    // Only allow cancellation of PENDING or APPROVED requests
    if (leaveRequest.status !== 'PENDING' && leaveRequest.status !== 'APPROVED') {
      return NextResponse.json(
        { error: 'Cannot cancel requests with this status' },
        { status: 400 }
      )
    }

    // Update the leave request status
    const updatedRequest = await prisma.$transaction(async (tx) => {
      // Update request status to CANCELLED
      const request = await tx.leaveRequest.update({
        where: { id },
        data: {
          status: 'CANCELLED',
          updatedAt: new Date()
        }
      })

      // If it was pending, restore the balance
      if (leaveRequest.status === 'PENDING') {
        const year = new Date(leaveRequest.startDate).getFullYear()
        await tx.leaveBalance.update({
          where: {
            userId_leaveTypeId_year: {
              userId: session.user.id,
              leaveTypeId: leaveRequest.leaveTypeId,
              year
            }
          },
          data: {
            pending: {
              decrement: leaveRequest.totalDays
            },
            remaining: {
              increment: leaveRequest.totalDays
            }
          }
        })
      }

      // If it was approved, restore the balance
      if (leaveRequest.status === 'APPROVED') {
        const year = new Date(leaveRequest.startDate).getFullYear()
        await tx.leaveBalance.update({
          where: {
            userId_leaveTypeId_year: {
              userId: session.user.id,
              leaveTypeId: leaveRequest.leaveTypeId,
              year
            }
          },
          data: {
            used: {
              decrement: leaveRequest.totalDays
            },
            remaining: {
              increment: leaveRequest.totalDays
            }
          }
        })
      }

      return request
    })

    return NextResponse.json({
      message: 'Leave request cancelled successfully',
      request: updatedRequest
    })
  } catch (error) {
    console.error('Error cancelling leave request:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * PUT /api/leave-requests/[id]
 * 
 * Update a leave request (only allowed for PENDING requests)
 */
export async function PUT(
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

    const { id } = params
    const body = await request.json()

    // Fetch the leave request
    const leaveRequest = await prisma.leaveRequest.findUnique({
      where: { id }
    })

    if (!leaveRequest) {
      return NextResponse.json(
        { error: 'Leave request not found' },
        { status: 404 }
      )
    }

    // Check if user owns this request
    if (leaveRequest.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Not authorized to update this request' },
        { status: 403 }
      )
    }

    // Only allow updates for PENDING requests
    if (leaveRequest.status !== 'PENDING') {
      return NextResponse.json(
        { error: 'Cannot update requests with this status' },
        { status: 400 }
      )
    }

    // Validate and parse dates if provided
    let startDate = leaveRequest.startDate
    let endDate = leaveRequest.endDate

    if (body.startDate) {
      startDate = new Date(body.startDate)
    }

    if (body.endDate) {
      endDate = new Date(body.endDate)
    }

    // Validate date range
    if (startDate > endDate) {
      return NextResponse.json(
        { error: 'End date must be after or equal to start date' },
        { status: 400 }
      )
    }

    // Calculate total working days
    const totalDays = calculateWorkingDays(startDate, endDate)
    if (totalDays === 0) {
      return NextResponse.json(
        { error: 'Request must include at least one working day' },
        { status: 400 }
      )
    }

    // Check for date conflicts with other requests (excluding this one)
    const existingRequests = await prisma.leaveRequest.findMany({
      where: {
        userId: session.user.id,
        id: { not: id },
        status: { in: ['PENDING', 'APPROVED'] },
        OR: [
          {
            startDate: { lte: endDate },
            endDate: { gte: startDate }
          }
        ]
      }
    })

    if (existingRequests.length > 0) {
      return NextResponse.json(
        { error: 'Date conflict with existing leave request' },
        { status: 409 }
      )
    }

    // Validate leave balance (if dates changed)
    if (startDate !== leaveRequest.startDate || endDate !== leaveRequest.endDate) {
      const year = startDate.getFullYear()
      const balance = await prisma.leaveBalance.findUnique({
        where: {
          userId_leaveTypeId_year: {
            userId: session.user.id,
            leaveTypeId: leaveRequest.leaveTypeId,
            year
          }
        },
        include: {
          leaveType: {
            select: {
              name: true,
              code: true
            }
          }
        }
      })

      if (!balance) {
        return NextResponse.json(
          { error: 'Leave balance not found for this leave type' },
          { status: 400 }
        )
      }

      // Calculate the difference in days
      const originalDays = leaveRequest.totalDays
      const newDays = totalDays
      const daysDifference = newDays - originalDays

      // Check if we have enough balance for the change
      if (daysDifference > 0 && balance.remaining < daysDifference) {
        return NextResponse.json(
          { 
            error: 'Insufficient balance', 
            message: `You need ${daysDifference} more days but only have ${balance.remaining} days available` 
          },
          { status: 400 }
        )
      }

      // Update the leave request and balance
      const updatedRequest = await prisma.$transaction(async (tx) => {
        // Update the request
        const request = await tx.leaveRequest.update({
          where: { id },
          data: {
            startDate,
            endDate,
            totalDays,
            reason: body.reason !== undefined ? body.reason : leaveRequest.reason,
            updatedAt: new Date()
          }
        })

        // Update leave balance if days changed
        if (daysDifference !== 0) {
          await tx.leaveBalance.update({
            where: {
              userId_leaveTypeId_year: {
                userId: session.user.id,
                leaveTypeId: leaveRequest.leaveTypeId,
                year
              }
            },
            data: {
              pending: {
                increment: daysDifference
              },
              remaining: {
                decrement: daysDifference
              }
            }
          })
        }

        return request
      })

      return NextResponse.json(updatedRequest)
    } else {
      // Just update the reason if dates didn't change
      const updatedRequest = await prisma.leaveRequest.update({
        where: { id },
        data: {
          reason: body.reason !== undefined ? body.reason : leaveRequest.reason,
          updatedAt: new Date()
        }
      })

      return NextResponse.json(updatedRequest)
    }
  } catch (error) {
    console.error('Error updating leave request:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}