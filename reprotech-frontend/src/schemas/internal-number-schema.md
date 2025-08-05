# Smart Internal Number Database Schema

## Overview
This document outlines the database schema changes needed to support the smart internal number system for the Animal Management Module.

## New Tables

### 1. internal_number_history
Tracks the complete history of internal number assignments and changes.

```sql
CREATE TABLE internal_number_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    animal_id UUID NOT NULL REFERENCES animals(id) ON DELETE CASCADE,
    internal_number VARCHAR(50) NOT NULL,
    previous_internal_number VARCHAR(50),
    assigned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    assigned_by VARCHAR(255) NOT NULL,
    reason TEXT,
    notes TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    ended_at TIMESTAMP WITH TIME ZONE,
    ended_by VARCHAR(255),
    end_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_internal_number_history_animal_id ON internal_number_history(animal_id);
CREATE INDEX idx_internal_number_history_internal_number ON internal_number_history(internal_number);
CREATE INDEX idx_internal_number_history_is_active ON internal_number_history(is_active);
CREATE INDEX idx_internal_number_history_assigned_at ON internal_number_history(assigned_at);

-- Ensure internal numbers are unique across active records
CREATE UNIQUE INDEX idx_internal_number_unique_active 
ON internal_number_history(internal_number) 
WHERE is_active = true;
```

### 2. internal_number_reservations
Temporary reservations for internal numbers during the form filling process.

```sql
CREATE TABLE internal_number_reservations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    internal_number VARCHAR(50) NOT NULL UNIQUE,
    reserved_by VARCHAR(255) NOT NULL,
    session_id VARCHAR(255) NOT NULL,
    reserved_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (NOW() + INTERVAL '30 minutes'),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_internal_number_reservations_internal_number ON internal_number_reservations(internal_number);
CREATE INDEX idx_internal_number_reservations_session_id ON internal_number_reservations(session_id);
CREATE INDEX idx_internal_number_reservations_expires_at ON internal_number_reservations(expires_at);
CREATE INDEX idx_internal_number_reservations_is_active ON internal_number_reservations(is_active);
```

### 3. internal_number_prefixes
Configuration for species-specific prefixes and patterns.

```sql
CREATE TABLE internal_number_prefixes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    species VARCHAR(50) NOT NULL,
    primary_prefix VARCHAR(10) NOT NULL,
    alternative_prefixes JSONB,
    pattern_format VARCHAR(100) NOT NULL DEFAULT '{prefix}-{year}-{serial}',
    serial_start INTEGER NOT NULL DEFAULT 1,
    serial_padding INTEGER NOT NULL DEFAULT 3,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_internal_number_prefixes_species ON internal_number_prefixes(species);
CREATE INDEX idx_internal_number_prefixes_is_active ON internal_number_prefixes(is_active);
CREATE UNIQUE INDEX idx_internal_number_prefixes_species_unique ON internal_number_prefixes(species) WHERE is_active = true;
```

## Modified Tables

### animals table modifications
Add fields to support the current internal number and improve tracking.

```sql
-- Add new columns to existing animals table
ALTER TABLE animals ADD COLUMN IF NOT EXISTS current_internal_number VARCHAR(50);
ALTER TABLE animals ADD COLUMN IF NOT EXISTS internal_number_assigned_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE animals ADD COLUMN IF NOT EXISTS internal_number_assigned_by VARCHAR(255);

-- Add indexes
CREATE INDEX idx_animals_current_internal_number ON animals(current_internal_number);
CREATE UNIQUE INDEX idx_animals_internal_number_unique ON animals(current_internal_number) WHERE current_internal_number IS NOT NULL;
```

## API Endpoints

### Internal Number Management
- `GET /api/animals/internal-numbers` - Get existing internal numbers for collision detection
- `POST /api/animals/internal-numbers/suggest` - Get smart suggestions for internal numbers
- `POST /api/animals/internal-numbers/validate` - Validate internal number format and uniqueness
- `POST /api/animals/internal-numbers/reserve` - Reserve an internal number temporarily
- `DELETE /api/animals/internal-numbers/reserve/{id}` - Cancel a reservation
- `GET /api/animals/internal-numbers/history/{animalId}` - Get internal number history for an animal
- `POST /api/animals/internal-numbers/assign` - Assign internal number to animal
- `PUT /api/animals/internal-numbers/update` - Update/reassign internal number

### Search and Filtering
- `GET /api/animals/search-by-internal-number` - Search animals by internal number pattern
- `GET /api/animals/filter-by-prefix` - Filter animals by internal number prefix

## Data Migration

### Initial Setup
1. Seed the `internal_number_prefixes` table with default configurations
2. Migrate existing internal numbers from animals to `internal_number_history`
3. Update `current_internal_number` fields in animals table

