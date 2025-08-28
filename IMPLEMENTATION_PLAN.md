# Team Scheduler Implementation Plan

## 📋 Overview

This document provides a step-by-step implementation guide for building the Team Scheduler application - a Next.js-based leave management system for ~20 employees.

**🎯 CURRENT STATUS UPDATE:**
- ✅ **Foundation Complete**: Project setup, database, authentication, UI layout
- ✅ **Calendar System**: TeamCalendar with real data integration
- ✅ **Calendar Filters/Legend**: Complete implementation with real data
- ✅ **Leave Request System**: Complete system (forms, APIs, validation)
- ✅ **Approval Workflow**: Supervisor dashboard and approval system implemented

## 👍 What's Been Implemented

### ✅ Project Foundation
- Next.js 14 project with TypeScript and Tailwind CSS
- All core dependencies installed (React Big Calendar, shadcn/ui, Prisma, NextAuth)
- Complete Prisma database schema with all models
- Database seeded with test users and leave types

### ✅ Authentication System
- NextAuth.js configured with credentials provider
- Role-based authentication (EMPLOYEE, SUPERVISOR, ADMIN)
- Route protection middleware
- Login page with form validation

### ✅ UI Foundation
- Complete layout system (AppLayout, Header, Sidebar)
- Responsive design with mobile support
- Role-based navigation
- Dashboard page with placeholder widgets

### ✅ Calendar System
- TeamCalendar component with React Big Calendar
- Custom toolbar with navigation and view switching
- Event styling with leave type colors
- Real data integration with API endpoints
- CalendarLegend component with dynamic data
- CalendarFilters component with dynamic data
- Calendar page with integrated components

### ❌ What Needs Implementation

### 🔴 HIGH PRIORITY - Next Steps
1. **Calendar Filters Enhancement** ✅ COMPLETE
   - Improve CalendarFilters component with real data
   - Add dynamic department and leave type filtering
   - Implement filter persistence

2. **Leave Request History**
   - Request history and management UI
   - LeaveRequestCard component
   - RequestHistory component

3. **Balance Management UI**
   - LeaveBalanceCard component
   - Dashboard integration
   - Real-time balance display

### 🟡 MEDIUM PRIORITY
4. **Calendar Legend Enhancement** ✅ COMPLETE
   - Improve CalendarLegend component with real data
   - Add status legend improvements
   - Implement dynamic leave type display

5. **Leave Balance Management**
   - Balance display components
   - Balance calculation APIs
   - Real-time balance tracking

6. **Dashboard Enhancement**
   - Dynamic widgets with real data
   - State management setup
   - Performance optimization

## 🎯 Key Features to Implement

- **Team Calendar**: Visual display of all team members' schedules and leave status
- **Leave Application**: Employee self-service portal for requesting AL, SL, ML, etc.
- **Approval Workflow**: Supervisor interface for reviewing and approving leave requests
- **Leave Balance Management**: Real-time tracking of available leave balances
- **Dashboard**: Overview of pending requests, upcoming leaves, and team availability

## 🛠️ Technology Stack

### Frontend
- **Next.js 14** with App Router and TypeScript
- **Tailwind CSS** + **shadcn/ui** for styling
- **React Big Calendar** for calendar display
- **React Hook Form** + **Zod** for form validation
- **TanStack Query** + **Zustand** for state management

### Backend & Database
- **Next.js API Routes** for backend
- **Prisma ORM** with **PostgreSQL**
- **NextAuth.js** for authentication

## 📁 Project Structure

