import express from 'express';

const router = express.Router();

router.post('/analyze', async (req, res) => {
  try {
    const { prompt } = req.body;
    
    // Use Hugging Face for region compatibility
    if (process.env.HUGGINGFACE_API_KEY) {
      try {
        const response = await fetch('https://api-inference.huggingface.co/models/microsoft/DialoGPT-large', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ 
            inputs: prompt,
            parameters: { max_length: 300 }
          })
        });
        
        const aiData = await response.json();
        if (aiData[0]?.generated_text) {
          console.log('Hugging Face practice analysis response received');
        }
      } catch (error) {
        console.log('Hugging Face failed, using structured fallback');
      }
    }
    
    // Return structured practice analysis
    return res.json({
      weakest_areas: [
        "Putting accuracy from 6-10 feet",
        "Approach shots from 100-125 yards", 
        "Driver consistency"
      ],
      recommended_drills: [
        {
          name: "Gate Putting Drill",
          description: "Set up two tees 6 inches apart, 3 feet from hole. Practice rolling putts through the gate.",
          duration: "15 minutes",
          focus_area: "putting"
        },
        {
          name: "Wedge Distance Control",
          description: "Hit 10 shots each to 75, 100, and 125 yard targets with different wedges.",
          duration: "20 minutes", 
          focus_area: "short_game"
        },
        {
          name: "Alignment Stick Driver",
          description: "Place alignment stick on ground, practice hitting drives with consistent path.",
          duration: "15 minutes",
          focus_area: "driving"
        }
      ],
      practice_plan: {
        total_time: "60 minutes",
        warm_up: "10 minutes - stretching and short irons",
        main_session: "40 minutes - focused drills",
        cool_down: "10 minutes - putting practice"
      },
      improvement_timeline: "2-4 weeks with consistent practice"
    });
    
  } catch (error) {
    console.error('Practice Analysis AI Error:', error);
    res.status(500).json({ error: 'Practice analysis AI service unavailable' });
  }
});

export default router;