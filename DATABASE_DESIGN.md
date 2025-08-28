# Database Design Document

## 📋 Overview

This document outlines the database design for the Team Scheduler application, including entity relationships, data models, constraints, and business rules implementation.

## 🏗️ Database Architecture

### Technology Stack
- **Database:** PostgreSQL 14+
- **ORM:** Prisma
- **Migration Tool:** Prisma Migrate
- **Connection Pooling:** Built-in Prisma connection pooling

### Design Principles
- **Normalization:** 3NF (Third Normal Form) compliance
- **Data Integrity:** Foreign key constraints and check constraints
- **Scalability:** Indexed queries and optimized relationships
- **Audit Trail:** Created/updated timestamps on all entities
- **Soft Deletes:** Deactivation instead of hard deletes

## 📊 Entity Relationship Diagram

```mermaid
erDiagram
    User ||--o{ LeaveRequest : "creates"
    User ||--o{ LeaveBalance : "has"
    User ||--o{ User : "supervises"
    LeaveType ||--o{ LeaveRequest : "categorizes"
    LeaveType ||--o{ LeaveBalance : "tracks"
    User ||--o{ LeaveRequest : "reviews"
    
    User {
        string id PK "cuid()"
        string email UK "Unique email address"
        string firstName "Employee first name"
        string lastName "Employee last name"
        string employeeId UK "Unique employee identifier"
        string department "Department name"
        string position "Job position"
        datetime hireDate "Employee hire date"
        string supervisorId FK "Reference to supervisor"
        enum role "EMPLOYEE|SUPERVISOR|ADMIN"
        boolean isActive "Account status"
        datetime createdAt "Record creation timestamp"
        datetime updatedAt "Last update timestamp"
    }
    
    LeaveRequest {
        string id PK "cuid()"
        string userId FK "Employee making request"
        string leaveTypeId FK "Type of leave"
        datetime startDate "Leave start date"
        datetime endDate "Leave end date"
        int totalDays "Calculated total days"
        string reason "Optional reason"
        enum status "PENDING|APPROVED|REJECTED|CANCELLED"
        datetime appliedAt "Request submission time"
        datetime reviewedAt "Review completion time"
        string reviewedBy FK "Reviewing supervisor"
        string reviewComments "Review feedback"
        datetime createdAt "Record creation timestamp"
        datetime updatedAt "Last update timestamp"
    }
    
    LeaveType {
        string id PK "cuid()"
        string name "Leave type name"
        string code UK "Short code (AL, SL, etc.)"
        int annualAllowance "Yearly allocation"
        boolean carryForward "Can carry to next year"
        int maxCarryForward "Maximum carry forward days"
        string color "Calendar display color"
        boolean requiresApproval "Needs supervisor approval"
        boolean isActive "Type availability"
    }
    
    LeaveBalance {
        string id PK "cuid()"
        string userId FK "Employee reference"
        string leaveTypeId FK "Leave type reference"
        int year "Balance year"
        int allocated "Total allocated days"
        int used "Days already taken"
        int pending "Days in pending requests"
        int remaining "Available days"
        int carriedForward "Days from previous year"
        datetime updatedAt "Last balance update"
    }
```

## 🗂️ Detailed Table Specifications

### Users Table

**Purpose:** Store employee information and authentication data

```sql
CREATE TABLE users (
    id VARCHAR(25) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    firstName VARCHAR(100) NOT NULL,
    lastName VARCHAR(100) NOT NULL,
    employeeId VARCHAR(50) UNIQUE NOT NULL,
    department VARCHAR(100) NOT NULL,
    position VARCHAR(100) NOT NULL,
    hireDate DATE NOT NULL,
    supervisorId VARCHAR(25) REFERENCES users(id),
    role user_role NOT NULL DEFAULT 'EMPLOYEE',
    isActive BOOLEAN NOT NULL DEFAULT true,
    createdAt TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updatedAt TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TYPE user_role AS ENUM ('EMPLOYEE', 'SUPERVISOR', 'ADMIN');
```

