-- Insert sample betting games for testing
INSERT INTO bets (game_id, name, type, amount, player_ids, settings) VALUES
(1, 'Skins Game', 'skins', 5.00, '["player1", "player2", "player3", "player4"]', '{"carryover": true}'),
(1, 'Nassau', 'nassau', 10.00, '["player1", "player2", "player3", "player4"]', '{"front9": 10, "back9": 10, "total": 10}'),
(1, 'Dots & Junk', 'dots', 1.00, '["player1", "player2", "player3", "player4"]', '{"greenie": 1, "sandy": 1, "birdie": 2}');

-- If game with ID 1 doesn't exist, insert for game ID 2
INSERT INTO bets (game_id, name, type, amount, player_ids, settings) VALUES
(2, 'Skins Game', 'skins', 5.00, '["player1", "player2", "player3", "player4"]', '{"carryover": true}'),
(2, 'Nassau', 'nassau', 10.00, '["player1", "player2", "player3", "player4"]', '{"front9": 10, "back9": 10, "total": 10}');