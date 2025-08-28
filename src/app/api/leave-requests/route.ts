import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { z } from 'zod'

// Request validation schema
const createLeaveRequestSchema = z.object({
  leaveTypeId: z.string().cuid(),
  startDate: z.string().transform((str) => new Date(str)),
  endDate: z.string().transform((str) => new Date(str)),
  reason: z.string().optional()
}).refine((data) => {
  return data.endDate >= data.startDate
}, {
  message: "End date must be after or equal to start date",
  path: ["endDate"]
})

/**
 * Calculate working days between two dates (excluding weekends)
 */
function calculateWorkingDays(startDate: Date, endDate: Date): number {
  if (startDate > endDate) return 0
  
  let count = 0
  const current = new Date(startDate)
  
  while (current <= endDate) {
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
 * Check for date conflicts with existing leave requests
 */
async function checkDateConflicts(
  userId: string,
  startDate: Date,
  endDate: Date,
  excludeRequestId?: string
): Promise<{ hasConflict: boolean; conflictingRequest?: any }> {
  const existingRequests = await prisma.leaveRequest.findMany({
    where: {
      userId,
      id: excludeRequestId ? { not: excludeRequestId } : undefined,
      status: { in: ['PENDING', 'APPROVED'] },
      OR: [
        {
          startDate: { lte: endDate },
          endDate: { gte: startDate }
        }
      ]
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
  
  return {
    hasConflict: existingRequests.length > 0,
    conflictingRequest: existingRequests[0]
  }
}

/**
 * Validate leave balance availability
 */
async function validateLeaveBalance(
  userId: string, 
  leaveTypeId: string, 
  totalDays: number,
  year: number
): Promise<{ valid: boolean; message?: string; balance?: any }> {
  const balance = await prisma.leaveBalance.findUnique({
    where: {
      userId_leaveTypeId_year: {
        userId,
        leaveTypeId,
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
    return {
      valid: false,
      message: "Leave balance not found for this leave type"
    }
  }
  
  if (balance.remaining < totalDays) {
    return {
      valid: false,
      message: `Insufficient balance. Available: ${balance.remaining} days, Requested: ${totalDays} days`,
      balance
    }
  }
  
  return { valid: true, balance }
}

/**
 * GET /api/leave-requests
 * 
 * Fetch user's leave requests with filtering options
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

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const year = searchParams.get('year') ? parseInt(searchParams.get('year')!) : new Date().getFullYear()
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 50
    const offset = searchParams.get('offset') ? parseInt(searchParams.get('offset')!) : 0

    // Build where clause
    const where: any = {
      userId: session.user.id
    }

    if (status) {
      where.status = status
    }

    // Filter by year
    where.startDate = {
      gte: new Date(year, 0, 1),
      lte: new Date(year, 11, 31)
    }

    const [requests, total] = await Promise.all([
      prisma.leaveRequest.findMany({
        where,
        include: {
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
    console.error('Error fetching leave requests:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/leave-requests
 * 
 * Create a new leave request
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const body = await request.json()
    
    // Validate request data
    const validation = createLeaveRequestSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { 
          error: 'Validation failed',
          details: validation.error.errors
        },
        { status: 400 }
      )
    }

    const { leaveTypeId, startDate, endDate, reason } = validation.data

    // Calculate total working days
    const totalDays = calculateWorkingDays(startDate, endDate)
    if (totalDays === 0) {
      return NextResponse.json(
        { error: 'Request must include at least one working day' },
        { status: 400 }
      )
    }

    // Check for date conflicts
    const { hasConflict, conflictingRequest } = await checkDateConflicts(
      session.user.id,
      startDate,
      endDate
    )

    if (hasConflict) {
      return NextResponse.json(
        { 
          error: 'Date conflict detected',
          message: `You already have a ${conflictingRequest.leaveType.name} request during this period`,
          conflictingRequest: {
            id: conflictingRequest.id,
            leaveType: conflictingRequest.leaveType.name,
            startDate: conflictingRequest.startDate,
            endDate: conflictingRequest.endDate,
            status: conflictingRequest.status
          }
        },
        { status: 409 }
      )
    }

    // Validate leave balance
    const year = startDate.getFullYear()
    const balanceValidation = await validateLeaveBalance(
      session.user.id,
      leaveTypeId,
      totalDays,
      year
    )

    if (!balanceValidation.valid) {
      return NextResponse.json(
        { 
          error: 'Insufficient balance',
          message: balanceValidation.message
        },
        { status: 400 }
      )
    }

    // Create the leave request
    const leaveRequest = await prisma.$transaction(async (tx) => {
      // Create the request
      const request = await tx.leaveRequest.create({
        data: {
          userId: session.user.id,
          leaveTypeId,
          startDate,
          endDate,
          totalDays,
          reason: reason || null,
          status: 'PENDING'
        },
        include: {
          leaveType: {
            select: {
              id: true,
              name: true,
              code: true,
              color: true
            }
          }
        }
      })

      // Update leave balance (mark days as pending)
      await tx.leaveBalance.update({
        where: {
          userId_leaveTypeId_year: {
            userId: session.user.id,
            leaveTypeId,
            year
          }
        },
        data: {
          pending: {
            increment: totalDays
          },
          remaining: {
            decrement: totalDays
          }
        }
      })

      return request
    })

    return NextResponse.json(leaveRequest, { status: 201 })
  } catch (error) {
    console.error('Error creating leave request:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}