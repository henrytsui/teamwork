import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { startOfDay } from 'date-fns'

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { searchParams } = new URL(request.url)
    const dateParam = searchParams.get('date')
    
    // Parse date or default to today
    const targetDate = dateParam ? new Date(dateParam) : new Date()
    const today = startOfDay(targetDate)

    // Get all active employees
    const allEmployees = await prisma.user.findMany({
      where: { isActive: true },
      select: { id: true, department: true }
    })

    // Get employees on leave today
    const employeesOnLeave = await prisma.leaveRequest.findMany({
      where: {
        status: 'APPROVED',
        startDate: {
          lte: today
        },
        endDate: {
          gte: today
        },
        user: {
          isActive: true
        }
      },
      select: {
        userId: true,
        user: {
          select: {
            department: true
          }
        }
      }
    })

    // Get pending requests for today
    const pendingRequests = await prisma.leaveRequest.findMany({
      where: {
        status: 'PENDING',
        startDate: {
          lte: today
        },
        endDate: {
          gte: today
        },
        user: {
          isActive: true
        }
      },
      select: {
        userId: true
      }
    })

    // Calculate stats
    const totalEmployees = allEmployees.length
    const onLeaveEmployees = employeesOnLeave.length
    const availableEmployees = totalEmployees - onLeaveEmployees
    const pendingRequestsCount = pendingRequests.length

    // Calculate department stats
    const departmentMap: Record<string, { total: number; onLeave: number }> = {}
    
    // Initialize departments
    allEmployees.forEach(employee => {
      if (!departmentMap[employee.department]) {
        departmentMap[employee.department] = { total: 0, onLeave: 0 }
      }
      departmentMap[employee.department].total += 1
    })

    // Count on leave by department
    employeesOnLeave.forEach(leave => {
      const department = leave.user.department
      if (departmentMap[department]) {
        departmentMap[department].onLeave += 1
      }
    })

    // Transform to department stats array
    const departments = Object.entries(departmentMap).map(([name, stats]) => ({
      name,
      totalEmployees: stats.total,
      availableEmployees: stats.total - stats.onLeave,
      onLeaveEmployees: stats.onLeave
    }))

    // Calculate availability percentage
    const availabilityPercentage = totalEmployees > 0 
      ? Math.round((availableEmployees / totalEmployees) * 100) 
      : 0

    return NextResponse.json({
      date: today.toISOString(),
      teamStats: {
        totalEmployees,
        availableEmployees,
        onLeaveEmployees,
        pendingRequests: pendingRequestsCount,
        availabilityPercentage
      },
      departments
    })
  } catch (error) {
    console.error('Error fetching team stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch team stats' },
      { status: 500 }
    )
  }
}