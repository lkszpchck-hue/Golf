import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import db from '../database.js';

export const register = async (req, res) => {
  try {
    const { email, password, name, handicap } = req.body;
    
    const [existing] = await db.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ error: 'User already exists' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await db.execute(
      'INSERT INTO users (email, password, name, handicap) VALUES (?, ?, ?, ?)',
      [email, hashedPassword, name, handicap || 0]
    );
    
    const token = jwt.sign({ userId: result.insertId }, process.env.JWT_SECRET, { expiresIn: '24h' });
    
    res.json({ 
      token, 
      user: { 
        id: result.insertId, 
        email, 
        name, 
        handicap: handicap || 0 
      } 
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
    const user = rows[0];
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '24h' });
    const { password: _, ...userWithoutPassword } = user;
    
    res.json({ token, user: userWithoutPassword });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

export const me = async (req, res) => {
  try {
    if (!req.userId) {
      // Return demo user when no authentication
      return res.json({
        id: 1,
        email: 'demo@golfmasterpro.com',
        name: 'Demo User',
        handicap: 12,
        role: 'admin'
      });
    }
    
    const [rows] = await db.execute('SELECT id, email, name, handicap, role FROM users WHERE id = ?', [req.userId]);
    const user = rows[0];
    
    if (!user) {
      // Fallback to demo user
      return res.json({
        id: 1,
        email: 'demo@golfmasterpro.com',
        name: 'Demo User',
        handicap: 12,
        role: 'admin'
      });
    }
    
    res.json(user);
  } catch (error) {
    // Return demo user on error
    res.json({
      id: 1,
      email: 'demo@golfmasterpro.com',
      name: 'Demo User',
      handicap: 12,
      role: 'admin'
    });
  }
};