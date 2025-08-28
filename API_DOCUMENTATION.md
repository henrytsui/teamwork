# Team Scheduler API Documentation

## 📋 Overview

This document outlines all API endpoints for the Team Scheduler application, including request/response formats, authentication requirements, and business logic.

## 🔐 Authentication

All API endpoints (except login) require authentication via NextAuth.js session. Include the session token in requests.

### Headers
```
Authorization: Bearer <session-token>
Content-Type: application/json
```

## 📊 API Endpoints

### Authentication Endpoints

#### POST /api/auth/login
Authenticate user with email and password.

**Request Body:**
```typescript
{
  email: string
  password: string
}
```

**Response (200):**
```typescript
{
  user: {
    id: string
    email: string
    name: string
    role: "EMPLOYEE" | "SUPERVISOR" | "ADMIN"
  },
  expires: string
}
```

**Response (401):**
```typescript
{
  error: "Invalid credentials"
}
```

#### POST /api/auth/logout
Logout current user session.

**Response (200):**
```typescript
{
  message: "Logged out successfully"
}
```

#### GET /api/auth/session
Get current user session information.

**Response (200):**
```typescript
{
  user: {
    id: string
    email: string
    name: string
    role: "EMPLOYEE" | "SUPERVISOR" | "ADMIN"
  } | null
}
```

---

### Leave Request Endpoints

#### GET /api/leave-requests
Get current user's leave requests.

**Query Parameters:**
- `status?`: Filter by status (PENDING, APPROVED, REJECTED, CANCELLED)
- `year?`: Filter by year (default: current year)
- `limit?`: Number of results (default: 50)
- `offset?`: Pagination offset (default: 0)

**Response (200):**
```typescript
{
  requests: [
    {
      id: string
      leaveTypeId: string
      startDate: string (ISO date)
      endDate: string (ISO date)
      totalDays: number
      reason?: string
      status: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED"
      appliedAt: string (ISO date)
      reviewedAt?: string (ISO date)
      reviewComments?: string
      leaveType: {
        id: string
        name: string
        code: string
        color: string
      }
      reviewer?: {
        firstName: string
        lastName: string
      }
    }
  ],
  total: number
}
```

#### POST /api/leave-requests
Create a new leave request.

**Request Body:**
```typescript
{
  leaveTypeId: string
  startDate: string (YYYY-MM-DD)
  endDate: string (YYYY-MM-DD)
  reason?: string
}
```

**Response (201):**
```typescript
{
  id: string
  leaveTypeId: string
  startDate: string
  endDate: string
  totalDays: number
  reason?: string
  status: "PENDING"
  appliedAt: string
  leaveType: {
    id: string
    name: string
    code: string
    color: string
  }
}
```

**Response (400) - Validation Errors:**
```typescript
{
  error: "Validation failed"
  details: [
    {
      field: string
      message: string
    }
  ]
}
```

**Response (400) - Business Logic Errors:**
```typescript
{
  error: "Insufficient leave balance" | "Date conflict with existing leave request"
}
```

#### GET /api/leave-requests/[id]
Get specific leave request details.

**Response (200):**
```typescript
{
  id: string
  leaveTypeId: string
  startDate: string
  endDate: string
  totalDays: number
  reason?: string
  status: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED"
  appliedAt: string
  reviewedAt?: string
  reviewComments?: string
  leaveType: {
    id: string
    name: string
    code: string
    color: string
  }
  user: {
    firstName: string
    lastName: string
    employeeId: string
    department: string
  }
  reviewer?: {
    firstName: string
    lastName: string
  }
}
```

#### PUT /api/leave-requests/[id]
Update leave request (employee can only update PENDING requests).

**Request Body:**
```typescript
{
  startDate?: string (YYYY-MM-DD)
  endDate?: string (YYYY-MM-DD)
  reason?: string
}
```

**Response (200):**
```typescript
{
  id: string
  leaveTypeId: string
  startDate: string
  endDate: string
  totalDays: number
  reason?: string
  status: "PENDING"
  appliedAt: string
  leaveType: {
    id: string
    name: string
    code: string
    color: string
  }
}
```

**Response (400) - Validation Errors:**
```typescript
{
  error: "Validation failed"
  details: [
    {
      field: string
      message: string
    }
  ]
}
```

**Response (400) - Business Logic Errors:**
```typescript
{
  error: "Cannot update requests with this status" | "End date must be after or equal to start date" | "Request must include at least one working day" | "Insufficient balance"
}
```