```sql
-- Seed default prefixes
INSERT INTO internal_number_prefixes (species, primary_prefix, alternative_prefixes, pattern_format) VALUES
('BOVINE', 'BV', '["BOV", "CTL"]', '{prefix}-{year}-{serial}'),
('EQUINE', 'EQ', '["HRS", "MRE"]', '{prefix}-{year}-{serial}'),
('CAMEL', 'CML', '["CAM", "DRM"]', '{prefix}-{year}-{serial}'),
('OVINE', 'OV', '["SHP", "EWE"]', '{prefix}-{year}-{serial}'),
('CAPRINE', 'CP', '["GOT", "KID"]', '{prefix}-{year}-{serial}'),
('SWINE', 'SW', '["PIG", "HOG"]', '{prefix}-{year}-{serial}');

-- Migrate existing internal numbers (if any)
INSERT INTO internal_number_history (animal_id, internal_number, assigned_at, assigned_by, reason, is_active)
SELECT id, current_internal_number, COALESCE(internal_number_assigned_at, created_at), 
       COALESCE(internal_number_assigned_by, 'System Migration'), 
       'Migrated from legacy system', true
FROM animals 
WHERE current_internal_number IS NOT NULL;
```

## Stored Procedures

### Generate Next Internal Number
```sql
CREATE OR REPLACE FUNCTION generate_next_internal_number(
    p_species VARCHAR(50),
    p_year INTEGER DEFAULT EXTRACT(YEAR FROM NOW())::INTEGER,
    p_custom_prefix VARCHAR(10) DEFAULT NULL
) RETURNS VARCHAR(50) AS $$
DECLARE
    v_prefix VARCHAR(10);
    v_pattern VARCHAR(100);
    v_serial_start INTEGER;
    v_serial_padding INTEGER;
    v_next_serial INTEGER;
    v_internal_number VARCHAR(50);
BEGIN
    -- Get prefix configuration
    SELECT 
        COALESCE(p_custom_prefix, primary_prefix),
        pattern_format,
        serial_start,
        serial_padding
    INTO v_prefix, v_pattern, v_serial_start, v_serial_padding
    FROM internal_number_prefixes 
    WHERE species = p_species AND is_active = true;
    
    -- Get next serial number
    SELECT COALESCE(MAX(CAST(SUBSTRING(internal_number FROM '\d+$') AS INTEGER)), v_serial_start - 1) + 1
    INTO v_next_serial
    FROM internal_number_history
    WHERE internal_number LIKE v_prefix || '-' || p_year || '-%'
    AND is_active = true;
    
    -- Generate internal number
    v_internal_number := v_prefix || '-' || p_year || '-' || LPAD(v_next_serial::TEXT, v_serial_padding, '0');
    
    RETURN v_internal_number;
END;
$$ LANGUAGE plpgsql;
```

### Cleanup Expired Reservations
```sql
CREATE OR REPLACE FUNCTION cleanup_expired_reservations() RETURNS INTEGER AS $$
DECLARE
    v_deleted_count INTEGER;
BEGIN
    DELETE FROM internal_number_reservations
    WHERE expires_at < NOW() OR is_active = false;
    
    GET DIAGNOSTICS v_deleted_count = ROW_COUNT;
    
    RETURN v_deleted_count;
END;
$$ LANGUAGE plpgsql;

-- Schedule cleanup every 15 minutes
-- (This would be handled by a cron job or similar scheduler)
```

## Constraints and Validations

### Database Constraints
```sql
-- Ensure internal number format is valid
ALTER TABLE internal_number_history ADD CONSTRAINT check_internal_number_format 
CHECK (internal_number ~ '^[A-Z]{2,4}-\d{4}-\d{3,4}(-.*)?$');

-- Ensure only one active internal number per animal
CREATE UNIQUE INDEX idx_animal_active_internal_number 
ON internal_number_history(animal_id) 
WHERE is_active = true;

-- Ensure reservation doesn't exceed 2 hours
ALTER TABLE internal_number_reservations ADD CONSTRAINT check_reservation_duration
CHECK (expires_at <= reserved_at + INTERVAL '2 hours');
```

### Application-Level Validations
- Internal number format validation using regex
- Uniqueness validation across active records
- Species-prefix compatibility validation
- Year range validation (current year ± 1)
- Serial number sequence validation

## Performance Considerations

### Indexing Strategy
- Composite indexes for common query patterns
- Partial indexes for active records only
- Covering indexes for frequently accessed columns

### Query Optimization
- Use of prepared statements for common operations
- Efficient pagination for large result sets
- Proper use of database functions for complex operations

### Caching Strategy
- Cache frequently accessed prefix configurations
- Cache recent internal number patterns
- Session-based caching for form suggestions

## Security Considerations

### Access Control
- Role-based access to internal number management
- Audit logging for all internal number changes
- Secure session management for reservations

### Data Protection
- Encryption of sensitive internal number data
- Secure API endpoints with authentication
- Protection against enumeration attacks

## Monitoring and Maintenance

### Metrics to Track
- Internal number generation rate
- Reservation timeout rate
- Collision detection frequency
- API response times

### Maintenance Tasks
- Regular cleanup of expired reservations
- Periodic validation of internal number integrity
- Performance monitoring of generation functions
- Backup and recovery procedures for internal number data

This schema provides a robust foundation for the smart internal number system while maintaining data integrity and supporting future enhancements. 