import { PrismaClient, RequestStatus } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create leave types
  console.log('Creating leave types...')
  const leaveTypes = await Promise.all([
    prisma.leaveType.upsert({
      where: { code: 'AL' },
      update: {},
      create: {
        name: 'Annual Leave',
        code: 'AL',
        annualAllowance: 21,
        carryForward: true,
        maxCarryForward: 5,
        color: '#3b82f6',
        requiresApproval: true
      }
    }),
    prisma.leaveType.upsert({
      where: { code: 'SL' },
      update: {},
      create: {
        name: 'Sick Leave',
        code: 'SL',
        annualAllowance: 14,
        carryForward: false,
        color: '#ef4444',
        requiresApproval: false
      }
    }),
    prisma.leaveType.upsert({
      where: { code: 'ML' },
      update: {},
      create: {
        name: 'Maternity Leave',
        code: 'ML',
        annualAllowance: 90,
        carryForward: false,
        color: '#ec4899',
        requiresApproval: true
      }
    }),
    prisma.leaveType.upsert({
      where: { code: 'PL' },
      update: {},
      create: {
        name: 'Paternity Leave',
        code: 'PL',
        annualAllowance: 14,
        carryForward: false,
        color: '#06b6d4',
        requiresApproval: true
      }
    }),
    prisma.leaveType.upsert({
      where: { code: 'PRL' },
      update: {},
      create: {
        name: 'Personal Leave',
        code: 'PRL',
        annualAllowance: 3,
        carryForward: false,
        color: '#8b5cf6',
        requiresApproval: true
      }
    }),
    prisma.leaveType.upsert({
      where: { code: 'CL' },
      update: {},
      create: {
        name: 'Compassionate Leave',
        code: 'CL',
        annualAllowance: 5,
        carryForward: false,
        color: '#f59e0b',
        requiresApproval: true
      }
    })
  ])

  console.log(`✅ Created ${leaveTypes.length} leave types`)

  // Create users
  console.log('Creating users...')
  
  // Admin user
  const adminPassword = await hash('admin123', 10)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@company.com' },
    update: {},
    create: {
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

  // Supervisor
  const supervisorPassword = await hash('supervisor123', 10)
  const supervisor = await prisma.user.upsert({
    where: { email: 'supervisor@company.com' },
    update: {},
    create: {
      email: 'supervisor@company.com',
      firstName: 'John',
      lastName: 'Manager',
      employeeId: 'EMP002',
      department: 'Engineering',
      position: 'Engineering Manager',
      hireDate: new Date('2020-06-01'),
      role: 'SUPERVISOR',
      password: supervisorPassword
    }
  })

  // Regular employees
  const employeePassword = await hash('employee123', 10)
  const employees = []
  
  const employeeData = [
    { firstName: 'Alice', lastName: 'Johnson', department: 'Engineering', position: 'Senior Developer' },
    { firstName: 'Bob', lastName: 'Smith', department: 'Engineering', position: 'Frontend Developer' },
    { firstName: 'Carol', lastName: 'Davis', department: 'Engineering', position: 'Backend Developer' },
    { firstName: 'David', lastName: 'Wilson', department: 'Design', position: 'UI/UX Designer' },
    { firstName: 'Eve', lastName: 'Brown', department: 'Design', position: 'Graphic Designer' },
    { firstName: 'Frank', lastName: 'Miller', department: 'Marketing', position: 'Marketing Specialist' },
    { firstName: 'Grace', lastName: 'Taylor', department: 'Marketing', position: 'Content Writer' },
    { firstName: 'Henry', lastName: 'Anderson', department: 'Sales', position: 'Sales Representative' },
    { firstName: 'Ivy', lastName: 'Thomas', department: 'Sales', position: 'Account Manager' },
    { firstName: 'Jack', lastName: 'White', department: 'Finance', position: 'Financial Analyst' },
  ]

  for (let i = 0; i < employeeData.length; i++) {
    const emp = employeeData[i]
    const employee = await prisma.user.upsert({
      where: { email: `${emp.firstName.toLowerCase()}.${emp.lastName.toLowerCase()}@company.com` },
      update: {},
      create: {
        email: `${emp.firstName.toLowerCase()}.${emp.lastName.toLowerCase()}@company.com`,
        firstName: emp.firstName,
        lastName: emp.lastName,
        employeeId: `EMP${String(i + 3).padStart(3, '0')}`,
        department: emp.department,
        position: emp.position,
        hireDate: new Date(2021, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
        role: 'EMPLOYEE',
        supervisorId: emp.department === 'Engineering' ? supervisor.id : admin.id,
        password: employeePassword
      }
    })
    employees.push(employee)
  }

  console.log(`✅ Created ${employees.length + 2} users (admin, supervisor, employees)`)

  // Create leave balances for current year
  console.log('Creating leave balances...')
  const currentYear = new Date().getFullYear()
  const allUsers = [admin, supervisor, ...employees]
  
  for (const user of allUsers) {
    for (const leaveType of leaveTypes) {
      await prisma.leaveBalance.upsert({
        where: {
          userId_leaveTypeId_year: {
            userId: user.id,
            leaveTypeId: leaveType.id,
            year: currentYear
          }
        },
        update: {},
        create: {
          userId: user.id,
          leaveTypeId: leaveType.id,
          year: currentYear,
          allocated: leaveType.annualAllowance,
          used: 0,
          pending: 0,
          remaining: leaveType.annualAllowance,
          carriedForward: 0
        }
      })
    }
  }

  console.log(`✅ Created leave balances for all users`)

  // Create some sample leave requests
  console.log('Creating sample leave requests...')
  const sampleRequests = [
    {
      userId: employees[0].id,
      leaveTypeId: leaveTypes[0].id, // Annual Leave
      startDate: new Date(currentYear, 11, 23), // Dec 23
      endDate: new Date(currentYear, 11, 30), // Dec 30
      totalDays: 6,
      reason: 'Christmas holidays',
      status: RequestStatus.PENDING
    },
    {
      userId: employees[1].id,
      leaveTypeId: leaveTypes[0].id, // Annual Leave
      startDate: new Date(currentYear, 10, 15), // Nov 15
      endDate: new Date(currentYear, 10, 17), // Nov 17
      totalDays: 3,
      reason: 'Long weekend trip',
      status: RequestStatus.APPROVED,
      reviewedBy: supervisor.id,
      reviewedAt: new Date()
    }
  ]

  for (const request of sampleRequests) {
    await prisma.leaveRequest.create({
      data: request
    })
  }

  console.log(`✅ Created ${sampleRequests.length} sample leave requests`)
  console.log('🎉 Database seeding completed!')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })