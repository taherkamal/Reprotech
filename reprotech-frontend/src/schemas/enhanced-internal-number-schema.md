# Enhanced Internal Number Database Schema (Branch & Role-Based)

## Overview
This document outlines the enhanced database schema for the Internal Number Manager system with branch and role-based assignment capabilities.

## Core Tables

### 1. internal_number_registry
The main table for tracking internal number assignments with branch and role context.

```sql
CREATE TABLE internal_number_registry (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE RESTRICT,
    animal_role VARCHAR(20) NOT NULL CHECK (animal_role IN ('DONOR', 'RECIPIENT', 'SIRE', 'BREEDING', 'OTHER')),
    internal_number VARCHAR(50) NOT NULL,
    assigned_to_animal_id UUID REFERENCES animals(id) ON DELETE SET NULL,
    assigned_date TIMESTAMP WITH TIME ZONE,
    assigned_by VARCHAR(255),
    released_date TIMESTAMP WITH TIME ZONE,
    released_by VARCHAR(255),
    release_reason TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE' CHECK (status IN ('ASSIGNED', 'AVAILABLE', 'RELEASED')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    version INTEGER NOT NULL DEFAULT 1,

    -- Ensure uniqueness within branch + role combination
    CONSTRAINT unique_internal_number_per_branch_role UNIQUE (branch_id, animal_role, internal_number),
    
    -- Ensure only one active assignment per animal per role
    CONSTRAINT unique_animal_assignment_per_role UNIQUE (assigned_to_animal_id, animal_role) 
    WHERE status = 'ASSIGNED' AND assigned_to_animal_id IS NOT NULL
);

-- Indexes for performance
CREATE INDEX idx_internal_number_registry_branch_role ON internal_number_registry(branch_id, animal_role);
CREATE INDEX idx_internal_number_registry_status ON internal_number_registry(status);
CREATE INDEX idx_internal_number_registry_internal_number ON internal_number_registry(internal_number);
CREATE INDEX idx_internal_number_registry_assigned_animal ON internal_number_registry(assigned_to_animal_id);
CREATE INDEX idx_internal_number_registry_assigned_date ON internal_number_registry(assigned_date);
CREATE INDEX idx_internal_number_registry_branch_role_status ON internal_number_registry(branch_id, animal_role, status);
```

### 2. branches
Enhanced branch management table for multi-location support.

```sql
CREATE TABLE branches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(20) NOT NULL UNIQUE,
    description TEXT,
    location VARCHAR(255),
    manager_name VARCHAR(255),
    manager_email VARCHAR(255),
    is_active BOOLEAN NOT NULL DEFAULT true,
    settings JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_branches_code ON branches(code);
CREATE INDEX idx_branches_is_active ON branches(is_active);
CREATE INDEX idx_branches_name ON branches(name);
```

### 3. internal_number_configurations
Configuration for role-specific prefixes and generation rules per branch.

```sql
CREATE TABLE internal_number_configurations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
    animal_role VARCHAR(20) NOT NULL CHECK (animal_role IN ('DONOR', 'RECIPIENT', 'SIRE', 'BREEDING', 'OTHER')),
    prefix VARCHAR(10) NOT NULL,
    year_format VARCHAR(10) NOT NULL DEFAULT 'YYYY',
    serial_format VARCHAR(20) NOT NULL DEFAULT '000',
    start_number INTEGER NOT NULL DEFAULT 1,
    current_max_number INTEGER NOT NULL DEFAULT 0,
    reuse_released BOOLEAN NOT NULL DEFAULT true,
    auto_generate BOOLEAN NOT NULL DEFAULT true,
    max_numbers INTEGER,
    custom_format VARCHAR(100),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    
    -- Ensure one configuration per branch-role combination
    CONSTRAINT unique_branch_role_config UNIQUE (branch_id, animal_role)
);

-- Indexes
CREATE INDEX idx_internal_number_configurations_branch_role ON internal_number_configurations(branch_id, animal_role);
CREATE INDEX idx_internal_number_configurations_is_active ON internal_number_configurations(is_active);
```

### 4. internal_number_reservations
Enhanced reservation system for form completion and batch operations.