**Response (403) - Authorization Error:**
```typescript
{
  error: "Not authorized to update this request"
}
```

**Response (404) - Not Found:**
```typescript
{
  error: "Leave request not found"
}
```

**Response (409) - Conflict Error:**
```typescript
{
  error: "Date conflict with existing leave request"
}
```

#### DELETE /api/leave-requests/[id]
Cancel leave request (employee can only cancel PENDING/APPROVED requests).

**Response (200):**
```typescript
{
  message: "Leave request cancelled successfully",
  request: {
    id: string
    status: "CANCELLED"
    // ... other updated request data
  }
}
```

**Response (400) - Business Logic Errors:**
```typescript
{
  error: "Cannot cancel requests with this status"
}
```

**Response (403) - Authorization Error:**
```typescript
{
  error: "Not authorized to cancel this request"
}
```

**Response (404) - Not Found:**
```typescript
{
  error: "Leave request not found"
}
```

---

### Approval Endpoints

#### GET /api/approvals
Get pending leave requests for supervisor approval.

**Authorization:** Requires SUPERVISOR or ADMIN role

**Query Parameters:**
- `status?`: Filter by status (default: PENDING)
- `limit?`: Number of results (default: 50)
- `offset?`: Pagination offset (default: 0)

**Response (200):**
```typescript
{
  requests: [
    {
      id: string
      leaveTypeId: string
      startDate: string
      endDate: string
      totalDays: number
      reason?: string
      status: "PENDING"
      appliedAt: string
      leaveType: {
        id: string
        name: string
        code: string
        color: string
      }
      user: {
        id: string
        firstName: string
        lastName: string
        employeeId: string
        department: string
        position: string
      }
    }
  ],
  total: number
}
```

#### PATCH /api/approvals/[id]
Approve or reject a leave request.

**Authorization:** Requires SUPERVISOR or ADMIN role

**Request Body:**
```typescript
{
  action: "APPROVE" | "REJECT"
  comment?: string
}
```

**Response (200):**
```typescript
{
  id: string
  status: "APPROVED" | "REJECTED"
  reviewedAt: string
  reviewComments?: string
  user: {
    id: string
    firstName: string
    lastName: string
    employeeId: string
    department: string
  }
  leaveType: {
    id: string
    name: string
    code: string
    color: string
  }
  reviewer: {
    firstName: string
    lastName: string
  }
}
```

---

### Leave Balance Endpoints

#### GET /api/leave-balance
Get current user's leave balances.

**Query Parameters:**
- `year?`: Year for balance (default: current year)

**Response (200):**
```typescript
[
  {
    id: string
    userId: string
    leaveTypeId: string
    year: number
    allocated: number
    used: number
    pending: number
    remaining: number
    carriedForward: number
    updatedAt: string
    leaveType: {
      id: string
      name: string
      code: string
      color: string
      annualAllowance: number
    }
  }
]
```

#### GET /api/leave-balance/[userId]
Get specific user's leave balance (supervisors only).

**Authorization:** Requires SUPERVISOR or ADMIN role

**Query Parameters:**
- `year?`: Year for balance (default: current year)

**Response (200):**
```typescript
{
  balances: [
    {
      id: string
      year: number
      allocated: number
      used: number
      pending: number
      remaining: number
      carriedForward: number
      leaveType: {
        id: string
        name: string
        code: string
        color: string
      }
    }
  ]
}
```

#### POST /api/leave-balance/recalculate
Recalculate leave balances for all users (admin only).

**Authorization:** Requires ADMIN role

**Request Body:**
```typescript
{
  year: number
}
```

**Response (200):**
```typescript
{
  message: "Leave balances recalculated successfully"
}
```

---

### Calendar Endpoints

#### GET /api/calendar/events
Get calendar events for team calendar view.

**Query Parameters:**
- `start`: Start date (ISO date string)
- `end`: End date (ISO date string)
- `departments?`: Comma-separated department filter
- `leaveTypes?`: Comma-separated leave type IDs filter
- `status?`: Event status filter (default: APPROVED)

**Authorization:** Requires authenticated user

**Response (200):**
```typescript
{
  events: [
    {
      id: string
      title: string
      start: string (ISO date)
      end: string (ISO date)
      allDay: boolean
      resource: {
        leaveRequestId: string
        userId: string
        userName: string
        department: string
        leaveType: {
          id: string
          name: string
          code: string
          color: string
        }
        status: "PENDING" | "APPROVED" | "REJECTED"
      }
    }
  ]
}
```

