-- Create user clubs table
CREATE TABLE user_clubs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  club_name VARCHAR(255) NOT NULL,
  club_type ENUM('driver', 'wood', 'hybrid', 'iron', 'wedge', 'putter') NOT NULL,
  distance_yards INT,
  loft DECIMAL(4,1),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);