```
team-scheduler/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/
│   │   │   └── login/
│   │   ├── (dashboard)/
│   │   │   ├── page.tsx        # Dashboard
│   │   │   ├── calendar/
│   │   │   ├── leave-request/
│   │   │   ├── approvals/
│   │   │   └── profile/
│   │   ├── admin/
│   │   ├── api/                # API Routes
│   │   │   ├── auth/
│   │   │   ├── leave-requests/
│   │   │   ├── approvals/
│   │   │   ├── calendar/
│   │   │   └── users/
│   │   ├── globals.css
│   │   └── layout.tsx
│   ├── components/             # Reusable Components
│   │   ├── ui/                 # shadcn/ui components
│   │   ├── layout/
│   │   │   ├── AppLayout.tsx
│   │   │   ├── Header.tsx
│   │   │   └── Sidebar.tsx
│   │   ├── calendar/
│   │   │   ├── TeamCalendar.tsx
│   │   │   ├── CalendarFilters.tsx
│   │   │   └── CalendarLegend.tsx
│   │   ├── leave/
│   │   │   ├── LeaveRequestForm.tsx
│   │   │   ├── LeaveRequestCard.tsx
│   │   │   ├── RequestHistory.tsx
│   │   │   ├── ApprovalActions.tsx
│   │   │   └── RequestDetailsModal.tsx
│   │   └── dashboard/
│   │       ├── LeaveBalanceCard.tsx
│   │       ├── PendingRequestsWidget.tsx
│   │       └── TeamAvailabilityWidget.tsx
│   ├── lib/                    # Utilities & Configurations
│   │   ├── auth.ts
│   │   ├── db.ts
│   │   ├── utils.ts
│   │   └── validations.ts
│   ├── hooks/                  # Custom React Hooks
│   │   ├── useLeaveRequests.ts
│   │   ├── useLeaveBalance.ts
│   │   └── useCalendarEvents.ts
│   ├── stores/                 # Zustand Stores
│   │   └── app-store.ts
│   └── types/                  # TypeScript Types
│       └── index.ts
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── public/
├── .env.local
├── package.json
├── tailwind.config.js
└── next.config.js
```

## 🚀 Updated Implementation Phases

### ✅ COMPLETED: Foundation & Core Setup (Phases 1-3)

#### ✅ Phase 1: Project Foundation ✅ COMPLETE
- [x] Next.js project initialized with all dependencies
- [x] shadcn/ui components configured
- [x] Development environment ready

#### ✅ Phase 2: Database & Authentication ✅ COMPLETE
- [x] Complete Prisma schema with all models
- [x] Database seeded with test data
- [x] NextAuth.js authentication system
- [x] Route protection middleware

#### ✅ Phase 3: UI Foundation ✅ COMPLETE
- [x] Complete layout system (AppLayout, Header, Sidebar)
- [x] Login page and authentication UI
- [x] Dashboard page with placeholder widgets
- [x] Responsive design and navigation

#### ✅ Phase 4: Calendar System ✅ COMPLETE
- [x] TeamCalendar component with React Big Calendar
- [x] Custom event styling and navigation
- [x] CalendarLegend component
- [x] Calendar API endpoints and page route
- [x] CalendarFilters component (basic implementation)
- [-] Calendar page with integrated components

### ❌ NEXT PRIORITY: Core Features (Phases 5-7)

#### ✅ Phase 5: Leave Request System ✅ COMPLETE
**Target: Complete within 1 week**

**Critical Missing Components:**
- [x] LeaveRequestForm component with validation
- [x] Leave request API endpoints (CRUD operations)
- [x] Business logic (balance checking, conflict detection)
- [x] Request history and management UI
- [x] Leave request page routing

#### ✅ Phase 6: Approval Workflow ✅ COMPLETE
**Target: Complete within 1 week**

**Critical Missing Components:**
- [x] Supervisor approval dashboard
- [x] Approval actions and confirmation UI
- [x] Approval API endpoints
- [x] Request review and comment system

#### 🟡 Phase 7: Leave Balance Management ❌ MEDIUM PRIORITY
**Target: Complete within 3-5 days**

**Missing Components:**
- [ ] Balance display components
- [ ] Balance calculation APIs
- [ ] Real-time balance updates

---

## 🎯 Immediate Action Plan (Next 2 Weeks)

### Week 1: Calendar Integration + Leave Request System

#### Day 1-2: Complete Calendar Integration
1. **Create Calendar API** (`/api/calendar/events`)
   ```typescript
   // GET /api/calendar/events
   // - Fetch leave requests as calendar events
   // - Filter by date range, department
   // - Return formatted for React Big Calendar
   ```

2. **Create Calendar Page** (`/calendar`)
   ```typescript
   // /app/calendar/page.tsx
   // - Integrate TeamCalendar with real API data
   // - Add filters and legend
   // - Add loading states
   ```

#### Day 3-5: Leave Request System
1. **Create Leave Request Form**
   ```typescript
   // src/components/leave/LeaveRequestForm.tsx
   // - Leave type selection
   // - Date range picker
   // - Form validation with Zod
   // - Balance checking
   ```