```sql
CREATE TABLE internal_number_reservations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
    animal_role VARCHAR(20) NOT NULL CHECK (animal_role IN ('DONOR', 'RECIPIENT', 'SIRE', 'BREEDING', 'OTHER')),
    internal_number VARCHAR(50) NOT NULL,
    reserved_for_animal_id UUID,
    reserved_by VARCHAR(255) NOT NULL,
    session_id VARCHAR(255),
    reserved_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (NOW() + INTERVAL '30 minutes'),
    is_active BOOLEAN NOT NULL DEFAULT true,
    reservation_type VARCHAR(20) NOT NULL DEFAULT 'FORM' CHECK (reservation_type IN ('FORM', 'BULK', 'SYSTEM')),
    metadata JSONB DEFAULT '{}',
    
    -- Ensure uniqueness of reserved numbers
    CONSTRAINT unique_reserved_number UNIQUE (branch_id, animal_role, internal_number) 
    WHERE is_active = true
);

-- Indexes
CREATE INDEX idx_internal_number_reservations_branch_role ON internal_number_reservations(branch_id, animal_role);
CREATE INDEX idx_internal_number_reservations_expires_at ON internal_number_reservations(expires_at);
CREATE INDEX idx_internal_number_reservations_session_id ON internal_number_reservations(session_id);
CREATE INDEX idx_internal_number_reservations_is_active ON internal_number_reservations(is_active);
```

### 5. internal_number_history
Comprehensive audit trail for all internal number operations.

```sql
CREATE TABLE internal_number_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    registry_id UUID NOT NULL REFERENCES internal_number_registry(id) ON DELETE CASCADE,
    action VARCHAR(20) NOT NULL CHECK (action IN ('CREATED', 'ASSIGNED', 'RELEASED', 'MODIFIED', 'DELETED')),
    previous_status VARCHAR(20),
    new_status VARCHAR(20),
    previous_animal_id UUID,
    new_animal_id UUID,
    previous_number VARCHAR(50),
    new_number VARCHAR(50),
    performed_by VARCHAR(255) NOT NULL,
    performed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    reason TEXT,
    notes TEXT,
    metadata JSONB DEFAULT '{}',
    ip_address INET,
    user_agent TEXT
);

-- Indexes
CREATE INDEX idx_internal_number_history_registry_id ON internal_number_history(registry_id);
CREATE INDEX idx_internal_number_history_action ON internal_number_history(action);
CREATE INDEX idx_internal_number_history_performed_at ON internal_number_history(performed_at);
CREATE INDEX idx_internal_number_history_performed_by ON internal_number_history(performed_by);
```

### 6. branch_animal_assignments
Track which animals belong to which branches for role-based numbering.

```sql
CREATE TABLE branch_animal_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
    animal_id UUID NOT NULL REFERENCES animals(id) ON DELETE CASCADE,
    primary_role VARCHAR(20) NOT NULL CHECK (primary_role IN ('DONOR', 'RECIPIENT', 'SIRE', 'BREEDING', 'OTHER')),
    secondary_roles VARCHAR(20)[] DEFAULT '{}',
    assigned_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    assigned_by VARCHAR(255) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    
    -- Ensure one primary assignment per animal
    CONSTRAINT unique_animal_branch_assignment UNIQUE (animal_id) WHERE is_active = true
);

-- Indexes
CREATE INDEX idx_branch_animal_assignments_branch_id ON branch_animal_assignments(branch_id);
CREATE INDEX idx_branch_animal_assignments_animal_id ON branch_animal_assignments(animal_id);
CREATE INDEX idx_branch_animal_assignments_primary_role ON branch_animal_assignments(primary_role);
CREATE INDEX idx_branch_animal_assignments_is_active ON branch_animal_assignments(is_active);
```

## Modified Tables

### animals table enhancements
Add branch context and improve internal number tracking.

```sql
-- Add new columns to existing animals table
ALTER TABLE animals 
ADD COLUMN IF NOT EXISTS primary_branch_id UUID REFERENCES branches(id),
ADD COLUMN IF NOT EXISTS current_internal_numbers JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS internal_number_updated_at TIMESTAMP WITH TIME ZONE;

-- Add indexes
CREATE INDEX idx_animals_primary_branch_id ON animals(primary_branch_id);
CREATE INDEX idx_animals_internal_number_updated_at ON animals(internal_number_updated_at);

-- Add GIN index for JSONB queries
CREATE INDEX idx_animals_current_internal_numbers ON animals USING GIN (current_internal_numbers);
```

