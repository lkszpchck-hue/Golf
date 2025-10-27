import express from 'express';
import fetch from 'node-fetch';
import { HttpsProxyAgent } from 'https-proxy-agent';
const router = express.Router();

const proxyAgent = new HttpsProxyAgent('http://14a5230dbbae6:9470d3d513@178.210.242.186:12323');
console.log('Using node-fetch with proxy agent');

// Test endpoint to check API key
router.get('/test', (req, res) => {
  res.json({ 
    hasOpenAI: !!process.env.OPENAI_API_KEY,
    keyLength: process.env.OPENAI_API_KEY ? process.env.OPENAI_API_KEY.length : 0
  });
});

router.post('/invoke', async (req, res) => {
  try {
    const { prompt, response_json_schema, add_context_from_internet } = req.body;
    
    console.log('Received prompt:', prompt?.substring(0, 100) + '...');
    console.log('Has OpenAI key:', !!process.env.OPENAI_API_KEY);
    console.log('Using proxy via global agent');
    
    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({ error: 'OpenAI API key not configured' });
    }
    
    // Build system message based on prompt content
    let systemMessage = '';
    let userMessage = prompt;

    if (response_json_schema) {
      // Determine system message based on prompt content
      if (prompt.includes('restaurant') || prompt.includes('restaurants') || prompt.includes('dining')) {
        systemMessage = 'You are a restaurant recommendation expert. You MUST return ONLY a valid JSON object with restaurant data.';
      } else if (prompt.includes('weather') || prompt.includes('radar') || prompt.includes('forecast')) {
        systemMessage = 'You are a weather data scraper and golf conditions expert. You MUST search the internet for current weather data from official sources like weather.gov, weather.com, accuweather.com, and wunderground.com. Extract real-time weather information and return ONLY a valid JSON object with actual weather data, not sample data.';
      } else if (prompt.includes('weekly') || prompt.includes('7-day')) {
        systemMessage = 'You are a professional golf instructor and coach. You MUST return ONLY a valid JSON object with weekly plan data. Example: {"overview": "Week overview", "daily_sessions": "Daily session details", "focus_areas": "Focus areas", "expected_improvement": "Expected results"}';
      } else if (prompt.includes('monthly') || prompt.includes('4-week')) {
        systemMessage = 'You are a professional golf instructor and coach. You MUST return ONLY a valid JSON object with monthly program data. Example: {"program_title": "Monthly Golf Improvement Program", "weekly_themes": "Week 1: Fundamentals; Week 2: Iron Play; Week 3: Short Game; Week 4: Course Management", "skill_progressions": "Progressive skill development over the month", "monthly_goals": "Measurable monthly improvement goals", "success_metrics": "Track progress over the month"}';
      } else {
        systemMessage = 'You are a professional golf instructor and coach. You MUST return ONLY a valid JSON object with actual practice routine data. Example: {"practice_routines": [{"title": "Putting Practice", "category": "putting", "duration": "30 minutes", "description": "Work on short putts", "routine_steps": ["Step 1", "Step 2"], "success_metrics": ["Metric 1"]}]}';
      }
      userMessage += ' Return ONLY the JSON object with actual data, not schema or examples.';
    } else {
      // No JSON schema requested - use appropriate system message based on content
      if (prompt.includes('restaurant') || prompt.includes('restaurants') || prompt.includes('dining')) {
        systemMessage = 'You are a restaurant recommendation expert.';
      } else if (prompt.includes('weather') || prompt.includes('radar') || prompt.includes('forecast')) {
        systemMessage = 'You are a weather data scraper and golf conditions expert. Search the internet for current weather data from official sources.';
      } else {
        systemMessage = 'You are a professional golf instructor and coach.';
      }
    }
    
    // Default OpenAI handler for all requests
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
          content: systemMessage
        }, {
          role: 'user',
          content: userMessage
        }],
        max_tokens: 6000,
        temperature: 0.3
      })
    });
    
    console.log('Response status:', response.status);
    console.log('Response headers:', response.headers);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.log('Error response:', errorText);
      return res.status(500).json({ error: `OpenAI API error: ${response.status} - ${errorText}` });
    }
    
    const aiData = await response.json();
    console.log('AI Response:', aiData);
    console.log('Message content:', aiData.choices[0].message.content);
    
    if (aiData.error) {
      return res.status(500).json({ error: `OpenAI API error: ${aiData.error.message}` });
    }
    
    if (!aiData.choices?.[0]?.message?.content) {
      return res.status(500).json({ error: 'No response from OpenAI API' });
    }
    
    try {
      const parsedResponse = JSON.parse(aiData.choices[0].message.content);
      console.log('Successfully parsed AI response:', parsedResponse);
      return res.json(parsedResponse);
    } catch (parseError) {
      console.log('Failed to parse AI response as JSON, returning as content:', parseError.message);
      console.log('Raw AI content:', aiData.choices[0].message.content);

      // For instructor searches, try to extract JSON from the content
      if (userMessage.includes('instructor') || userMessage.includes('PGA')) {
        try {
          const content = aiData.choices[0].message.content;
          // Look for JSON-like content in the response
          const jsonMatch = content.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const extractedJson = JSON.parse(jsonMatch[0]);
            console.log('Successfully extracted JSON from instructor response');
            return res.json(extractedJson);
          }
        } catch (extractError) {
          console.log('Failed to extract JSON from instructor response:', extractError.message);
        }
      }

      return res.json({ content: aiData.choices[0].message.content });
    }
  } catch (error) {
    console.error('LLM Error:', error);
    res.status(500).json({ error: `LLM service error: ${error.message}` });
  }
});

export default router;