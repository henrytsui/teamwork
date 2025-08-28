import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { Role } from '@prisma/client'

/**
 * GET /api/leave-balance/[userId]
 * 
 * Fetch specific user's leave balances (supervisors and admins only)
 * 
 * Path Parameters:
 * - userId: ID of the user to fetch balances for
 * 
 * Query Parameters:
 * - year (optional): Year to fetch balances for (default: current year)
 * 
 * @returns {LeaveBalance[]} Array of leave balances with type information
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Check if user has permission to view this user's balances
    // Only supervisors (for their subordinates) and admins can view other users' balances
    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id }
    })

    if (!currentUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // If not admin, check if requesting user is supervisor of the target user
    if (currentUser.role !== Role.ADMIN) {
      const targetUser = await prisma.user.findUnique({
        where: { id: params.userId },
        select: { supervisorId: true }
      })

      if (!targetUser) {
        return NextResponse.json(
          { error: 'Target user not found' },
          { status: 404 }
        )
      }

      // Check if current user is the supervisor of the target user
      if (targetUser.supervisorId !== session.user.id) {
        return NextResponse.json(
          { error: 'Not authorized to view this user\'s balances' },
          { status: 403 }
        )
      }
    }

    const { searchParams } = new URL(request.url)
    const year = searchParams.get('year') ? parseInt(searchParams.get('year')!) : new Date().getFullYear()

    // Get user's leave balances for the specified year
    const leaveBalances = await prisma.leaveBalance.findMany({
      where: {
        userId: params.userId,
        year: year
      },
      include: {
        leaveType: {
          select: {
            id: true,
            name: true,
            code: true,
            color: true,
            annualAllowance: true
          }
        }
      },
      orderBy: {
        leaveType: {
          name: 'asc'
        }
      }
    })

    return NextResponse.json(leaveBalances)
  } catch (error) {
    console.error('Error fetching user leave balances:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}