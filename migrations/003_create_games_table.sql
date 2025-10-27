-- Create games table
CREATE TABLE games (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  course_id INT,
  creator_id INT NOT NULL,
  game_type ENUM('stroke', 'match', 'tournament') DEFAULT 'stroke',
  status ENUM('pending', 'active', 'completed') DEFAULT 'pending',
  is_public BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses(id),
  FOREIGN KEY (creator_id) REFERENCES users(id)
);