#### GET /api/calendar/team
Get team availability overview.

**Query Parameters:**
- `date?`: Specific date (YYYY-MM-DD, default: today)

**Response (200):**
```typescript
{
  date: string
  teamStats: {
    totalEmployees: number
    availableEmployees: number
    onLeaveEmployees: number
    pendingRequests: number
  }
  departments: [
    {
      name: string
      totalEmployees: number
      availableEmployees: number
      onLeaveEmployees: number
    }
  ]
}
```

#### GET /api/calendar/user/[userId]
Get specific user's calendar events.

**Authorization:** User can only access own calendar unless SUPERVISOR/ADMIN

**Query Parameters:**
- `start`: Start date (YYYY-MM-DD)
- `end`: End date (YYYY-MM-DD)

**Response (200):**
```typescript
{
  events: [
    {
      id: string
      title: string
      start: string
      end: string
      allDay: boolean
      status: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED"
      leaveType: {
        name: string
        code: string
        color: string
      }
    }
  ]
}
```

---

### User Management Endpoints

#### GET /api/users
Get all users (admin/supervisor only).

**Authorization:** Requires SUPERVISOR or ADMIN role

**Query Parameters:**
- `department?`: Filter by department
- `role?`: Filter by role
- `isActive?`: Filter by active status (default: true)
- `limit?`: Number of results (default: 50)
- `offset?`: Pagination offset (default: 0)

**Response (200):**
```typescript
{
  users: [
    {
      id: string
      email: string
      firstName: string
      lastName: string
      employeeId: string
      department: string
      position: string
      hireDate: string
      role: "EMPLOYEE" | "SUPERVISOR" | "ADMIN"
      isActive: boolean
      supervisor?: {
        firstName: string
        lastName: string
      }
    }
  ],
  total: number
}
```

#### GET /api/users/[id]
Get specific user details.

**Authorization:** User can only access own data unless SUPERVISOR/ADMIN

**Response (200):**
```typescript
{
  id: string
  email: string
  firstName: string
  lastName: string
  employeeId: string
  department: string
  position: string
  hireDate: string
  role: "EMPLOYEE" | "SUPERVISOR" | "ADMIN"
  isActive: boolean
  supervisorId?: string
  supervisor?: {
    firstName: string
    lastName: string
  }
  subordinates?: [
    {
      id: string
      firstName: string
      lastName: string
      employeeId: string
    }
  ]
}
```

#### PUT /api/users/[id]
Update user information.

**Authorization:** User can only update own basic info unless ADMIN

**Request Body:**
```typescript
{
  firstName?: string
  lastName?: string
  department?: string (admin only)
  position?: string (admin only)
  supervisorId?: string (admin only)
  role?: "EMPLOYEE" | "SUPERVISOR" | "ADMIN" (admin only)
  isActive?: boolean (admin only)
}
```

**Response (200):**
```typescript
{
  id: string
  // ... updated user data
  message: "User updated successfully"
}
```

#### POST /api/users
Create new user (admin only).

**Authorization:** Requires ADMIN role

**Request Body:**
```typescript
{
  email: string
  firstName: string
  lastName: string
  employeeId: string
  department: string
  position: string
  hireDate: string (YYYY-MM-DD)
  supervisorId?: string
  role: "EMPLOYEE" | "SUPERVISOR" | "ADMIN"
  password: string
}
```

**Response (201):**
```typescript
{
  id: string
  email: string
  firstName: string
  lastName: string
  employeeId: string
  // ... other user fields
  message: "User created successfully"
}
```

#### DELETE /api/users/[id]
Deactivate user (admin only).

**Authorization:** Requires ADMIN role

**Response (200):**
```typescript
{
  message: "User deactivated successfully"
}
```

---

### Leave Type Endpoints

#### GET /api/leave-types
Get all active leave types.

**Response (200):**
```typescript
{
  leaveTypes: [
    {
      id: string
      name: string
      code: string
      annualAllowance: number
      carryForward: boolean
      maxCarryForward?: number
      color: string
      requiresApproval: boolean
      isActive: boolean
    }
  ]
}
```

#### POST /api/leave-types
Create new leave type (admin only).

**Authorization:** Requires ADMIN role

**Request Body:**
```typescript
{
  name: string
  code: string
  annualAllowance: number
  carryForward?: boolean
  maxCarryForward?: number
  color: string
  requiresApproval?: boolean
  isActive?: boolean
}
```

