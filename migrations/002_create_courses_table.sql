-- Create courses table
CREATE TABLE courses (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  location VARCHAR(255),
  par INT DEFAULT 72,
  yardage INT,
  rating DECIMAL(3,1),
  slope INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);