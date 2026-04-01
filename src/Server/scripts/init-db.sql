-- Oracle initialization script for Apartment Management
-- Run as SYS

-- Create user
CREATE USER apartment_user IDENTIFIED BY StrongPassword123!;

-- Grant privileges
GRANT CONNECT, RESOURCE, CREATE VIEW, CREATE PROCEDURE, CREATE SEQUENCE, CREATE TRIGGER TO apartment_user;

-- Set default tablespace to users and unlimited quota
ALTER USER apartment_user QUOTA UNLIMITED ON USERS;

-- Grant additional Oracle-specific privileges for EF Core
GRANT CREATE SESSION TO apartment_user;
GRANT CREATE TABLE TO apartment_user;
GRANT CREATE SEQUENCE TO apartment_user;
GRANT CREATE VIEW TO apartment_user;
GRANT CREATE TRIGGER TO apartment_user;
GRANT CREATE TYPE TO apartment_user;
GRANT CREATE ANY TYPE TO apartment_user;
GRANT SELECT ANY DICTIONARY TO apartment_user;

COMMIT;

-- Connect as apartment_user to create tables
-- You would then run: dotnet ef migrations add InitialCreate && dotnet ef database update
