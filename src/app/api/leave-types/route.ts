import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

/**
 * GET /api/leave-types
 * 
 * Fetch all active leave types for dropdown selection
 * 
 * @returns {LeaveType[]} Array of leave types with id, name, code, color, and allowance info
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

    // Get all active leave types
    const leaveTypes = await prisma.leaveType.findMany({
      where: {
        isActive: true
      },
      select: {
        id: true,
        name: true,
        code: true,
        color: true,
        annualAllowance: true,
        carryForward: true,
        maxCarryForward: true,
        requiresApproval: true
      },
      orderBy: {
        name: 'asc'
      }
    })

    return NextResponse.json(leaveTypes)
  } catch (error) {
    console.error('Error fetching leave types:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}