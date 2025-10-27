import express from 'express';
import fetch from 'node-fetch';
import { HttpsProxyAgent } from 'https-proxy-agent';

const router = express.Router();
const proxyAgent = new HttpsProxyAgent('http://14a5230dbbae6:9470d3d513@178.210.242.186:12323');

// Get trending exercises
router.get('/exercises', async (req, res) => {
  try {
    const { category, search } = req.query;

    const prompt = `You are a world-class golf fitness expert and PGA-certified trainer. Generate 12 cutting-edge golf-specific exercises that are currently trending among professional golfers and tour players in 2024.

${search ? `Focus on exercises for: "${search}"` : 'Generate trending exercises covering all major golf fitness areas'}

${category && category !== 'all' ? `Category focus: ${category}` : 'Include exercises for: strength, mobility, balance, power, recovery, core'}

Each exercise should include:
- name: exercise name
- category: strength, mobility, balance, power, recovery, core
- difficulty: beginner, intermediate, advanced
- equipment: what equipment is needed
- duration: estimated time per session
- description: clear description
- benefits: array of general benefits
- instructions: step-by-step instructions
- sets_reps: recommended sets and reps
- golf_specific_benefit: how it improves golf performance
- trending_reason: why it's popular now
- video_search_term: YouTube search term for demos
- suggested_youtube_channels: array of recommended channels

Return valid JSON with exercises array.`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      agent: proxyAgent,
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [{
          role: 'system',
          content: 'You are a golf fitness expert. Return only valid JSON.'
        }, {
          role: 'user',
          content: prompt
        }],
        max_tokens: 4000,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI API error:', response.status, errorText);
      return res.status(500).json({ error: `OpenAI API error: ${response.status}` });
    }

    const aiData = await response.json();

    if (!aiData.choices?.[0]?.message?.content) {
      return res.status(500).json({ error: 'No response from OpenAI API' });
    }

    const result = JSON.parse(aiData.choices[0].message.content);

    // Ensure arrays are properly formatted
    const processedData = result.exercises?.map(item => ({
      ...item,
      benefits: Array.isArray(item.benefits) ? item.benefits : [item.benefits || ''],
      instructions: Array.isArray(item.instructions) ? item.instructions : [item.instructions || ''],
      suggested_youtube_channels: Array.isArray(item.suggested_youtube_channels) ? item.suggested_youtube_channels : [item.suggested_youtube_channels || '']
    })) || [];

    res.json({ exercises: processedData });

  } catch (error) {
    console.error('Fitness exercises error:', error);
    res.status(500).json({ error: 'Failed to generate fitness exercises' });
  }
});

// Generate workout plan
router.post('/workout', async (req, res) => {
  try {
    const { focus, duration, equipment } = req.body;

    if (!focus || !duration || !equipment) {
      return res.status(400).json({ error: 'Focus, duration, and equipment are required' });
    }

    const prompt = `As a world-class golf fitness expert and PGA-certified trainer, create a detailed ${duration}-minute golf-specific workout plan.

Focus area: "${focus}"
Equipment available: "${equipment}"

Include:
- workout_name: catchy name
- workout_duration_minutes: ${duration}
- focus_area: "${focus}"
- equipment_needed: "${equipment}"
- warmup_exercises: array with name and description
- main_exercises: array with name, description, sets_reps, golf_specific_benefit
- cooldown_exercises: array with name and description
- notes_tips: additional tips

Make it golf-specific and effective for the given constraints. Return valid JSON only.

IMPORTANT: Make each workout unique and varied. Use different exercises and approaches each time based on the focus area and equipment. Avoid repeating the same exercises or structures.`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      agent: proxyAgent,
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [{
          role: 'system',
          content: 'You are a golf fitness expert. Create detailed, practical workout plans.'
        }, {
          role: 'user',
          content: prompt
        }],
        max_tokens: 3000,
        temperature: 0.9
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI API error:', response.status, errorText);
      return res.status(500).json({ error: `OpenAI API error: ${response.status}` });
    }

    const aiData = await response.json();

    if (!aiData.choices?.[0]?.message?.content) {
      return res.status(500).json({ error: 'No response from OpenAI API' });
    }

    const result = JSON.parse(aiData.choices[0].message.content);

    res.json(result);

  } catch (error) {
    console.error('Workout generation error:', error);
    res.status(500).json({ error: 'Failed to generate workout plan' });
  }
});

