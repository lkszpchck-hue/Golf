CREATE TABLE IF NOT EXISTS putting_tips (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(50) NOT NULL,
  focus_area VARCHAR(50) NOT NULL,
  content TEXT NOT NULL,
  difficulty VARCHAR(20) NOT NULL,
  published_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample putting tips
INSERT INTO putting_tips (title, category, focus_area, content, difficulty, published_date) VALUES
('Mastering the 5-Foot Putt', 'technique', 'short_putts', 'The key to short putts is to minimize moving parts. Use your shoulders to rock the putter back and through, keeping your wrists firm. Focus on a smooth, pendulum motion and trust your read.', 'beginner', '2024-01-15'),
('Reading Green Slopes', 'course_management', 'green_reading', 'Look at the overall slope of the green from behind your ball. Water flows downhill, so imagine where water would run. Pay attention to the grain of the grass and any subtle breaks.', 'intermediate', '2024-01-20'),
('Distance Control Fundamentals', 'technique', 'distance_control', 'Practice your putting stroke length to control distance. A longer backswing equals more distance. Keep your tempo consistent and let the length of stroke determine the power.', 'beginner', '2024-01-25'),
('Pressure Putting Under Stress', 'mental_game', 'pressure_situations', 'When facing a crucial putt, focus on your routine. Take deep breaths, visualize the ball going in, and commit to your read. Trust your preparation and execute with confidence.', 'advanced', '2024-02-01'),
('Lag Putting Strategy', 'technique', 'long_putts', 'For putts over 30 feet, focus on getting the ball close rather than making it. Aim for a 3-foot circle around the hole. This takes pressure off and improves your two-putt percentage.', 'intermediate', '2024-02-05'),
('Putter Alignment Basics', 'equipment', 'alignment', 'Ensure your putter face is square to your target line. Use alignment aids on your putter or practice with a straight edge. Proper alignment is crucial for consistent putting.', 'beginner', '2024-02-10'),
('Breaking Putt Techniques', 'technique', 'breaking_putts', 'For breaking putts, aim for the apex of the break. Start the ball on the high side and let gravity do the work. Practice reading the speed needed to hold the line.', 'intermediate', '2024-02-15'),
('Pre-Shot Putting Routine', 'mental_game', 'routine', 'Develop a consistent pre-shot routine. Read the putt, take practice strokes, visualize the ball path, and execute. Consistency in routine leads to consistency in results.', 'beginner', '2024-02-20');