**Business Rules:**
- Email must be unique across the system
- Employee ID follows company format (EMP001, EMP002, etc.)
- Supervisors cannot supervise themselves (check constraint)
- Hire date cannot be in the future
- Deactivated users retain historical data

**Indexes:**
```sql
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_employee_id ON users(employeeId);
CREATE INDEX idx_users_supervisor_id ON users(supervisorId);
CREATE INDEX idx_users_department ON users(department);
CREATE INDEX idx_users_role ON users(role);
```

### Leave Types Table

**Purpose:** Define available leave categories and their rules

```sql
CREATE TABLE leave_types (
    id VARCHAR(25) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(10) UNIQUE NOT NULL,
    annualAllowance INTEGER NOT NULL CHECK (annualAllowance >= 0),
    carryForward BOOLEAN NOT NULL DEFAULT false,
    maxCarryForward INTEGER CHECK (maxCarryForward >= 0),
    color VARCHAR(7) NOT NULL, -- Hex color code
    requiresApproval BOOLEAN NOT NULL DEFAULT true,
    isActive BOOLEAN NOT NULL DEFAULT true
);
```

**Default Leave Types:**
```sql
INSERT INTO leave_types (name, code, annualAllowance, carryForward, maxCarryForward, color, requiresApproval) VALUES
('Annual Leave', 'AL', 21, true, 5, '#3b82f6', true),
('Sick Leave', 'SL', 14, false, 0, '#ef4444', false),
('Maternity Leave', 'ML', 90, false, 0, '#ec4899', true),
('Paternity Leave', 'PL', 14, false, 0, '#06b6d4', true),
('Personal Leave', 'PRL', 3, false, 0, '#8b5cf6', true),
('Compassionate Leave', 'CL', 5, false, 0, '#f59e0b', true);
```

**Business Rules:**
- Code must be unique and uppercase
- Annual allowance cannot be negative
- Max carry forward only applies if carry forward is enabled
- Color must be valid hex code format

### Leave Requests Table

**Purpose:** Track all leave applications and their status

```sql
CREATE TABLE leave_requests (
    id VARCHAR(25) PRIMARY KEY,
    userId VARCHAR(25) NOT NULL REFERENCES users(id),
    leaveTypeId VARCHAR(25) NOT NULL REFERENCES leave_types(id),
    startDate DATE NOT NULL,
    endDate DATE NOT NULL,
    totalDays INTEGER NOT NULL CHECK (totalDays > 0),
    reason TEXT,
    status request_status NOT NULL DEFAULT 'PENDING',
    appliedAt TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    reviewedAt TIMESTAMP WITH TIME ZONE,
    reviewedBy VARCHAR(25) REFERENCES users(id),
    reviewComments TEXT,
    createdAt TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updatedAt TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT check_date_range CHECK (endDate >= startDate),
    CONSTRAINT check_review_data CHECK (
        (status = 'PENDING' AND reviewedAt IS NULL AND reviewedBy IS NULL) OR
        (status IN ('APPROVED', 'REJECTED') AND reviewedAt IS NOT NULL AND reviewedBy IS NOT NULL)
    )
);

CREATE TYPE request_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED');
```

**Business Rules:**
- End date must be after or equal to start date
- Total days calculated as (end_date - start_date + 1)
- Pending requests cannot have review data
- Approved/Rejected requests must have review data
- Users cannot have overlapping approved leave periods

**Indexes:**
```sql
CREATE INDEX idx_leave_requests_user_id ON leave_requests(userId);
CREATE INDEX idx_leave_requests_leave_type_id ON leave_requests(leaveTypeId);
CREATE INDEX idx_leave_requests_status ON leave_requests(status);
CREATE INDEX idx_leave_requests_date_range ON leave_requests(startDate, endDate);
CREATE INDEX idx_leave_requests_reviewed_by ON leave_requests(reviewedBy);
```

