import fs from 'fs';
import db from './database.js';

async function runMigration() {
  try {
    console.log('Creating scorecards table...');
    
    // Create scorecards table
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS scorecards (
        id INT AUTO_INCREMENT PRIMARY KEY,
        course_name VARCHAR(255) NOT NULL,
        date_played DATE NOT NULL,
        total_score INT DEFAULT 0,
        par INT DEFAULT 72,
        handicap DECIMAL(3,1) DEFAULT 0,
        holes JSON,
        weather VARCHAR(50),
        notes TEXT,
        three_putts INT DEFAULT 0,
        up_and_downs_made INT DEFAULT 0,
        up_and_downs_attempts INT DEFAULT 0,
        sand_saves_made INT DEFAULT 0,
        sand_saves_attempts INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    
    await db.execute(createTableSQL);
    console.log('✅ Scorecards table created');
    
    console.log('🎉 Migration completed successfully!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

runMigration();