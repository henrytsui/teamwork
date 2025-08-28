import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { Role } from '@prisma/client'
import { recalculateUserBalances } from '@/lib/leaveBalanceCalculations'

/**
 * POST /api/leave-balance/recalculate
 * 
 * Recalculate leave balances for a user (admin only)
 * 
 * Request Body:
 * - userId: ID of the user to recalculate balances for
 * - year (optional): Year to recalculate (default: current year)
 * 
 * @returns {message: string} Success message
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

    // Check if user is admin
    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id }
    })

    if (!currentUser || currentUser.role !== Role.ADMIN) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { userId, year } = body

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    const targetYear = year || new Date().getFullYear()

    // Recalculate balances
    await recalculateUserBalances(userId, targetYear)

    return NextResponse.json({
      message: `Leave balances recalculated for user ${userId} for year ${targetYear}`
    })
  } catch (error) {
    console.error('Error recalculating leave balances:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}