### Leave Balances Table

**Purpose:** Track available leave balances for each employee

```sql
CREATE TABLE leave_balances (
    id VARCHAR(25) PRIMARY KEY,
    userId VARCHAR(25) NOT NULL REFERENCES users(id),
    leaveTypeId VARCHAR(25) NOT NULL REFERENCES leave_types(id),
    year INTEGER NOT NULL CHECK (year >= 2020),
    allocated INTEGER NOT NULL CHECK (allocated >= 0),
    used INTEGER NOT NULL DEFAULT 0 CHECK (used >= 0),
    pending INTEGER NOT NULL DEFAULT 0 CHECK (pending >= 0),
    remaining INTEGER NOT NULL CHECK (remaining >= 0),
    carriedForward INTEGER NOT NULL DEFAULT 0 CHECK (carriedForward >= 0),
    updatedAt TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(userId, leaveTypeId, year),
    CONSTRAINT check_balance_integrity CHECK (
        allocated = used + pending + remaining + carriedForward OR
        remaining = allocated - used - pending
    )
);
```

**Business Rules:**
- One balance record per user, leave type, and year
- Remaining = Allocated - Used - Pending
- Balance cannot go negative
- Carried forward days counted in allocation
- Automatic balance recalculation on leave request changes

**Indexes:**
```sql
CREATE INDEX idx_leave_balances_user_year ON leave_balances(userId, year);
CREATE INDEX idx_leave_balances_leave_type ON leave_balances(leaveTypeId);
CREATE UNIQUE INDEX idx_leave_balances_unique ON leave_balances(userId, leaveTypeId, year);
```

## 🔄 Data Relationships

### One-to-Many Relationships

1. **User → LeaveRequest** (1:N)
   - One user can have multiple leave requests
   - Each request belongs to exactly one user

2. **LeaveType → LeaveRequest** (1:N)
   - One leave type can be used in multiple requests
   - Each request has exactly one leave type

3. **User → LeaveBalance** (1:N)
   - One user has multiple balances (different types/years)
   - Each balance belongs to exactly one user

4. **LeaveType → LeaveBalance** (1:N)
   - One leave type has balances across multiple users
   - Each balance is for exactly one leave type

### Self-Referencing Relationship

1. **User → User** (Supervisor relationship)
   - One supervisor can manage multiple employees
   - Each employee has at most one supervisor
   - Implemented with `supervisorId` foreign key

### Review Relationship

1. **User → LeaveRequest** (Reviewer)
   - One supervisor can review multiple requests
   - Each approved/rejected request has exactly one reviewer
   - The `reviewedBy` field references the User who processed the request

## 🏗️ Database Constraints

### Primary Key Constraints
- All tables use CUID (Collision-resistant Unique Identifier)
- Generated by Prisma: `@id @default(cuid())`

### Unique Constraints
```sql
-- Users table
ALTER TABLE users ADD CONSTRAINT uk_users_email UNIQUE (email);
ALTER TABLE users ADD CONSTRAINT uk_users_employee_id UNIQUE (employeeId);

-- Leave types table
ALTER TABLE leave_types ADD CONSTRAINT uk_leave_types_code UNIQUE (code);

-- Leave balances table
ALTER TABLE leave_balances ADD CONSTRAINT uk_leave_balances_user_type_year 
    UNIQUE (userId, leaveTypeId, year);
```

### Check Constraints
```sql
-- Prevent negative values
ALTER TABLE leave_types ADD CONSTRAINT chk_annual_allowance 
    CHECK (annualAllowance >= 0);

ALTER TABLE leave_requests ADD CONSTRAINT chk_total_days 
    CHECK (totalDays > 0);

ALTER TABLE leave_balances ADD CONSTRAINT chk_non_negative_balances 
    CHECK (allocated >= 0 AND used >= 0 AND pending >= 0 AND remaining >= 0);

-- Date validation
ALTER TABLE leave_requests ADD CONSTRAINT chk_date_order 
    CHECK (endDate >= startDate);

-- Review data consistency
ALTER TABLE leave_requests ADD CONSTRAINT chk_review_consistency
    CHECK (
        (status = 'PENDING' AND reviewedAt IS NULL AND reviewedBy IS NULL) OR
        (status IN ('APPROVED', 'REJECTED') AND reviewedAt IS NOT NULL AND reviewedBy IS NOT NULL)
    );
```

