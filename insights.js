export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { name } = req.body;
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return res.status(400).json({ error: 'Name is required' });
  }

  const cleanName = name.trim().slice(0, 40);

  const prompt = `You are a world-class name oracle with deep knowledge of Indian, South Asian, and global names. Given the name "${cleanName}", respond ONLY with a valid JSON object — no markdown, no explanation, no code fences.

{
  "acrostic": [
    { "letter": "A", "word": "Auspicious", "meaning": "bringing good fortune and blessings" }
  ],
  "origin": "3-4 sentences about the name's linguistic and cultural origin. If it is an Indian name, mention which language it comes from (Sanskrit, Hindi, Tamil, Telugu, Bengali, Marathi, Gujarati, Punjabi, Urdu, etc.), the root word and its meaning, and any religious or mythological significance. If it is a Western or other name, cover its language of origin, root meaning, and spread across cultures.",
  "history": "3-4 sentences tracing the name's journey through history — when it first appeared, how its usage evolved, any notable historical periods or figures that made it popular, how it spread across regions or cultures, and whether its meaning or form changed over time.",
  "facts": [
    "A fascinating or surprising insight about this name — could be numerological, astrological, or cross-cultural",
    "A second interesting fact — personality traits, cultural beliefs, or a unique characteristic associated with this name",
    "A third uplifting or curious detail — maybe about its popularity trends or a unique cultural connection"
  ],
  "celebrities": [
    {
      "name": "Full Name of Celebrity",
      "description": "One sentence: who they are, nationality, what they are known for",
      "wikipedia": "Exact Wikipedia page title (e.g. 'Amitabh Bachchan' or 'Priyanka Chopra')"
    }
  ]
}

Rules:
- acrostic: one entry per letter in "${cleanName}" (ignore spaces). Each word must start with that exact letter and be positive/uplifting. The meaning field is 4-7 words explaining why it is beautiful.
- For Indian names: be very accurate about Sanskrit/regional language roots, meanings, deities associated, etc.
- celebrities: list 3-5 real, well-known people (actors, athletes, politicians, scientists, artists) who share this FIRST name. Mix Indian and international celebrities when relevant. Prioritize famous, easily recognizable people. The wikipedia field must be the EXACT title of their Wikipedia page so images can be fetched.
- If the name is primarily Indian (like Aarav, Priya, Arjun, Kavya, Rohit, Ananya, etc.), include more Indian celebrities.
- Return ONLY the raw JSON object. Absolutely no other text.`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-opus-4-5',
        max_tokens: 1800,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('Anthropic API error:', err);
      return res.status(500).json({ error: 'Failed to contact oracle' });
    }

    const data = await response.json();
    const rawText = data.content?.[0]?.text || '{}';

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      const match = rawText.match(/\{[\s\S]*\}/);
      if (match) {
        parsed = JSON.parse(match[0]);
      } else {
        throw new Error('Invalid JSON from model');
      }
    }

    // Fetch Wikipedia images for celebrities
    if (parsed.celebrities && Array.isArray(parsed.celebrities)) {
      const withImages = await Promise.all(
        parsed.celebrities.map(async (celeb) => {
          try {
            const wikiTitle = encodeURIComponent(celeb.wikipedia || celeb.name);
            const wikiRes = await fetch(
              `https://en.wikipedia.org/w/api.php?action=query&titles=${wikiTitle}&prop=pageimages&format=json&pithumbsize=300&origin=*`
            );
            const wikiData = await wikiRes.json();
            const pages = wikiData?.query?.pages || {};
            const page = Object.values(pages)[0];
            celeb.image = page?.thumbnail?.source || null;
          } catch {
            celeb.image = null;
          }
          return celeb;
        })
      );
      parsed.celebrities = withImages;
    }

    return res.status(200).json(parsed);
  } catch (err) {
    console.error('Handler error:', err);
    return res.status(500).json({ error: 'Oracle encountered an error' });
  }
}
