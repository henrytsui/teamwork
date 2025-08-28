import { prisma } from '@/lib/db'
import { LeaveType, LeaveBalance, User } from '@prisma/client'

/**
 * Calculate pro-rated annual allowance for new employees
 * @param hireDate Employee's hire date
 * @param annualAllowance Full annual allowance
 * @param year Year for calculation
 * @returns Pro-rated allowance
 */
export function calculateProRatedAllowance(
  hireDate: Date,
  annualAllowance: number,
  year: number
): number {
  const hireYear = hireDate.getFullYear()
  
  // If hired this year or later, calculate pro-rated allowance
  if (hireYear >= year) {
    // If hired exactly this year, calculate based on hire date
    if (hireYear === year) {
      const startOfYear = new Date(year, 0, 1)
      const daysInYear = new Date(year, 11, 31).getTime() - startOfYear.getTime()
      const daysWorked = startOfYear.getTime() - hireDate.getTime()
      const proportion = Math.max(0, daysWorked / daysInYear)
      return Math.round(annualAllowance * proportion)
    }
    // If hired after this year, no allowance
    return 0
  }
  
  // If hired before this year, full allowance
  return annualAllowance
}

/**
 * Calculate carry-forward allowance
 * @param previousYearBalance Previous year's balance
 * @param leaveType Leave type with carry-forward rules
 * @returns Carry-forward allowance
 */
export function calculateCarryForward(
  previousYearBalance: LeaveBalance | null,
  leaveType: LeaveType
): number {
  // If no previous balance or carry-forward not enabled, return 0
  if (!previousYearBalance || !leaveType.carryForward) {
    return 0
  }
  
  // Carry forward is the remaining balance from previous year
  const carryForward = previousYearBalance.remaining
  
  // Apply maximum carry-forward limit if specified
  if (leaveType.maxCarryForward !== null && carryForward > leaveType.maxCarryForward) {
    return leaveType.maxCarryForward
  }
  
  return carryForward
}

/**
 * Calculate total allocation for a leave type in a given year
 * @param user User object
 * @param leaveType Leave type
 * @param year Year for calculation
 * @returns Total allocation
 */
export async function calculateLeaveAllocation(
  user: User,
  leaveType: LeaveType,
  year: number
): Promise<number> {
  // Calculate pro-rated allowance
  const proRatedAllowance = calculateProRatedAllowance(
    user.hireDate,
    leaveType.annualAllowance,
    year
  )
  
  // Calculate carry-forward from previous year
  const previousYearBalance = await prisma.leaveBalance.findUnique({
    where: {
      userId_leaveTypeId_year: {
        userId: user.id,
        leaveTypeId: leaveType.id,
        year: year - 1
      }
    }
  })
  
  const carryForward = calculateCarryForward(previousYearBalance, leaveType)
  
  return proRatedAllowance + carryForward
}

/**
 * Recalculate all leave balances for a user in a specific year
 * @param userId User ID
 * @param year Year to recalculate
 */
export async function recalculateUserBalances(
  userId: string,
  year: number
): Promise<void> {
  // Get user details
  const user = await prisma.user.findUnique({
    where: { id: userId }
  })
  
  if (!user) {
    throw new Error('User not found')
  }
  
  // Get all active leave types
  const leaveTypes = await prisma.leaveType.findMany({
    where: { isActive: true }
  })
  
  // For each leave type, calculate and update balance
  for (const leaveType of leaveTypes) {
    const allocated = await calculateLeaveAllocation(user, leaveType, year)
    
    // Get used days (approved requests)
    const usedRequests = await prisma.leaveRequest.findMany({
      where: {
        userId: user.id,
        leaveTypeId: leaveType.id,
        status: 'APPROVED',
        startDate: {
          gte: new Date(year, 0, 1),
          lte: new Date(year, 11, 31)
        }
      }
    })
    
    const used = usedRequests.reduce((sum, request) => sum + request.totalDays, 0)
    
    // Get pending days (pending requests)
    const pendingRequests = await prisma.leaveRequest.findMany({
      where: {
        userId: user.id,
        leaveTypeId: leaveType.id,
        status: 'PENDING',
        startDate: {
          gte: new Date(year, 0, 1),
          lte: new Date(year, 11, 31)
        }
      }
    })
    
    const pending = pendingRequests.reduce((sum, request) => sum + request.totalDays, 0)
    
    // Calculate remaining
    const remaining = Math.max(0, allocated - used - pending)
    
    // Get previous year's carry-forward for reference
    const previousYearBalance = await prisma.leaveBalance.findUnique({
      where: {
        userId_leaveTypeId_year: {
          userId: user.id,
          leaveTypeId: leaveType.id,
          year: year - 1
        }
      }
    })
    
    const carriedForward = previousYearBalance ? 
      calculateCarryForward(previousYearBalance, leaveType) : 0
    
    // Update or create balance record
    await prisma.leaveBalance.upsert({
      where: {
        userId_leaveTypeId_year: {
          userId: user.id,
          leaveTypeId: leaveType.id,
          year: year
        }
      },
      update: {
        allocated,
        used,
        pending,
        remaining,
        carriedForward,
        updatedAt: new Date()
      },
      create: {
        userId: user.id,
        leaveTypeId: leaveType.id,
        year,
        allocated,
        used,
        pending,
        remaining,
        carriedForward
      }
    })
  }
}

/**
 * Initialize leave balances for a new user
 * @param userId User ID
 */
export async function initializeUserBalances(userId: string): Promise<void> {
  const currentYear = new Date().getFullYear()
  
  // Initialize balances for current and next year
  await recalculateUserBalances(userId, currentYear)
  await recalculateUserBalances(userId, currentYear + 1)
}