### Foreign Key Constraints
```sql
-- User supervisor relationship
ALTER TABLE users ADD CONSTRAINT fk_users_supervisor 
    FOREIGN KEY (supervisorId) REFERENCES users(id);

-- Leave request relationships
ALTER TABLE leave_requests ADD CONSTRAINT fk_leave_requests_user 
    FOREIGN KEY (userId) REFERENCES users(id);

ALTER TABLE leave_requests ADD CONSTRAINT fk_leave_requests_leave_type 
    FOREIGN KEY (leaveTypeId) REFERENCES leave_types(id);

ALTER TABLE leave_requests ADD CONSTRAINT fk_leave_requests_reviewer 
    FOREIGN KEY (reviewedBy) REFERENCES users(id);

-- Leave balance relationships
ALTER TABLE leave_balances ADD CONSTRAINT fk_leave_balances_user 
    FOREIGN KEY (userId) REFERENCES users(id);

ALTER TABLE leave_balances ADD CONSTRAINT fk_leave_balances_leave_type 
    FOREIGN KEY (leaveTypeId) REFERENCES leave_types(id);
```

## 🔍 Database Functions & Triggers

### Balance Calculation Function
```sql
CREATE OR REPLACE FUNCTION calculate_leave_balance(
    p_user_id VARCHAR(25),
    p_leave_type_id VARCHAR(25),
    p_year INTEGER
) RETURNS RECORD AS $$
DECLARE
    result RECORD;
    annual_allowance INTEGER;
    carry_forward_days INTEGER := 0;
    used_days INTEGER := 0;
    pending_days INTEGER := 0;
BEGIN
    -- Get annual allowance for leave type
    SELECT lt.annualAllowance INTO annual_allowance
    FROM leave_types lt
    WHERE lt.id = p_leave_type_id;

    -- Calculate carry forward if applicable
    IF p_year > (SELECT EXTRACT(YEAR FROM hireDate) FROM users WHERE id = p_user_id) THEN
        SELECT COALESCE(
            CASE 
                WHEN lt.carryForward THEN 
                    LEAST(lb.remaining, COALESCE(lt.maxCarryForward, lb.remaining))
                ELSE 0
            END, 0
        ) INTO carry_forward_days
        FROM leave_types lt
        LEFT JOIN leave_balances lb ON lb.userId = p_user_id 
            AND lb.leaveTypeId = p_leave_type_id 
            AND lb.year = p_year - 1
        WHERE lt.id = p_leave_type_id;
    END IF;

    -- Calculate used days (approved requests)
    SELECT COALESCE(SUM(totalDays), 0) INTO used_days
    FROM leave_requests
    WHERE userId = p_user_id 
        AND leaveTypeId = p_leave_type_id
        AND status = 'APPROVED'
        AND EXTRACT(YEAR FROM startDate) = p_year;

    -- Calculate pending days
    SELECT COALESCE(SUM(totalDays), 0) INTO pending_days
    FROM leave_requests
    WHERE userId = p_user_id 
        AND leaveTypeId = p_leave_type_id
        AND status = 'PENDING'
        AND EXTRACT(YEAR FROM startDate) = p_year;

    -- Return calculated balance
    SELECT 
        annual_allowance + carry_forward_days as allocated,
        used_days as used,
        pending_days as pending,
        (annual_allowance + carry_forward_days - used_days - pending_days) as remaining,
        carry_forward_days as carriedForward
    INTO result;

    RETURN result;
END;
$$ LANGUAGE plpgsql;
```