## Stored Functions

### Generate Next Internal Number for Branch/Role
```sql
CREATE OR REPLACE FUNCTION generate_next_internal_number(
    p_branch_id UUID,
    p_animal_role VARCHAR(20),
    p_year INTEGER DEFAULT EXTRACT(YEAR FROM NOW())::INTEGER
) RETURNS VARCHAR(50) AS $$
DECLARE
    v_config RECORD;
    v_next_serial INTEGER;
    v_internal_number VARCHAR(50);
    v_released_numbers INTEGER[];
BEGIN
    -- Get configuration for this branch/role
    SELECT * INTO v_config
    FROM internal_number_configurations 
    WHERE branch_id = p_branch_id 
    AND animal_role = p_animal_role 
    AND is_active = true;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'No configuration found for branch % and role %', p_branch_id, p_animal_role;
    END IF;
    
    -- Check for reusable released numbers
    IF v_config.reuse_released THEN
        SELECT array_agg(CAST(SUBSTRING(internal_number FROM '\d+$') AS INTEGER))
        INTO v_released_numbers
        FROM internal_number_registry
        WHERE branch_id = p_branch_id
        AND animal_role = p_animal_role
        AND status = 'RELEASED'
        AND internal_number LIKE v_config.prefix || '-' || p_year || '-%'
        ORDER BY CAST(SUBSTRING(internal_number FROM '\d+$') AS INTEGER);
        
        -- Use the smallest released number if available
        IF array_length(v_released_numbers, 1) > 0 THEN
            v_next_serial := v_released_numbers[1];
            v_internal_number := v_config.prefix || '-' || p_year || '-' || LPAD(v_next_serial::TEXT, length(v_config.serial_format), '0');
            RETURN v_internal_number;
        END IF;
    END IF;
    
    -- Get next available serial number
    SELECT COALESCE(MAX(CAST(SUBSTRING(internal_number FROM '\d+$') AS INTEGER)), v_config.start_number - 1) + 1
    INTO v_next_serial
    FROM internal_number_registry
    WHERE branch_id = p_branch_id
    AND animal_role = p_animal_role
    AND internal_number LIKE v_config.prefix || '-' || p_year || '-%'
    AND status IN ('ASSIGNED', 'AVAILABLE');
    
    -- Check max numbers limit
    IF v_config.max_numbers IS NOT NULL AND v_next_serial > v_config.max_numbers THEN
        RAISE EXCEPTION 'Maximum number limit reached for branch % role %', p_branch_id, p_animal_role;
    END IF;
    
    -- Generate internal number
    v_internal_number := v_config.prefix || '-' || p_year || '-' || LPAD(v_next_serial::TEXT, length(v_config.serial_format), '0');
    
    -- Update current max number
    UPDATE internal_number_configurations 
    SET current_max_number = v_next_serial,
        updated_at = NOW()
    WHERE branch_id = p_branch_id AND animal_role = p_animal_role;
    
    RETURN v_internal_number;
END;
$$ LANGUAGE plpgsql;
```

### Assign Internal Number to Animal
```sql
CREATE OR REPLACE FUNCTION assign_internal_number(
    p_registry_id UUID,
    p_animal_id UUID,
    p_assigned_by VARCHAR(255),
    p_notes TEXT DEFAULT NULL
) RETURNS BOOLEAN AS $$
DECLARE
    v_record RECORD;
BEGIN
    -- Get the registry record
    SELECT * INTO v_record
    FROM internal_number_registry
    WHERE id = p_registry_id AND status = 'AVAILABLE';
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Internal number not available for assignment';
    END IF;
    
    -- Update the registry record
    UPDATE internal_number_registry
    SET status = 'ASSIGNED',
        assigned_to_animal_id = p_animal_id,
        assigned_date = NOW(),
        assigned_by = p_assigned_by,
        notes = COALESCE(p_notes, notes),
        updated_at = NOW(),
        version = version + 1
    WHERE id = p_registry_id;
    
    -- Update animal's current internal numbers
    UPDATE animals
    SET current_internal_numbers = COALESCE(current_internal_numbers, '{}'::JSONB) || 
        JSONB_BUILD_OBJECT(v_record.animal_role, v_record.internal_number),
        internal_number_updated_at = NOW()
    WHERE id = p_animal_id;
    
    -- Log the assignment
    INSERT INTO internal_number_history (
        registry_id, action, previous_status, new_status, 
        new_animal_id, performed_by, notes
    ) VALUES (
        p_registry_id, 'ASSIGNED', 'AVAILABLE', 'ASSIGNED',
        p_animal_id, p_assigned_by, p_notes
    );
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;
```

