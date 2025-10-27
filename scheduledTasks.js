import cron from 'node-cron';
import OpenAI from 'openai';
import db from './database.js';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Generate new monthly putting tip using AI
async function generateMonthlyTip() {
  try {
    console.log('Generating new monthly putting tip...');
    
    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [{
        role: "user",
        content: `Generate a brand new, expert-level putting tip that has not been created before. 
        Return ONLY a JSON object with these exact fields:
        {
          "title": "Tip title (max 100 chars)",
          "category": "technique|course_management|mental_game|equipment",
          "focus_area": "short_putts|long_putts|breaking_putts|distance_control|green_reading|pressure_situations|alignment|routine",
          "content": "Detailed tip content (200-400 chars)",
          "difficulty": "beginner|intermediate|advanced"
        }`
      }],
      temperature: 0.8
    });

    const tipData = JSON.parse(completion.choices[0].message.content);
    const currentDate = new Date().toISOString().split('T')[0];

    await db.execute(`
      INSERT INTO putting_tips (title, category, focus_area, content, difficulty, published_date)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [tipData.title, tipData.category, tipData.focus_area, tipData.content, tipData.difficulty, currentDate]);

    console.log('New monthly tip generated and saved:', tipData.title);
  } catch (error) {
    console.error('Error generating monthly tip:', error);
  }
}

// Schedule monthly tip generation - runs at 1:00 AM on the 1st of every month
export function startScheduledTasks() {
  cron.schedule('0 1 1 * *', generateMonthlyTip, {
    scheduled: true,
    timezone: "America/New_York"
  });
  
  console.log('Scheduled task initialized: Monthly putting tip generation');
}

// Manual trigger for testing
export { generateMonthlyTip };