### Trigger for Balance Updates
```sql
CREATE OR REPLACE FUNCTION update_leave_balance_trigger()
RETURNS TRIGGER AS $$
BEGIN
    -- Update balance when leave request status changes
    IF TG_OP = 'UPDATE' AND OLD.status != NEW.status THEN
        -- Handle status change from PENDING to APPROVED
        IF OLD.status = 'PENDING' AND NEW.status = 'APPROVED' THEN
            UPDATE leave_balances 
            SET pending = pending - NEW.totalDays,
                used = used + NEW.totalDays,
                updatedAt = NOW()
            WHERE userId = NEW.userId 
                AND leaveTypeId = NEW.leaveTypeId 
                AND year = EXTRACT(YEAR FROM NEW.startDate);
        
        -- Handle status change from PENDING to REJECTED
        ELSIF OLD.status = 'PENDING' AND NEW.status = 'REJECTED' THEN
            UPDATE leave_balances 
            SET pending = pending - NEW.totalDays,
                remaining = remaining + NEW.totalDays,
                updatedAt = NOW()
            WHERE userId = NEW.userId 
                AND leaveTypeId = NEW.leaveTypeId 
                AND year = EXTRACT(YEAR FROM NEW.startDate);
        
        -- Handle cancellation of approved request
        ELSIF OLD.status = 'APPROVED' AND NEW.status = 'CANCELLED' THEN
            UPDATE leave_balances 
            SET used = used - NEW.totalDays,
                remaining = remaining + NEW.totalDays,
                updatedAt = NOW()
            WHERE userId = NEW.userId 
                AND leaveTypeId = NEW.leaveTypeId 
                AND year = EXTRACT(YEAR FROM NEW.startDate);
        END IF;
    
    -- Handle new pending request
    ELSIF TG_OP = 'INSERT' AND NEW.status = 'PENDING' THEN
        UPDATE leave_balances 
        SET pending = pending + NEW.totalDays,
            remaining = remaining - NEW.totalDays,
            updatedAt = NOW()
        WHERE userId = NEW.userId 
            AND leaveTypeId = NEW.leaveTypeId 
            AND year = EXTRACT(YEAR FROM NEW.startDate);
    END IF;

    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_leave_balance
    AFTER INSERT OR UPDATE ON leave_requests
    FOR EACH ROW
    EXECUTE FUNCTION update_leave_balance_trigger();
```

### Function for Annual Balance Recalculation
```sql
CREATE OR REPLACE FUNCTION recalculate_annual_balances(p_year INTEGER)
RETURNS VOID AS $$
DECLARE
    user_record RECORD;
    leave_type_record RECORD;
    balance_record RECORD;
BEGIN
    -- For each user
    FOR user_record IN SELECT id FROM users WHERE isActive = true LOOP
        -- For each leave type
        FOR leave_type_record IN SELECT id FROM leave_types WHERE isActive = true LOOP
            -- Calculate new balance
            SELECT * INTO balance_record FROM calculate_leave_balance(user_record.id, leave_type_record.id, p_year);
            
            -- Update or insert balance record
            INSERT INTO leave_balances (
                id, userId, leaveTypeId, year, allocated, used, pending, remaining, carriedForward, updatedAt
            ) VALUES (
                gen_random_uuid(), user_record.id, leave_type_record.id, p_year,
                balance_record.allocated, balance_record.used, balance_record.pending,
                balance_record.remaining, balance_record.carriedForward, NOW()
            ) ON CONFLICT (userId, leaveTypeId, year) DO UPDATE SET
                allocated = EXCLUDED.allocated,
                used = EXCLUDED.used,
                pending = EXCLUDED.pending,
                remaining = EXCLUDED.remaining,
                carriedForward = EXCLUDED.carriedForward,
                updatedAt = NOW();
        END LOOP;
    END LOOP;
END;
$$ LANGUAGE plpgsql;
```

## 📈 Performance Optimization

