import fetch from 'node-fetch';

const test = async () => {
  const response = await fetch('http://localhost:3001/api/swing-ai/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      user_email: 'test@test.com',
      video_url: 'test.mp4', 
      analysis_type: 'Driver'
    })
  });
  
  const result = await response.json();
  console.log('AI Response:', JSON.stringify(result, null, 2));
};

test().catch(console.error);