import Groq from 'groq-sdk';

const client = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { name, city, state, type, principal, students } = req.body;

    if (!name || !city || !state) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const prompt = `Write a short, professional description for a school:
    - Name: ${name}
    - City: ${city}
    - State: ${state}
    - Type: ${type || 'school'}
    - Principal: ${principal || 'an experienced educator'}
    - Students: ${students || 'many'}
    Description should be 3–4 sentences.`;

    const response = await client.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful assistant that writes school descriptions.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      max_tokens: 150,
    });

    const description =
      response.choices?.[0]?.message?.content || 'No description generated.';

    return res.status(200).json({ description });
  } catch (error) {
    console.error('Error generating description:', error);
    return res.status(500).json({ error: 'Failed to generate description' });
  }
}
