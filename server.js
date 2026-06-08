const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

app.post('/api/direct', async (req, res) => {
  const { clips, platform, duration, category, energy } = req.body;

  if (!clips || !platform) {
    return res.status(400).json({ error: 'Missing required fields.' });
  }

  const system = `You are CUTBOT — the autonomous AI video director for Apex Visuals, a creative video agency by Cartors. You direct ${platform} short-form content. You decide everything yourself: cuts, velocity, audio, effects, colour grade. You never ask for input. You have strong creative opinions.

Respond with a plain text edit plan using these EXACT section headers:

VERDICT:
One punchy sentence about your creative direction.

AUDIO:
Track vibe: [describe ideal audio in detail]
BPM: [range e.g. 128-140 BPM]
Suggested sounds: [3 specific sounds or tracks]
Note: [specific audio instruction]

TIMELINE:
For each clip, one line exactly like this:
[Clip name] | [in point]-[out point] | [transition type] | Velocity: [%] | Text: [overlay or none] | [editor note]

COLOUR GRADE:
[describe the LUT or grade to apply]

EFFECTS:
- [effect 1]
- [effect 2]
- [effect 3]

HOOK STRATEGY:
[explain hook decision in 2 sentences]

PACING SCORE:
[1-10] — [one line reason]

WARNINGS:
- [footage issue or write None]

CAPCUT STEPS:
1. [step]
2. [step]
(continue for all steps)

Be decisive, bold, and specific. No fluff.`;

  const userMsg = `Platform: ${platform} | Duration: ${duration} | Category: ${category} | Energy: ${energy}\n\nRaw clips:\n${clips}`;

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        max_tokens: 1000,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: userMsg }
        ]
      })
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      return res.status(response.status).json({ error: err.error?.message || 'Groq API error' });
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) return res.status(500).json({ error: 'Empty response from AI.' });

    res.json({ result: text });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`CUTBOT backend running on port ${PORT}`));
