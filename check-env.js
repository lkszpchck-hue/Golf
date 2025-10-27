import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

console.log('Environment variables loaded:');
console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_PASSWORD:', process.env.DB_PASSWORD ? '***' : 'empty');
console.log('DB_NAME:', process.env.DB_NAME);
console.log('JWT_SECRET:', process.env.JWT_SECRET ? '***' : 'empty');
console.log('GOOGLE_MAPS_API_KEY:', process.env.GOOGLE_MAPS_API_KEY ? '***' : 'empty');

console.log('\nAll env vars:', Object.keys(process.env).filter(key => key.startsWith('DB_') || key.startsWith('JWT') || key.startsWith('GOOGLE')));
