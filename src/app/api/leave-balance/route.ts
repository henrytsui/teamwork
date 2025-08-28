import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

/**
 * GET /api/leave-balance
 * 
 * Fetch current user's leave balances for all leave types
 * 
 * Query Parameters:
 * - year (optional): Year to fetch balances for (default: current year)
 * - years (optional): Comma-separated list of years to fetch balances for
 * 
 * @returns {LeaveBalance[]} Array of leave balances with type information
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
    const yearParam = searchParams.get('year')
    const yearsParam = searchParams.get('years')
    
    let years: number[] = []
    
    // Handle multiple years parameter
    if (yearsParam) {
      years = yearsParam.split(',').map(y => parseInt(y.trim())).filter(y => !isNaN(y))
    } 
    // Handle single year parameter
    else if (yearParam) {
      const year = parseInt(yearParam)
      if (!isNaN(year)) {
        years = [year]
      }
    }
    // Default to current year
    else {
      years = [new Date().getFullYear()]
    }

    // Get user's leave balances for the specified years
    const leaveBalances = await prisma.leaveBalance.findMany({
      where: {
        userId: session.user.id,
        year: {
          in: years
        }
      },
      include: {
        leaveType: {
          select: {
            id: true,
            name: true,
            code: true,
            color: true,
            annualAllowance: true,
            carryForward: true,
            maxCarryForward: true
          }
        }
      },
      orderBy: {
        year: 'desc',
        leaveType: {
          name: 'asc'
        }
      }
    })

    return NextResponse.json(leaveBalances)
  } catch (error) {
    console.error('Error fetching leave balances:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}