2. **Implement Leave Request APIs**
   ```typescript
   // POST /api/leave-requests - Create request
   // GET /api/leave-requests - Fetch user requests
   // PUT /api/leave-requests/[id] - Update request
   // DELETE /api/leave-requests/[id] - Cancel request
   ```

3. **Create Request Management UI**
   ```typescript
   // src/components/leave/RequestHistory.tsx
   // - Display user's requests
   // - Status tracking
   // - Edit/cancel actions
   ```

### Week 2: Approval Workflow + Balance Management

#### Day 6-8: Approval System
1. **Supervisor Dashboard** (`/approvals`)
2. **Approval Actions and APIs**
3. **Request Review System**

## 📊 Quick Reference: Current Project Structure

### ✅ What Exists
```
src/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts    ✅ Auth endpoints
│   │   ├── approvals/route.ts             ✅ Approval endpoints
│   │   ├── calendar/events/route.ts       ✅ Calendar endpoints
│   │   ├── leave-balance/route.ts         ✅ Balance endpoints
│   │   ├── leave-requests/route.ts        ✅ Request endpoints
│   │   └── leave-types/route.ts           ✅ Type endpoints
│   ├── approvals/page.tsx                 ✅ Approval dashboard
│   ├── calendar/page.tsx                  ✅ Calendar page
│   ├── leave-request/page.tsx             ✅ Request form page
│   ├── login/page.tsx                    ✅ Login page
│   ├── page.tsx                          ✅ Dashboard
│   └── layout.tsx                        ✅ Root layout
├── components/
│   ├── layout/                           ✅ Complete
│   │   ├── AppLayout.tsx
│   │   ├── Header.tsx
│   │   └── Sidebar.tsx
│   ├── calendar/
│   │   ├── TeamCalendar.tsx              ✅ Complete
│   │   ├── CalendarLegend.tsx            ✅ Complete
│   │   └── CalendarFilters.tsx           🔶 Partial
│   ├── leave/
│   │   ├── LeaveRequestForm.tsx          ✅ Complete
│   │   ├── ApprovalActions.tsx           ✅ Complete
│   │   └── RequestDetailsModal.tsx       ✅ Complete
│   ├── ui/                               ✅ shadcn/ui components
│   └── providers/SessionProvider.tsx    ✅ Complete
├── lib/
│   ├── auth.ts                           ✅ NextAuth config
│   ├── db.ts                             ✅ Prisma client
│   └── utils.ts                          ✅ Utilities
└── types/index.ts                        ✅ Type definitions
```

### ❌ What's Missing (Priority Order)
```
src/
├── app/
│   ├── api/
│   │   ├── calendar/events/route.ts      ✅ COMPLETE - Calendar API
│   │   ├── leave-requests/route.ts       ✅ COMPLETE - CRUD APIs
│   │   ├── leave-requests/[id]/route.ts  ✅ COMPLETE - Individual request
│   │   ├── approvals/route.ts            ✅ COMPLETE - Approval APIs
│   │   └── leave-balance/route.ts        ❌ MED - Balance APIs
│   ├── calendar/page.tsx                 ✅ COMPLETE - Calendar page
│   ├── leave-request/page.tsx            ✅ COMPLETE - Request form page
│   └── approvals/page.tsx                ✅ COMPLETE - Supervisor page
├── components/
│   ├── leave/                            🔶 PARTIAL - Leave components
│   │   ├── LeaveRequestForm.tsx          ✅ COMPLETE
│   │   ├── LeaveRequestCard.tsx          ❌ MISSING
│   │   ├── RequestHistory.tsx            ❌ MISSING
│   │   ├── ApprovalActions.tsx           ✅ COMPLETE
│   │   └── LeaveBalanceCard.tsx         ❌ MISSING
│   ├── calendar/
│   │   └── CalendarFilters.tsx           ❌ MED - Filter component
│   └── dashboard/                        ❌ MED - Dynamic widgets
├── hooks/                                ❌ MED - Custom hooks
└── stores/                               ❌ LOW - State management
```

### 📝 Database Status
- ✅ **Schema Complete**: All models defined (User, LeaveRequest, LeaveType, LeaveBalance)
- ✅ **Seeded**: Test users, leave types, and balances created
- ✅ **Authentication**: Working with role-based access

### 🔑 Test Credentials
```
Admin: admin@company.com / admin123
Supervisor: supervisor@company.com / supervisor123
Employee: alice.johnson@company.com / employee123
```

