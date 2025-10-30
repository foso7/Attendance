
-- Create database (run in MySQL client)
CREATE DATABASE IF NOT EXISTS attendance_db;
USE attendance_db;

CREATE TABLE IF NOT EXISTS attendance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employeeName VARCHAR(255) NOT NULL,
  employeeID VARCHAR(100) NOT NULL,
  date DATE NOT NULL,
  status ENUM('Present','Absent') NOT NULL
);
