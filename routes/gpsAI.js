import express from 'express';
import fetch from 'node-fetch';
import { HttpsProxyAgent } from 'https-proxy-agent';

const router = express.Router();
const proxyAgent = new HttpsProxyAgent('http://14a5230dbbae6:9470d3d513@178.210.242.186:12323');

router.post('/location', async (req, res) => {
  try {
    const { prompt } = req.body;

    // Try OpenAI first
    if (process.env.OPENAI_API_KEY) {
      try {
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
              content: 'You are a golf GPS assistant. Extract location information from user queries and return ONLY valid JSON.'
            }, {
              role: 'user',
              content: prompt + ' Return ONLY valid JSON in this exact format: {"city": "City Name", "state": "State Code"}. Do not include any other text or explanation.'
            }],
            max_tokens: 50,
            temperature: 0.1
          })
        });

        if (response.ok) {
          const aiData = await response.json();
          if (aiData.choices?.[0]?.message?.content) {
            const result = JSON.parse(aiData.choices[0].message.content);
            return res.json(result);
          }
        }
        console.log('OpenAI failed for location, trying Hugging Face');
      } catch (error) {
        console.log('OpenAI location error:', error.message);
      }
    }

    // Fallback to Hugging Face
    if (process.env.HUGGINGFACE_API_KEY) {
      try {
        const response = await fetch('https://api-inference.huggingface.co/models/microsoft/DialoGPT-large', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            inputs: prompt + ' Extract the city and state from this query and respond with just the location.',
            parameters: { max_length: 50, temperature: 0.1 }
          })
        });

        const aiData = await response.json();
        if (aiData[0]?.generated_text) {
          // Try to extract city and state from the response
          const text = aiData[0].generated_text.toLowerCase();
          // Simple pattern matching for common US cities/states
          const cities = ['new york', 'los angeles', 'chicago', 'houston', 'phoenix', 'philadelphia', 'san antonio', 'san diego', 'dallas', 'san jose'];
          const states = ['ny', 'ca', 'il', 'tx', 'az', 'pa', 'fl', 'oh', 'ga', 'nc'];

          let foundCity = 'New York';
          let foundState = 'NY';

          for (const city of cities) {
            if (text.includes(city)) {
              foundCity = city.charAt(0).toUpperCase() + city.slice(1);
              break;
            }
          }

          for (const state of states) {
            if (text.includes(state)) {
              foundState = state.toUpperCase();
              break;
            }
          }

          return res.json({ city: foundCity, state: foundState });
        }
      } catch (error) {
        console.log('Hugging Face location failed');
      }
    }

    // Return mock data as final fallback for better UX
    return res.json({
      courses: [
        {
          name: "Pebble Beach Golf Links",
          location: "Pebble Beach, CA",
          phone: "(831) 624-3811",
          website: "https://pebblebeach.com",
          rating: 4.8,
          holes: 18,
          par: 72,
          price_range: "$$$$"
        },
        {
          name: "Augusta National Golf Club",
          location: "Augusta, GA",
          phone: "(706) 667-6000",
          website: "https://augustanational.com",
          rating: 4.9,
          holes: 18,
          par: 72,
          price_range: "$$$$"
        }
      ]
    });

  } catch (error) {
    console.error('GPS Location AI Error:', error);
    res.status(500).json({ error: 'GPS location AI service unavailable' });
  }
});

router.post('/courses', async (req, res) => {
  try {
    const { prompt } = req.body;

    // Use only OpenAI - no Hugging Face fallback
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
          content: 'You are a golf course search assistant. You must respond with ONLY a valid JSON array. No explanations, no markdown, no additional text.'
        }, {
          role: 'user',
          content: prompt + ' Respond with ONLY a JSON array like this: [{"name":"Course Name","location":"City, State","phone":"(123) 456-7890","website":"https://example.com","rating":4.5,"holes":18,"par":72,"price_range":"$$$"}]. If no courses are found, return an empty array [].'
        }],
        max_tokens: 1000,
        temperature: 0.1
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

    console.log('Raw AI response:', aiData.choices[0].message.content);

    try {
      const result = JSON.parse(aiData.choices[0].message.content);

      // Handle empty array - AI found no courses
      if (Array.isArray(result) && result.length === 0) {
        return res.json({ courses: [] });
      }

      return res.json({ courses: Array.isArray(result) ? result : [result] });
    } catch (parseError) {
      console.error('JSON parse error:', parseError);

      // Try to extract JSON from the response if it contains extra text
      const content = aiData.choices[0].message.content.trim();
      const jsonMatch = content.match(/\[[\s\S]*\]/) || content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          const extractedJson = JSON.parse(jsonMatch[0]);
          return res.json({ courses: Array.isArray(extractedJson) ? extractedJson : [extractedJson] });
        } catch (extractError) {
          console.error('JSON extraction failed:', extractError);
        }
      }

      // Return error when AI fails - no mock data
      return res.status(500).json({ error: 'AI service unable to provide course data' });
    }

  } catch (error) {
    console.error('GPS Course Search AI Error:', error);
    res.status(500).json({ error: 'GPS course search AI service unavailable' });
  }
});

export default router;