#### Step 1.1: Initialize Next.js Project
```bash
npx create-next-app@latest team-scheduler --typescript --tailwind --eslint --app
cd team-scheduler
```

#### Step 1.2: Install Core Dependencies
```bash
# UI & Styling
npm install @radix-ui/react-avatar @radix-ui/react-button @radix-ui/react-calendar
npm install @radix-ui/react-dialog @radix-ui/react-dropdown-menu @radix-ui/react-form
npm install @radix-ui/react-select @radix-ui/react-toast class-variance-authority
npm install clsx tailwind-merge lucide-react

# Forms & Validation
npm install react-hook-form @hookform/resolvers zod

# Calendar & Dates
npm install react-big-calendar date-fns react-datepicker
npm install @types/react-datepicker

# State Management & Data Fetching
npm install zustand @tanstack/react-query

# Database & Auth
npm install prisma @prisma/client next-auth @auth/prisma-adapter
npm install bcryptjs @types/bcryptjs

# Development
npm install -D @types/node prisma
```

#### Step 1.3: Setup shadcn/ui
```bash
npx shadcn-ui@latest init
npx shadcn-ui@latest add button card form input label select toast
npx shadcn-ui@latest add calendar dropdown-menu avatar badge
```

### Phase 2: Database & Authentication (Days 3-4)

#### Step 2.1: Database Schema (`prisma/schema.prisma`)
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id          String   @id @default(cuid())
  email       String   @unique
  firstName   String
  lastName    String
  employeeId  String   @unique
  department  String
  position    String
  hireDate    DateTime
  supervisorId String?
  role        Role     @default(EMPLOYEE)
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  supervisor    User?          @relation("UserSupervisor", fields: [supervisorId], references: [id])
  subordinates  User[]         @relation("UserSupervisor")
  leaveRequests LeaveRequest[]
  leaveBalances LeaveBalance[]
  approvals     LeaveRequest[] @relation("RequestApprover")

  @@map("users")
}

model LeaveType {
  id              String    @id @default(cuid())
  name            String
  code            String    @unique
  annualAllowance Int
  carryForward    Boolean   @default(false)
  maxCarryForward Int?
  color           String
  requiresApproval Boolean  @default(true)
  isActive        Boolean   @default(true)
  
  leaveRequests   LeaveRequest[]
  leaveBalances   LeaveBalance[]

  @@map("leave_types")
}

model LeaveRequest {
  id             String        @id @default(cuid())
  userId         String
  leaveTypeId    String
  startDate      DateTime
  endDate        DateTime
  totalDays      Int
  reason         String?
  status         RequestStatus @default(PENDING)
  appliedAt      DateTime      @default(now())
  reviewedAt     DateTime?
  reviewedBy     String?
  reviewComments String?
  createdAt      DateTime      @default(now())
  updatedAt      DateTime      @updatedAt

  user      User      @relation(fields: [userId], references: [id])
  leaveType LeaveType @relation(fields: [leaveTypeId], references: [id])
  reviewer  User?     @relation("RequestApprover", fields: [reviewedBy], references: [id])

  @@map("leave_requests")
}

model LeaveBalance {
  id             String   @id @default(cuid())
  userId         String
  leaveTypeId    String
  year           Int
  allocated      Int
  used           Int      @default(0)
  pending        Int      @default(0)
  remaining      Int
  carriedForward Int      @default(0)
  updatedAt      DateTime @updatedAt

  user      User      @relation(fields: [userId], references: [id])
  leaveType LeaveType @relation(fields: [leaveTypeId], references: [id])

  @@unique([userId, leaveTypeId, year])
  @@map("leave_balances")
}

enum Role {
  EMPLOYEE
  SUPERVISOR
  ADMIN
}

