-- Create bets table
CREATE TABLE bets (
  id INT PRIMARY KEY AUTO_INCREMENT,
  game_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  type ENUM('skins', 'nassau', 'dots', 'wolf', 'match_play') NOT NULL,
  amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  player_ids JSON NOT NULL,
  settings JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE
);