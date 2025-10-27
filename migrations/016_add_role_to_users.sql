-- Add role column to users table for admin functionality
ALTER TABLE users ADD COLUMN role VARCHAR(20) DEFAULT 'user';

-- Update existing demo user to admin (if exists)
UPDATE users SET role = 'admin' WHERE email = 'demo@golfmasterpro.com';

-- Insert demo admin user if not exists
INSERT IGNORE INTO users (email, password, name, handicap, role) 
VALUES ('demo@golfmasterpro.com', '$2b$10$dummy.hash.for.demo.user', 'Demo User', 12, 'admin');