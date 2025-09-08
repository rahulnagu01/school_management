'use client';
import { useState } from "react";
import { generateDescription } from "../app/showSchools/utils/generateDescription";

export default function ShowDescription({ formData, setFormData }) {
  const [aiGenerating, setAiGenerating] = useState(false);

  const handleGenerate = async () => {
    setAiGenerating(true);
    try {
      const description = await generateDescription(formData);
      setFormData(prev => ({ ...prev, description }));
    } catch {
      alert("Failed to generate description.");
    } finally {
      setAiGenerating(false);
    }
  };

  return (
    <div>
      <textarea
        value={formData.description || ""}
        onChange={e => setFormData({ ...formData, description: e.target.value })}
        placeholder="Description"
        rows={3}
        style={{ width: "100%", marginTop: "8px" }}
      />
      <button
        onClick={handleGenerate}
        disabled={aiGenerating}
        style={{ marginTop: "6px" }}
      >
        {aiGenerating ? "Generating..." : "Auto-generate with AI"}
      </button>
    </div>
  );
}
