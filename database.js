<<<<<<< HEAD
import pkg from 'pg';
=======
import mysql from 'mysql2/promise';
>>>>>>> ba5305ed37710bc1fe1b63b6cca63dd80b6123e8
import dotenv from 'dotenv';

dotenv.config();

<<<<<<< HEAD
const { Pool } = pkg;

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  max: 10, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
=======
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
>>>>>>> ba5305ed37710bc1fe1b63b6cca63dd80b6123e8
});

export default pool;