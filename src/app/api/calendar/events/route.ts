import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { startOfDay, endOfDay } from 'date-fns'

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { searchParams } = new URL(request.url)
    const startParam = searchParams.get('start')
    const endParam = searchParams.get('end')
    const departmentsParam = searchParams.get('departments')
    const leaveTypesParam = searchParams.get('leaveTypes')
    const statusParam = searchParams.get('status') || 'APPROVED'

    // Parse date range
    const startDate = startParam ? startOfDay(new Date(startParam)) : startOfDay(new Date())
    const endDate = endParam ? endOfDay(new Date(endParam)) : endOfDay(new Date(startDate))
    endDate.setMonth(endDate.getMonth() + 1) // Default to one month if no end date

    // Parse filters
    const departments = departmentsParam ? departmentsParam.split(',') : []
    const leaveTypeIds = leaveTypesParam ? leaveTypesParam.split(',') : []

    // Build where clause
    const where: any = {
      status: statusParam,
      startDate: {
        lte: endDate
      },
      endDate: {
        gte: startDate
      }
    }

    // Apply department filter if provided
    if (departments.length > 0) {
      where.user = {
        department: {
          in: departments
        }
      }
    }

    // Apply leave type filter if provided
    if (leaveTypeIds.length > 0) {
      where.leaveTypeId = {
        in: leaveTypeIds
      }
    }

    // Fetch leave requests
    const leaveRequests = await prisma.leaveRequest.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            department: true
          }
        },
        leaveType: true
      },
      orderBy: [
        { startDate: 'asc' },
        { user: { lastName: 'asc' } }
      ]
    })

    // Transform to calendar events
    const events = leaveRequests.map(request => ({
      id: request.id,
      title: `${request.user.firstName} ${request.user.lastName} - ${request.leaveType.name}`,
      start: request.startDate,
      end: request.endDate,
      allDay: true,
      resource: {
        leaveRequestId: request.id,
        userId: request.userId,
        userName: `${request.user.firstName} ${request.user.lastName}`,
        department: request.user.department,
        leaveType: request.leaveType,
        status: request.status
      }
    }))

    return NextResponse.json({ events })
  } catch (error) {
    console.error('Error fetching calendar events:', error)
    return NextResponse.json(
      { error: 'Failed to fetch calendar events' },
      { status: 500 }
    )
  }
}