enum RequestStatus {
  PENDING
  APPROVED
  REJECTED
  CANCELLED
}
```

#### Step 2.2: Environment Configuration (`.env.local`)
```env
DATABASE_URL="postgresql://username:password@localhost:5432/team_scheduler"
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
```

#### Step 2.3: NextAuth Configuration (`src/lib/auth.ts`)
```typescript
import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { compare } from "bcryptjs"
import { prisma } from "./db"

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const user = await prisma.user.findUnique({
          where: { email: credentials.email }
        })

        if (!user || !await compare(credentials.password, user.password)) {
          return null
        }

        return {
          id: user.id,
          email: user.email,
          name: `${user.firstName} ${user.lastName}`,
          role: user.role
        }
      }
    })
  ],
  callbacks: {
    jwt: async ({ token, user }) => {
      if (user) {
        token.role = user.role
      }
      return token
    },
    session: async ({ session, token }) => {
      if (session?.user) {
        session.user.id = token.sub
        session.user.role = token.role
      }
      return session
    }
  }
}
```

### Phase 3: Core UI Components (Days 5-7)

#### Step 3.1: App Layout (`src/components/layout/AppLayout.tsx`)
```typescript
"use client"

import { useState } from "react"
import { Header } from "./Header"
import { Sidebar } from "./Sidebar"

interface AppLayoutProps {
  children: React.ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
      <div className="flex">
        <Sidebar 
          isOpen={sidebarOpen} 
          onClose={() => setSidebarOpen(false)} 
        />
        <main className="flex-1 p-6 lg:ml-64">
          {children}
        </main>
      </div>
    </div>
  )
}
```

#### Step 3.2: Header Component (`src/components/layout/Header.tsx`)
```typescript
"use client"

import { Bell, Menu, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { signOut, useSession } from "next-auth/react"

interface HeaderProps {
  onMenuClick: () => void
}

export function Header({ onMenuClick }: HeaderProps) {
  const { data: session } = useSession()

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onMenuClick}
            className="lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-semibold text-gray-900">
            Team Scheduler
          </h1>
        </div>

        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm">
            <Bell className="h-5 w-5" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                <Avatar className="h-8 w-8">
                  <AvatarFallback>
                    {session?.user?.name?.charAt(0) || 'U'}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuItem className="flex-col items-start">
                <div className="text-sm font-medium">{session?.user?.name}</div>
                <div className="text-xs text-gray-500">{session?.user?.email}</div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => signOut()}>
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
```

### Phase 4: Calendar System (Days 8-10)

#### Step 4.1: Team Calendar Component (`src/components/calendar/TeamCalendar.tsx`)
```typescript
"use client"

import { Calendar, momentLocalizer } from 'react-big-calendar'
import moment from 'moment'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import { useCalendarEvents } from '@/hooks/useCalendarEvents'

const localizer = momentLocalizer(moment)

export function TeamCalendar() {
  const { data: events, isLoading } = useCalendarEvents()

  const eventStyleGetter = (event: any) => {
    const backgroundColor = event.leaveType?.color || '#3174ad'
    return {
      style: {
        backgroundColor,
        borderRadius: '4px',
        opacity: 0.8,
        color: 'white',
        border: '0px',
        display: 'block'
      }
    }
  }

  if (isLoading) {
    return <div className="flex items-center justify-center h-96">Loading calendar...</div>
  }

  return (
    <div className="h-[600px] bg-white rounded-lg shadow p-4">
      <Calendar
        localizer={localizer}
        events={events || []}
        startAccessor="start"
        endAccessor="end"
        eventPropGetter={eventStyleGetter}
        views={['month', 'week', 'day']}
        defaultView="month"
        popup
        style={{ height: '100%' }}
      />
    </div>
  )
}
```

### Phase 5: Leave Request System (Days 11-13)

#### Step 5.1: Leave Request Form (`src/components/leave/LeaveRequestForm.tsx`)
```typescript
"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useLeaveTypes } from "@/hooks/useLeaveTypes"
import { useCreateLeaveRequest } from "@/hooks/useLeaveRequests"