### Release Internal Number
```sql
CREATE OR REPLACE FUNCTION release_internal_number(
    p_registry_id UUID,
    p_released_by VARCHAR(255),
    p_reason TEXT DEFAULT NULL
) RETURNS BOOLEAN AS $$
DECLARE
    v_record RECORD;
BEGIN
    -- Get the registry record
    SELECT * INTO v_record
    FROM internal_number_registry
    WHERE id = p_registry_id AND status = 'ASSIGNED';
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Internal number not assigned or not found';
    END IF;
    
    -- Update the registry record
    UPDATE internal_number_registry
    SET status = 'RELEASED',
        released_date = NOW(),
        released_by = p_released_by,
        release_reason = p_reason,
        updated_at = NOW(),
        version = version + 1
    WHERE id = p_registry_id;
    
    -- Remove from animal's current internal numbers
    UPDATE animals
    SET current_internal_numbers = current_internal_numbers - v_record.animal_role,
        internal_number_updated_at = NOW()
    WHERE id = v_record.assigned_to_animal_id;
    
    -- Log the release
    INSERT INTO internal_number_history (
        registry_id, action, previous_status, new_status,
        previous_animal_id, performed_by, reason
    ) VALUES (
        p_registry_id, 'RELEASED', 'ASSIGNED', 'RELEASED',
        v_record.assigned_to_animal_id, p_released_by, p_reason
    );
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;
```

### Bulk Number Generation
```sql
CREATE OR REPLACE FUNCTION generate_bulk_internal_numbers(
    p_branch_id UUID,
    p_animal_role VARCHAR(20),
    p_count INTEGER,
    p_year INTEGER DEFAULT EXTRACT(YEAR FROM NOW())::INTEGER,
    p_created_by VARCHAR(255) DEFAULT 'System'
) RETURNS INTEGER AS $$
DECLARE
    v_generated_count INTEGER := 0;
    v_internal_number VARCHAR(50);
    i INTEGER;
BEGIN
    -- Generate the specified number of internal numbers
    FOR i IN 1..p_count LOOP
        BEGIN
            -- Generate next number
            v_internal_number := generate_next_internal_number(p_branch_id, p_animal_role, p_year);
            
            -- Insert into registry
            INSERT INTO internal_number_registry (
                branch_id, animal_role, internal_number, status
            ) VALUES (
                p_branch_id, p_animal_role, v_internal_number, 'AVAILABLE'
            );
            
            v_generated_count := v_generated_count + 1;
        EXCEPTION 
            WHEN OTHERS THEN
                -- Log error and continue
                RAISE WARNING 'Failed to generate number %: %', i, SQLERRM;
        END;
    END LOOP;
    
    RETURN v_generated_count;
END;
$$ LANGUAGE plpgsql;
```

## Views

### Available Numbers Summary
```sql
CREATE VIEW internal_number_availability_summary AS
SELECT 
    b.id as branch_id,
    b.name as branch_name,
    b.code as branch_code,
    inr.animal_role,
    COUNT(*) FILTER (WHERE inr.status = 'ASSIGNED') as assigned_count,
    COUNT(*) FILTER (WHERE inr.status = 'AVAILABLE') as available_count,
    COUNT(*) FILTER (WHERE inr.status = 'RELEASED') as released_count,
    COUNT(*) as total_count,
    ROUND(
        (COUNT(*) FILTER (WHERE inr.status = 'ASSIGNED')::DECIMAL / NULLIF(COUNT(*), 0)) * 100, 2
    ) as utilization_percentage
FROM branches b
LEFT JOIN internal_number_registry inr ON b.id = inr.branch_id
WHERE b.is_active = true
GROUP BY b.id, b.name, b.code, inr.animal_role
ORDER BY b.name, inr.animal_role;
```