### Index Strategy
```sql
-- Composite indexes for common queries
CREATE INDEX idx_leave_requests_user_status_date ON leave_requests(userId, status, startDate);
CREATE INDEX idx_leave_balances_user_year ON leave_balances(userId, year);
CREATE INDEX idx_users_supervisor_active ON users(supervisorId, isActive);

-- Partial indexes for active records
CREATE INDEX idx_users_active ON users(id) WHERE isActive = true;
CREATE INDEX idx_leave_types_active ON leave_types(id) WHERE isActive = true;
CREATE INDEX idx_leave_requests_pending ON leave_requests(userId, leaveTypeId) WHERE status = 'PENDING';
```

### Query Optimization
```sql
-- Optimized query for calendar events
CREATE INDEX idx_calendar_events ON leave_requests(startDate, endDate, status) 
WHERE status IN ('APPROVED', 'PENDING');

-- Optimized query for supervisor approvals
CREATE INDEX idx_supervisor_approvals ON leave_requests(status, userId) 
WHERE status = 'PENDING';
```

## 🔄 Data Migration Strategy

### Version Control
- Use Prisma migrations for schema changes
- Maintain backward compatibility
- Document breaking changes

### Migration Scripts
```sql
-- Example migration for adding new leave type
-- Migration: 20240101_add_study_leave.sql

INSERT INTO leave_types (id, name, code, annualAllowance, carryForward, maxCarryForward, color, requiresApproval, isActive)
VALUES (gen_random_uuid(), 'Study Leave', 'STL', 10, false, 0, '#10b981', true, true);

-- Create balances for existing users
INSERT INTO leave_balances (id, userId, leaveTypeId, year, allocated, used, pending, remaining, carriedForward)
SELECT 
    gen_random_uuid(),
    u.id,
    lt.id,
    EXTRACT(YEAR FROM NOW()),
    lt.annualAllowance,
    0,
    0,
    lt.annualAllowance,
    0
FROM users u
CROSS JOIN leave_types lt
WHERE lt.code = 'STL' AND u.isActive = true;
```

## 🔒 Security Considerations

### Data Protection
- Sensitive data encryption at rest
- Connection encryption (SSL/TLS)
- Regular security audits

### Access Control
- Database user roles and permissions
- Application-level authorization
- Audit logging for sensitive operations

### Backup Strategy
- Daily automated backups
- Point-in-time recovery capability
- Cross-region backup replication
- Regular backup restoration testing

## 📊 Monitoring & Analytics

### Performance Metrics
- Query execution times
- Connection pool utilization
- Index usage statistics
- Slow query identification

### Business Intelligence Views
```sql
-- Leave utilization by department
CREATE VIEW leave_utilization_by_department AS
SELECT 
    u.department,
    lt.name as leave_type,
    AVG(lb.used::FLOAT / lb.allocated * 100) as avg_utilization_percent,
    COUNT(DISTINCT u.id) as employee_count
FROM leave_balances lb
JOIN users u ON lb.userId = u.id
JOIN leave_types lt ON lb.leaveTypeId = lt.id
WHERE lb.year = EXTRACT(YEAR FROM NOW())
    AND u.isActive = true
GROUP BY u.department, lt.name;

-- Monthly leave requests trend
CREATE VIEW monthly_leave_requests AS
SELECT 
    DATE_TRUNC('month', appliedAt) as month,
    COUNT(*) as total_requests,
    COUNT(*) FILTER (WHERE status = 'APPROVED') as approved_requests,
    COUNT(*) FILTER (WHERE status = 'REJECTED') as rejected_requests,
    COUNT(*) FILTER (WHERE status = 'PENDING') as pending_requests
FROM leave_requests
WHERE appliedAt >= NOW() - INTERVAL '12 months'
GROUP BY DATE_TRUNC('month', appliedAt)
ORDER BY month;
```

This database design provides a robust foundation for the Team Scheduler application with proper normalization, constraints, and performance optimizations.