const leaveRequestSchema = z.object({
  leaveTypeId: z.string().min(1, "Leave type is required"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  reason: z.string().optional()
})

type LeaveRequestFormValues = z.infer<typeof leaveRequestSchema>

export function LeaveRequestForm() {
  const { data: leaveTypes } = useLeaveTypes()
  const createLeaveRequest = useCreateLeaveRequest()

  const form = useForm<LeaveRequestFormValues>({
    resolver: zodResolver(leaveRequestSchema),
    defaultValues: {
      leaveTypeId: "",
      startDate: "",
      endDate: "",
      reason: ""
    }
  })

  const onSubmit = async (data: LeaveRequestFormValues) => {
    try {
      await createLeaveRequest.mutateAsync(data)
      form.reset()
    } catch (error) {
      console.error("Failed to create leave request:", error)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="leaveTypeId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Leave Type</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select leave type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {leaveTypes?.map((type) => (
                    <SelectItem key={type.id} value={type.id}>
                      {type.name} ({type.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="startDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Start Date</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="endDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>End Date</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="reason"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Reason (Optional)</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Enter reason for leave..."
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button 
          type="submit" 
          className="w-full"
          disabled={createLeaveRequest.isPending}
        >
          {createLeaveRequest.isPending ? "Submitting..." : "Submit Request"}
        </Button>
      </form>
    </Form>
  )
}
```

### Phase 6: API Implementation (Days 14-16)

#### Step 6.1: Leave Requests API (`src/app/api/leave-requests/route.ts`)
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const createLeaveRequestSchema = z.object({
  leaveTypeId: z.string(),
  startDate: z.string().transform((str) => new Date(str)),
  endDate: z.string().transform((str) => new Date(str)),
  reason: z.string().optional()
})

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const leaveRequests = await prisma.leaveRequest.findMany({
      where: { userId: session.user.id },
      include: {
        leaveType: true,
        reviewer: {
          select: { firstName: true, lastName: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json(leaveRequests)
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch leave requests' }, 
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const validatedData = createLeaveRequestSchema.parse(body)

    // Calculate total days
    const startDate = validatedData.startDate
    const endDate = validatedData.endDate
    const totalDays = Math.ceil(
      (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
    ) + 1

    // Check for conflicts
    const conflicts = await prisma.leaveRequest.findMany({
      where: {
        userId: session.user.id,
        status: { in: ['PENDING', 'APPROVED'] },
        OR: [
          {
            startDate: { lte: endDate },
            endDate: { gte: startDate }
          }
        ]
      }
    })

    if (conflicts.length > 0) {
      return NextResponse.json(
        { error: 'Date conflict with existing leave request' },
        { status: 400 }
      )
    }

    // Check leave balance
    const currentYear = new Date().getFullYear()
    const leaveBalance = await prisma.leaveBalance.findUnique({
      where: {
        userId_leaveTypeId_year: {
          userId: session.user.id,
          leaveTypeId: validatedData.leaveTypeId,
          year: currentYear
        }
      }
    })

    if (!leaveBalance || leaveBalance.remaining < totalDays) {
      return NextResponse.json(
        { error: 'Insufficient leave balance' },
        { status: 400 }
      )
    }

    // Create leave request
    const leaveRequest = await prisma.leaveRequest.create({
      data: {
        userId: session.user.id,
        leaveTypeId: validatedData.leaveTypeId,
        startDate: validatedData.startDate,
        endDate: validatedData.endDate,
        totalDays,
        reason: validatedData.reason,
        status: 'PENDING'
      },
      include: {
        leaveType: true
      }
    })

    // Update pending balance
    await prisma.leaveBalance.update({
      where: {
        userId_leaveTypeId_year: {
          userId: session.user.id,
          leaveTypeId: validatedData.leaveTypeId,
          year: currentYear
        }
      },
      data: {
        pending: { increment: totalDays },
        remaining: { decrement: totalDays }
      }
    })

    return NextResponse.json(leaveRequest, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to create leave request' },
      { status: 500 }
    )
  }
}
```

## 🔧 Key Configuration Files

### Tailwind Config (`tailwind.config.js`)
```javascript
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
        leave: {
          annual: '#3b82f6',
          sick: '#ef4444',
          maternity: '#ec4899',
          personal: '#8b5cf6',
        }
      }
    }
  },
  plugins: [require('@tailwindcss/forms')]
}
```

### Database Seed (`prisma/seed.ts`)
```typescript
import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Create leave types
  const leaveTypes = await Promise.all([
    prisma.leaveType.create({
      data: {
        name: 'Annual Leave',
        code: 'AL',
        annualAllowance: 21,
        carryForward: true,
        maxCarryForward: 5,
        color: '#3b82f6',
        requiresApproval: true
      }
    }),
    prisma.leaveType.create({
      data: {
        name: 'Sick Leave',
        code: 'SL',
        annualAllowance: 14,
        carryForward: false,
        color: '#ef4444',
        requiresApproval: false
      }
    }),
    prisma.leaveType.create({
      data: {
        name: 'Maternity Leave',
        code: 'ML',
        annualAllowance: 90,
        carryForward: false,
        color: '#ec4899',
        requiresApproval: true
      }
    })
  ])

  // Create admin user
  const adminPassword = await hash('admin123', 10)
  const admin = await prisma.user.create({
    data: {
      email: 'admin@company.com',
      firstName: 'Admin',
      lastName: 'User',
      employeeId: 'EMP001',
      department: 'HR',
      position: 'HR Manager',
      hireDate: new Date('2020-01-01'),
      role: 'ADMIN',
      password: adminPassword
    }
  })

  console.log('Seed data created successfully')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
```

## 🌲 Git Best Practices

### Commit Often and Early
To maintain a clean and trackable development history, developers should follow these Git practices:

1. **Frequent Commits**: Make small, focused commits as you complete logical units of work
   - Commit after implementing a single feature or fixing a specific bug
   - Aim for commits that can be easily described in a single sentence
   - Don't wait until a large feature is completely finished

2. **Meaningful Commit Messages**: Write clear, descriptive commit messages
   - Use the format: `type: Brief description of changes`
   - Types include: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`
   - Capitalize the first letter and don't end with a period
   - Example: `feat: Add leave balance display component`

3. **Branch Strategy**: Use feature branches for all development work
   - Create a new branch for each feature or bug fix
   - Branch naming convention: `feature/description` or `fix/description`
   - Example: `feature/leave-balance-card` or `fix/calendar-filter-bug`

4. **Regular Syncing**: Keep your branch up-to-date with master
   - Regularly pull changes from master to avoid large merge conflicts
   - Use `git rebase master` to keep a linear history when appropriate

5. **Atomic Commits**: Each commit should represent a single, complete change
   - A commit should not break the application if reverted
   - Related changes should be in the same commit
   - Unrelated changes should be in separate commits

6. **Code Review Ready**: Ensure your commits are review-friendly
   - Keep commits small enough to be easily reviewed
   - Include relevant context in commit messages
   - Reference issue numbers or task IDs when applicable

### Example Workflow
```bash
# Start a new feature
git checkout -b feature/leave-balance-calculations

# Make changes and commit frequently
git add src/components/LeaveBalanceCalculator.tsx
git commit -m "feat: Create LeaveBalanceCalculator component"

git add src/hooks/useLeaveBalanceCalculations.ts
git commit -m "feat: Add useLeaveBalanceCalculations hook"

# Keep branch updated with master
git fetch origin
git rebase origin/master

# Push changes for review
git push origin feature/leave-balance-calculations
```

Following these practices will ensure a clean, traceable history that makes collaboration easier and debugging simpler.

## 🧪 Testing Strategy

### Unit Tests Example (`__tests__/components/LeaveRequestForm.test.tsx`)
```typescript
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { LeaveRequestForm } from '@/components/leave/LeaveRequestForm'

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  })

describe('LeaveRequestForm', () => {
  it('should validate required fields', async () => {
    const queryClient = createTestQueryClient()
    
    render(
      <QueryClientProvider client={queryClient}>
        <LeaveRequestForm />
      </QueryClientProvider>
    )

    const submitButton = screen.getByRole('button', { name: /submit/i })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/leave type is required/i)).toBeInTheDocument()
      expect(screen.getByText(/start date is required/i)).toBeInTheDocument()
    })
  })
})
```

## 📦 Deployment Checklist

1. **Environment Setup**
   - [ ] Production database configured
   - [ ] Environment variables set
   - [ ] NextAuth secret generated

2. **Database Migration**
   - [ ] Run `npx prisma migrate deploy`
   - [ ] Run `npx prisma db seed`

3. **Vercel Deployment**
   - [ ] Connect GitHub repository
   - [ ] Configure environment variables
   - [ ] Deploy application

4. **Post-Deployment Testing**
   - [ ] Test authentication flow
   - [ ] Verify calendar functionality
   - [ ] Test leave request creation
   - [ ] Verify approval workflow

## 🎯 Success Criteria

- ✅ Employees can view team calendar
- ✅ Leave requests can be submitted and tracked
- ✅ Supervisors can approve/reject requests
- ✅ Leave balances are accurately maintained
- ✅ Role-based access control works
- ✅ Responsive design across devices
- ✅ All major user flows tested

This implementation plan provides a structured approach to building the Team Scheduler application with clear milestones and deliverables.