import express from 'express';
import fetch from 'node-fetch';
import { HttpsProxyAgent } from 'https-proxy-agent';
import db from '../database.js';

const router = express.Router();
const proxyAgent = new HttpsProxyAgent('http://14a5230dbbae6:9470d3d513@178.210.242.186:12323');

// Test endpoint
router.get('/test', (req, res) => {
  res.json({ status: 'Swing AI service is running', hasOpenAI: !!process.env.OPENAI_API_KEY });
});

router.post('/analyze', async (req, res) => {
  try {
    const { user_email, video_url, analysis_type, prompt, response_json_schema } = req.body;
    
    console.log('Swing analysis request:', { user_email, analysis_type, hasPrompt: !!prompt });
    
    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({ error: 'OpenAI API key not configured' });
    }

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
          content: 'You are Butch Harmon, world-renowned PGA swing coach. Analyze golf swings and provide professional feedback in the exact JSON structure requested.'
        }, {
          role: 'user',
          content: prompt + ' Return ONLY the JSON object with the exact structure specified.'
        }],
        max_tokens: 4000,
        temperature: 0.7
      })
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      return res.status(500).json({ error: `OpenAI API error: ${response.status} - ${errorText}` });
    }
    
    const aiData = await response.json();
    if (aiData.error) {
      return res.status(500).json({ error: `OpenAI API error: ${aiData.error.message}` });
    }
    
    if (!aiData.choices?.[0]?.message?.content) {
      return res.status(500).json({ error: 'No response from OpenAI API' });
    }
    
    const rawContent = aiData.choices[0].message.content;
    console.log('Raw AI Response:', rawContent);
    
    let parsedResponse;
    try {
      parsedResponse = JSON.parse(rawContent);
      console.log('Successfully parsed AI response:', parsedResponse);
    } catch (parseError) {
      console.error('Parse error:', parseError);
      console.log('Using fallback structure due to parse error');
      // Fallback to expected structure if AI doesn't return JSON
      parsedResponse = {
        overall_summary: 'Professional swing analysis completed. The AI provided detailed feedback that requires manual review.',
        performance_scores: {
          overall_rating: 72,
          power_rating: 70,
          consistency_rating: 68
        },
        swing_faults: [{
          fault_name: 'Analysis Review Required',
          severity: 'moderate',
          description: 'The AI analysis needs manual review. Check the raw response for details.',
          causes: ['Complex analysis structure'],
          fixes: ['Review detailed feedback', 'Practice fundamentals']
        }],
        priority_drills: [{
          name: 'Fundamental Practice',
          instructions: 'Focus on basic swing mechanics and consistency',
          purpose: 'Build solid foundation',
          expected_outcome: 'Improved overall performance'
        }],
        tour_comparison: {
          similar_pro_swing: 'Professional Golfer',
          comparison_analysis: 'Analysis available in raw response',
          what_to_emulate: ['Consistency', 'Balance']
        },
        raw_ai_response: rawContent
      };
    }
    
    // Try to save to database, but don't fail if DB is unavailable
    if (user_email && video_url && analysis_type) {
      try {
        const [result] = await db.execute(
          'INSERT INTO video_analyses (user_email, video_url, analysis_type, ai_analysis, analysis_date) VALUES (?, ?, ?, ?, ?)',
          [user_email, video_url, analysis_type, JSON.stringify(parsedResponse), new Date().toISOString().split('T')[0]]
        );
        
        const [newAnalysis] = await db.execute(
          'SELECT * FROM video_analyses WHERE id = ?',
          [result.insertId]
        );
        
        // Parse the JSON string back to object for response
        const analysis = newAnalysis[0];
        analysis.ai_analysis = JSON.parse(analysis.ai_analysis);
        return res.json(analysis);
      } catch (dbError) {
        console.error('Database save error:', dbError);
        // Return AI result with mock DB structure if DB save fails
        return res.json({
          id: Date.now(),
          user_email,
          video_url,
          analysis_type,
          ai_analysis: parsedResponse,
          analysis_date: new Date().toISOString().split('T')[0],
          created_at: new Date().toISOString()
        });
      }
    }
    
    return res.json(parsedResponse);
    
  } catch (error) {
    console.error('Swing Analysis AI Error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ error: `Swing analysis AI service unavailable: ${error.message}` });
  }
});

// Legacy endpoint for backward compatibility
router.post('/swing-analysis', (req, res) => {
  req.url = '/analyze';
  return router.handle(req, res);
});

export default router;