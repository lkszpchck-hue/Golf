import express from 'express';
import fetch from 'node-fetch';
import { HttpsProxyAgent } from 'https-proxy-agent';

const router = express.Router();
const proxyAgent = new HttpsProxyAgent('http://14a5230dbbae6:9470d3d513@178.210.242.186:12323');

router.post('/generate', async (req, res) => {
  try {
    const { prompt, response_json_schema } = req.body;
    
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
        model: 'gpt-4-vision-preview',
        messages: [{
          role: 'user',
          content: [
            {
              type: 'text',
              text: prompt + ' Return response as JSON object.'
            }
          ]
        }],
        max_tokens: 2000,
        temperature: 0.7
      })
    });
    
    const aiData = await response.json();
    if (aiData.error) {
      return res.status(500).json({ error: `OpenAI API error: ${aiData.error.message}` });
    }
    
    if (!aiData.choices?.[0]?.message?.content) {
      return res.status(500).json({ error: 'No response from OpenAI API' });
    }
    
    const parsedResponse = JSON.parse(aiData.choices[0].message.content);
    return res.json(parsedResponse);
    
  } catch (error) {
    console.error('Strategy AI Error:', error);
    res.status(500).json({ error: 'Strategy AI service unavailable' });
  }
});

export default router;