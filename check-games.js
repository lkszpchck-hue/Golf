import db from './database.js';

async function checkGames() {
  try {
    const [games] = await db.execute('SELECT id, title FROM games ORDER BY id');
    console.log('Available games:');
    games.forEach(game => {
      console.log(`- Game ID: ${game.id}, Title: ${game.title}`);
    });
    
    const [bets] = await db.execute('SELECT game_id, name FROM bets');
    console.log('\nExisting bets:');
    bets.forEach(bet => {
      console.log(`- Game ID: ${bet.game_id}, Bet: ${bet.name}`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkGames();