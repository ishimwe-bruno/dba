-- Create the database
CREATE DATABASE IF NOT EXISTS auth_system;

-- Use the database
USE auth_system;

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'user', 'manager') NOT NULL DEFAULT 'user',
    department VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Optional: Insert a default admin user (password: admin123)
-- INSERT INTO users (username, password, role, department) VALUES ('admin', '$2b$10$example.hash.here', 'admin', 'IT');