**Response (201):**
```typescript
{
  id: string
  name: string
  code: string
  // ... other leave type fields
  message: "Leave type created successfully"
}
```

#### PUT /api/leave-types/[id]
Update leave type (admin only).

**Authorization:** Requires ADMIN role

**Request Body:**
```typescript
{
  name?: string
  code?: string
  annualAllowance?: number
  carryForward?: boolean
  maxCarryForward?: number
  color?: string
  requiresApproval?: boolean
  isActive?: boolean
}
```

**Response (200):**
```typescript
{
  id: string
  // ... updated leave type data
  message: "Leave type updated successfully"
}
```

#### DELETE /api/leave-types/[id]
Delete leave type (admin only).

**Authorization:** Requires ADMIN role

**Response (200):**
```typescript
{
  message: "Leave type deleted successfully"
}
```

---

### Department Endpoints

#### GET /api/departments
Get all active departments (supervisors and admins only).

**Authorization:** Requires SUPERVISOR or ADMIN role

**Response (200):**
```typescript
{
  departments: string[]
}
```

---

### Reporting Endpoints

#### GET /api/reports/leave-utilization
Get leave utilization reports.

**Authorization:** Requires ADMIN role

**Query Parameters:**
- `department?`: Filter by department
- `leaveTypeId?`: Filter by leave type
- `year?`: Year for report (default: current year)
- `format?`: Output format (json, csv) (default: json)

**Response (200):**
```typescript
{
  report: [
    {
      userId: string
      userName: string
      department: string
      leaveType: string
      allocated: number
      used: number
      pending: number
      remaining: number
      utilization: number // Percentage
    }
  ]
}
```

#### GET /api/reports/department-analytics
Get department analytics.

**Authorization:** Requires ADMIN role

**Query Parameters:**
- `year?`: Year for report (default: current year)

**Response (200):**
```typescript
{
  departments: [
    {
      name: string
      totalEmployees: number
      avgUtilization: number
      leaveRequests: number
      approvedRequests: number
      rejectedRequests: number
    }
  ]
}
```

---

## 🔄 Business Logic Rules

### Leave Request Validation
1. **Date Validation:**
   - Start date cannot be in the past
   - End date must be after or equal to start date
   - Cannot exceed maximum continuous leave days (if configured)

2. **Balance Validation:**
   - Must have sufficient leave balance for requested days
   - Pending requests reduce available balance
   - Pro-rated calculation for first year employees

3. **Conflict Detection:**
   - Cannot have overlapping leave requests
   - Weekend and holiday handling (configurable)

### Approval Workflow
1. **Authorization:**
   - Only supervisors can approve subordinates' requests
   - Admins can approve any request
   - Auto-approval for certain leave types (if configured)

2. **Balance Updates:**
   - Approval: Move from pending to used balance
   - Rejection: Restore pending balance to available
   - Cancellation: Reverse balance changes

### Leave Balance Calculation
1. **Annual Allocation:**
   - Pro-rated for new employees based on hire date
   - Reset annually on January 1st
   - Carry-forward rules applied if enabled

2. **Real-time Updates:**
   - Immediate balance updates on request submission
   - Automatic recalculation on approval/rejection
   - Historical balance tracking for auditing

## 🚨 Error Handling

### Standard Error Response Format
```typescript
{
  error: string
  message?: string
  details?: any
  code?: string
}
```

### Common HTTP Status Codes
- `200`: Success
- `201`: Created
- `400`: Bad Request (validation errors)
- `401`: Unauthorized
- `403`: Forbidden (insufficient permissions)
- `404`: Not Found
- `409`: Conflict (business logic violations)
- `500`: Internal Server Error

### Specific Error Codes
- `INSUFFICIENT_BALANCE`: Not enough leave balance
- `DATE_CONFLICT`: Overlapping leave dates
- `INVALID_DATE_RANGE`: Invalid start/end date combination
- `APPROVAL_NOT_ALLOWED`: User cannot approve this request
- `REQUEST_NOT_FOUND`: Leave request doesn't exist
- `USER_NOT_FOUND`: User doesn't exist

## 🔒 Security Considerations

1. **Authentication:** All endpoints require valid session
2. **Authorization:** Role-based access control implemented
3. **Data Validation:** Input validation using Zod schemas
4. **Rate Limiting:** Implement rate limiting for API endpoints
5. **SQL Injection:** Prisma ORM provides protection
6. **XSS Protection:** Input sanitization and output encoding

This API documentation provides a complete reference for all Team Scheduler endpoints with detailed request/response formats and business logic rules.