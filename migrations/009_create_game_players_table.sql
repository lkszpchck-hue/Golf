-- Create game_players table
CREATE TABLE game_players (
  id INT PRIMARY KEY AUTO_INCREMENT,
  game_id INT NOT NULL,
  player_id VARCHAR(255) NOT NULL,
  player_name VARCHAR(255) NOT NULL,
  handicap DECIMAL(4,1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE
);