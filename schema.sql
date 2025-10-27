CREATE DATABASE IF NOT EXISTS golf_app;
USE golf_app;

-- Users table
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  handicap DECIMAL(4,1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Courses table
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

-- Games table
CREATE TABLE games (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  course_id INT,
  creator_id VARCHAR(255) NOT NULL,
  game_type ENUM('stroke', 'match', 'tournament') DEFAULT 'stroke',
  status ENUM('pending', 'active', 'completed') DEFAULT 'pending',
  is_public BOOLEAN DEFAULT FALSE,
  tournament_code VARCHAR(10),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses(id)
);

-- Game players table
CREATE TABLE game_players (
  id INT PRIMARY KEY AUTO_INCREMENT,
  game_id INT NOT NULL,
  player_id VARCHAR(255) NOT NULL,
  player_name VARCHAR(255) NOT NULL,
  handicap DECIMAL(4,1) DEFAULT 0,
  total_score INT DEFAULT 0,
  position INT,
  FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE,
  UNIQUE KEY unique_game_player (game_id, player_id)
);

-- Scores table
CREATE TABLE scores (
  id INT PRIMARY KEY AUTO_INCREMENT,
  game_id INT NOT NULL,
  player_id VARCHAR(255) NOT NULL,
  hole INT NOT NULL,
  strokes INT NOT NULL,
  par INT DEFAULT 4,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE,
  UNIQUE KEY unique_score (game_id, player_id, hole)
);

-- Equipment table
CREATE TABLE equipment (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  brand VARCHAR(255),
  category ENUM('driver', 'iron', 'wedge', 'putter', 'ball', 'other') NOT NULL,
  price DECIMAL(10,2),
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User clubs table
CREATE TABLE user_clubs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  club_name VARCHAR(255) NOT NULL,
  club_type ENUM('driver', 'wood', 'hybrid', 'iron', 'wedge', 'putter') NOT NULL,
  distance_yards INT,
  loft DECIMAL(4,1),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Insert demo data
INSERT INTO users (email, password, name, handicap) VALUES 
('demo@gmail.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Demo User', 12.5);

INSERT INTO courses (name, location, par, yardage, rating, slope) VALUES 
('Pebble Beach Golf Links', 'Pebble Beach, CA', 72, 6828, 74.9, 142),
('Augusta National Golf Club', 'Augusta, GA', 72, 7475, 76.2, 137),
('St. Andrews Old Course', 'St. Andrews, Scotland', 72, 7297, 75.1, 129);