### Current Animal Assignments
```sql
CREATE VIEW current_animal_internal_numbers AS
SELECT 
    a.id as animal_id,
    a.name as animal_name,
    a.species,
    b.id as branch_id,
    b.name as branch_name,
    inr.animal_role,
    inr.internal_number,
    inr.assigned_date,
    inr.assigned_by,
    inr.status
FROM animals a
JOIN internal_number_registry inr ON a.id = inr.assigned_to_animal_id
JOIN branches b ON inr.branch_id = b.id
WHERE inr.status = 'ASSIGNED'
ORDER BY b.name, inr.animal_role, inr.internal_number;
```

## Data Migration

### Initial Setup Script
```sql
-- 1. Create default branches
INSERT INTO branches (name, code, description, is_active) VALUES
('Main Branch', 'MAIN', 'Primary breeding facility', true),
('Research Branch', 'RES', 'Research and development facility', true),
('Northern Branch', 'NORTH', 'Northern region operations', true);

-- 2. Create default configurations for each branch/role combination
INSERT INTO internal_number_configurations (branch_id, animal_role, prefix, start_number, reuse_released)
SELECT 
    b.id,
    role.animal_role,
    CASE role.animal_role
        WHEN 'DONOR' THEN 'DNR'
        WHEN 'RECIPIENT' THEN 'RCP'
        WHEN 'SIRE' THEN 'SIR'
        WHEN 'BREEDING' THEN 'BRD'
        WHEN 'OTHER' THEN 'OTH'
    END,
    1,
    true
FROM branches b
CROSS JOIN (
    VALUES ('DONOR'), ('RECIPIENT'), ('SIRE'), ('BREEDING'), ('OTHER')
) AS role(animal_role)
WHERE b.is_active = true;

-- 3. Migrate existing internal numbers (if any)
-- This would be customized based on existing data structure
```

## Performance Optimizations

### Partitioning Strategy
```sql
-- Partition internal_number_history by year for better performance
CREATE TABLE internal_number_history_2025 PARTITION OF internal_number_history
FOR VALUES FROM ('2025-01-01') TO ('2026-01-01');

CREATE TABLE internal_number_history_2026 PARTITION OF internal_number_history
FOR VALUES FROM ('2026-01-01') TO ('2027-01-01');
```

### Cache Tables for Availability Stats
```sql
CREATE TABLE internal_number_stats_cache (
    branch_id UUID,
    animal_role VARCHAR(20),
    assigned_count INTEGER,
    available_count INTEGER,
    released_count INTEGER,
    last_updated TIMESTAMP WITH TIME ZONE,
    PRIMARY KEY (branch_id, animal_role)
);

-- Refresh function
CREATE OR REPLACE FUNCTION refresh_internal_number_stats() RETURNS VOID AS $$
BEGIN
    DELETE FROM internal_number_stats_cache;
    
    INSERT INTO internal_number_stats_cache
    SELECT 
        branch_id,
        animal_role,
        COUNT(*) FILTER (WHERE status = 'ASSIGNED'),
        COUNT(*) FILTER (WHERE status = 'AVAILABLE'),
        COUNT(*) FILTER (WHERE status = 'RELEASED'),
        NOW()
    FROM internal_number_registry
    GROUP BY branch_id, animal_role;
END;
$$ LANGUAGE plpgsql;
```

## API Endpoints

The enhanced schema supports these API endpoints:

### Core Operations
- `GET /api/internal-numbers/branches` - List all branches
- `GET /api/internal-numbers/records` - Get paginated records with filtering
- `POST /api/internal-numbers/generate` - Generate smart internal number
- `POST /api/internal-numbers/bulk-generate` - Generate multiple numbers
- `POST /api/internal-numbers/assign` - Assign number to animal
- `POST /api/internal-numbers/release` - Release number
- `POST /api/internal-numbers/bulk-assign` - Bulk assignment operation

### Analytics & Reporting
- `GET /api/internal-numbers/availability/{branchId}/{role}` - Get availability stats
- `GET /api/internal-numbers/utilization` - Get utilization metrics
- `GET /api/internal-numbers/history/{recordId}` - Get assignment history
- `GET /api/internal-numbers/export` - Export data in various formats

### Management
- `GET /api/internal-numbers/configurations` - Get branch/role configurations
- `PUT /api/internal-numbers/configurations` - Update configurations
- `POST /api/internal-numbers/reserve` - Reserve number for form completion
- `DELETE /api/internal-numbers/reserve/{id}` - Cancel reservation

This enhanced schema provides a robust, scalable foundation for the Internal Number Manager system with comprehensive branch and role-based management capabilities. 