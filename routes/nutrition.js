import express from 'express';
import fetch from 'node-fetch';
import { HttpsProxyAgent } from 'https-proxy-agent';

const router = express.Router();
const proxyAgent = new HttpsProxyAgent('http://14a5230dbbae6:9470d3d513@178.210.242.186:12323');

// Get nutrition recommendations
router.get('/recommendations', async (req, res) => {
  try {
    const { category, search } = req.query;

    const prompt = `You are a sports nutritionist specializing in golf performance. Provide comprehensive nutrition recommendations for golfers.

${search ? `Focus on: "${search}"` : 'Provide 8 comprehensive nutrition recommendations covering all aspects of golf nutrition'}

${category && category !== 'all' ? `Category focus: ${category}` : 'Cover these areas: pre-round, during-round, recovery, hydration, supplements, joint health, mental clarity, energy management'}

Each recommendation should include:
- title: concise title
- category: relevant category (pre_round, hydration, supplements, mental_clarity, recovery, tournament_prep, joint_health, energy_management)
- description: general description
- timing: when to consume (e.g., "2-3 hours before play")
- foods_recommended: array of specific foods/drinks
- scientific_reasoning: evidence-based explanation
- implementation_tips: practical advice
- performance_benefits: array of expected benefits
- common_mistakes: what golfers do wrong
- tour_player_example: how pros apply this
- trending_reason: current relevance

Return ONLY valid JSON with recommendations array.`;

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
          content: 'You are a golf nutrition expert. Return only valid JSON.'
        }, {
          role: 'user',
          content: prompt
        }],
        max_tokens: 4000,
        temperature: 0.7,
        response_format: { type: "json_object" }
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
    const processedData = result.recommendations?.map(item => ({
      ...item,
      foods_recommended: Array.isArray(item.foods_recommended) ? item.foods_recommended : [item.foods_recommended || ''],
      performance_benefits: Array.isArray(item.performance_benefits) ? item.performance_benefits : [item.performance_benefits || '']
    })) || [];

    res.json({ recommendations: processedData });

  } catch (error) {
    console.error('Nutrition recommendations error:', error);
    res.status(500).json({ error: 'Failed to generate nutrition recommendations' });
  }
});

// Generate meal plan
router.post('/meal-plan', async (req, res) => {
  try {
    const { planType, goal } = req.body;

    if (!goal || !goal.trim()) {
      return res.status(400).json({ error: 'Goal is required' });
    }

    const prompt = `As a premier sports nutritionist specializing in elite golf performance, create a comprehensive and highly detailed ${planType} meal plan for: "${goal}"

**CRITICAL REQUIREMENTS:**
- Make this plan exceptionally professional, detailed, and actionable for serious golfers
- Include specific portion sizes, macronutrient breakdowns, and timing precision
- Provide golf-specific performance optimization strategies
- Include recovery protocols and tournament preparation
- Make it scientifically grounded with current sports nutrition research

**Required JSON Structure - FOLLOW THIS EXACTLY:**
{
  "plan_title": "string - compelling professional title",
  "overview": "string - detailed nutritional strategy explanation",
  "weekly_summary": "string - comprehensive nutritional principles and benefits",
  "daily_meal_examples": "string - VERY DETAILED meals with portions, calories, macros. Include 3 full days",
  "shopping_list_summary": "string - EXTENSIVE categorized shopping list with quantities",
  "tournament_modifications": "string - DETAILED pre/during/post tournament protocols",
  "success_tips": "string - COMPREHENSIVE implementation and tracking strategies"
}

**Golf-Specific Elements to Include:**
- Energy timing for 18-hole rounds
- Recovery nutrition for consecutive days of play
- Weather adaptation strategies
- Mental focus nutrition
- Injury prevention through nutrition
- Performance tracking metrics

Make this plan worthy of a PGA Tour professional. Return ONLY valid JSON matching the exact structure above.`;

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
          content: 'You are a golf nutrition expert. Create detailed, practical meal plans.'
        }, {
          role: 'user',
          content: prompt
        }],
        max_tokens: 3000,
        temperature: 0.7,
        response_format: { type: "json_object" }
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

    // Add plan duration
    result.plan_duration = planType === 'weekly' ? '7 days' : '4 weeks';

    res.json(result);

  } catch (error) {
    console.error('Meal plan generation error:', error);
    res.status(500).json({ error: 'Failed to generate meal plan' });
  }
});

// Search nutrition advice
router.get('/search', async (req, res) => {
  try {
    const { query } = req.query;

    if (!query || !query.trim()) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const prompt = `Provide 4 specific nutrition recommendations for golfers regarding: "${query}"

Each recommendation should include:
- title, category, description, timing, foods_recommended (array), scientific_reasoning, implementation_tips, performance_benefits (array), common_mistakes, tour_player_example, trending_reason

Focus on practical, evidence-based advice for golfers. Return valid JSON only.`;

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
          content: 'You are a golf nutrition expert. Provide targeted, practical advice.'
        }, {
          role: 'user',
          content: prompt
        }],
        max_tokens: 2500,
        temperature: 0.7,
        response_format: { type: "json_object" }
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
    const processedData = result.recommendations?.map(item => ({
      ...item,
      foods_recommended: Array.isArray(item.foods_recommended) ? item.foods_recommended : [item.foods_recommended || ''],
      performance_benefits: Array.isArray(item.performance_benefits) ? item.performance_benefits : [item.performance_benefits || '']
    })) || [];

    res.json({ recommendations: processedData });

  } catch (error) {
    console.error('Nutrition search error:', error);
    res.status(500).json({ error: 'Failed to search nutrition advice' });
  }
});

export default router;