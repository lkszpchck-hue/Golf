import mysql from 'mysql2/promise';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

async function seedEquipment() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    });

    // Read and execute equipment seed data
    const seedData = fs.readFileSync('./seed-equipment.sql', 'utf8');
    const statements = seedData.split(';').filter(stmt => stmt.trim());
    
    for (const statement of statements) {
      if (statement.trim()) {
        await connection.execute(statement);
      }
    }

    console.log('Equipment data seeded successfully!');
    await connection.end();
  } catch (error) {
    console.error('Equipment seeding failed:', error);
  }
}

seedEquipment();