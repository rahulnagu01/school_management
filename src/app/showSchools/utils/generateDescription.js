// utils/generateDescription.js

export async function generateDescription(formData) {
  try {
    const res = await fetch('/api/generateDescription', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    const data = await res.json();
    if (res.ok && data.description) {
      return data.description;
    } else {
      throw new Error(data.error || "AI could not generate a description.");
    }
  } catch (err) {
    console.error("AI generation error:", err);
    throw err;
  }
}
