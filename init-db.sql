-- Video analyses table
CREATE TABLE IF NOT EXISTS video_analyses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_email VARCHAR(255) NOT NULL,
  video_url TEXT NOT NULL,
  analysis_type VARCHAR(50) NOT NULL,
  ai_analysis JSON NOT NULL,
  analysis_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);