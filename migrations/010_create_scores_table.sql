-- Create scores table
CREATE TABLE scores (
  id INT PRIMARY KEY AUTO_INCREMENT,
  game_id INT NOT NULL,
  player_id VARCHAR(255) NOT NULL,
  hole INT NOT NULL,
  strokes INT DEFAULT 0,
  par INT DEFAULT 4,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE,
  UNIQUE KEY unique_game_player_hole (game_id, player_id, hole)
);