// Generate fitness program
router.post('/program', async (req, res) => {
  try {
    const { programType, goal } = req.body;

    if (!goal || !goal.trim()) {
      return res.status(400).json({ error: 'Goal is required' });
    }

    const prompt = `As a golf fitness expert, create a comprehensive ${programType} fitness program for: "${goal}"

${programType === 'weekly' ?
  'Create a 7-day workout plan with daily exercises, rest days, and recovery protocols.' :
  'Create a 4-week progressive program showing weekly periodization and advancement.'
}

Include:
- program_title: compelling title
- program_duration: "${programType === 'weekly' ? '7 days' : '4 weeks'}"
- overview: general approach explanation
- weekly_summary: nutritional strategy summary
- daily_workout_examples: specific workouts for each day
- equipment_summary: required equipment
- performance_benchmarks_summary: progress tracking
- success_tips: implementation advice

Focus on golf-specific improvements. Return valid JSON only.`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      agent: proxyAgent,
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [{
          role: 'system',
          content: 'You are a golf fitness expert. Create comprehensive training programs.'
        }, {
          role: 'user',
          content: prompt
        }],
        max_tokens: 3500,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI API error:', response.status, errorText);
      return res.status(500).json({ error: `OpenAI API error: ${response.status}` });
    }

    const aiData = await response.json();

    if (!aiData.choices?.[0]?.message?.content) {
      return res.status(500).json({ error: 'No response from OpenAI API' });
    }

    const result = JSON.parse(aiData.choices[0].message.content);

    res.json(result);

  } catch (error) {
    console.error('Fitness program generation error:', error);
    res.status(500).json({ error: 'Failed to generate fitness program' });
  }
});

// Search exercises
router.get('/search', async (req, res) => {
  try {
    const { query } = req.query;

    if (!query || !query.trim()) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const prompt = `As a golf fitness expert, provide 8 specific exercises for: "${query}"

Focus on:
- Golf-specific movements and benefits
- Current 2024 training methodologies
- Evidence-based approaches
- Practical exercises golfers can do
- Progressive difficulty options
- Injury prevention aspects

Include exercises that directly improve golf performance for this specific request.

For each exercise, provide a YouTube search term that would help find good demonstration videos. Also suggest 1-2 reliable YouTube channels that are known for high-quality golf fitness or exercise demonstrations, if applicable.

Return valid JSON with exercises array.`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      agent: proxyAgent,
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [{
          role: 'system',
          content: 'You are a golf fitness expert. Provide targeted exercise recommendations.'
        }, {
          role: 'user',
          content: prompt
        }],
        max_tokens: 3000,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI API error:', response.status, errorText);
      return res.status(500).json({ error: `OpenAI API error: ${response.status}` });
    }

    const aiData = await response.json();

    if (!aiData.choices?.[0]?.message?.content) {
      return res.status(500).json({ error: 'No response from OpenAI API' });
    }

    const result = JSON.parse(aiData.choices[0].message.content);

    // Ensure arrays are properly formatted
    const processedData = result.exercises?.map(item => ({
      ...item,
      benefits: Array.isArray(item.benefits) ? item.benefits : [item.benefits || ''],
      instructions: Array.isArray(item.instructions) ? item.instructions : [item.instructions || ''],
      suggested_youtube_channels: Array.isArray(item.suggested_youtube_channels) ? item.suggested_youtube_channels : [item.suggested_youtube_channels || '']
    })) || [];

    res.json({ exercises: processedData });

  } catch (error) {
    console.error('Fitness search error:', error);
    res.status(500).json({ error: 'Failed to search fitness exercises' });
  }
});

export default router;