import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function migrateDataFiles() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });

  try {
    // Example: Migrate JSON files to database
    const dataDir = './data';
    if (fs.existsSync(dataDir)) {
      const files = fs.readdirSync(dataDir).filter(f => f.endsWith('.json'));
      
      for (const file of files) {
        const data = JSON.parse(fs.readFileSync(path.join(dataDir, file), 'utf8'));
        
        // Process each data file based on type
        if (file.includes('courses')) {
          await migrateCourses(connection, data);
        } else if (file.includes('users')) {
          await migrateUsers(connection, data);
        }
      }
    }
  } finally {
    await connection.end();
  }
}

async function migrateCourses(connection, courses) {
  for (const course of courses) {
    await connection.execute(
      'INSERT IGNORE INTO courses (name, location, par) VALUES (?, ?, ?)',
      [course.name, course.location, course.par]
    );
  }
}

async function migrateUsers(connection, users) {
  for (const user of users) {
    await connection.execute(
      'INSERT IGNORE INTO users (email, name) VALUES (?, ?)',
      [user.email, user.name]
    );
  }
}

migrateDataFiles().catch(console.error);