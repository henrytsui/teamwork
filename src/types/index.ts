import { User, LeaveRequest, LeaveType, LeaveBalance, Role, RequestStatus } from '@prisma/client'

// Re-export Prisma types
export type { User, LeaveRequest, LeaveType, LeaveBalance, Role, RequestStatus }

// Extended types for API responses
export interface UserWithRelations extends User {
  supervisor?: {
    firstName: string
    lastName: string
  }
  subordinates?: User[]
  leaveRequests?: LeaveRequest[]
  leaveBalances?: LeaveBalance[]
}

export interface LeaveRequestWithRelations extends LeaveRequest {
  user: {
    firstName: string
    lastName: string
    employeeId: string
    department: string
  }
  leaveType: LeaveType
  reviewer?: {
    firstName: string
    lastName: string
  }
}

export interface LeaveBalanceWithType extends LeaveBalance {
  leaveType: LeaveType
}

// Calendar event types
export interface CalendarEvent {
  id: string
  title: string
  start: Date
  end: Date
  allDay: boolean
  resource: {
    leaveRequestId: string
    userId: string
    userName: string
    department: string
    leaveType: LeaveType
    status: RequestStatus
  }
}

// Form types
export interface LeaveRequestFormData {
  leaveTypeId: string
  startDate: string
  endDate: string
  reason?: string
}

export interface LoginFormData {
  email: string
  password: string
}

// API response types
export interface ApiResponse<T> {
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
}

// Filter types
export interface CalendarFilters {
  departments: string[]
  leaveTypes: string[]
  startDate?: Date
  endDate?: Date
}

export interface LeaveRequestFilters {
  status?: RequestStatus
  year?: number
  department?: string
}

// Dashboard widget types
export interface TeamStats {
  totalEmployees: number
  availableEmployees: number
  onLeaveEmployees: number
  pendingRequests: number
}

export interface DepartmentStats {
  name: string
  totalEmployees: number
  availableEmployees: number
  onLeaveEmployees: number
}

// NextAuth session extension
declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      name: string
      role: Role
    }
  }

  interface User {
    role: Role
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role: Role
  }
}

// Component prop types
export interface LayoutProps {
  children: React.ReactNode
}

export interface PageProps {
  params: { [key: string]: string }
  searchParams: { [key: string]: string | string[] | undefined }
}