const { GoogleGenAI } = require('@google/genai');

const apiKey = process.env.GEMINI_API_KEY;
let ai;
if (apiKey) {
  ai = new GoogleGenAI({ apiKey });
}

// ✅ Safe JSON parser
function safeParseJSON(text) {
  try {
    return JSON.parse(text);
  } catch (e) {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch (err) {
        return null;
      }
    }
    return null;
  }
}

// ✅ Validate structure
function validateOutput(data) {
  return (
    data &&
    Array.isArray(data.captions) &&
    Array.isArray(data.taglines) &&
    Array.isArray(data.adCopies)
  );
}

exports.generateContent = async (productName, audience, goal, tone, context = "") => {
  const prompt = `
    You are an expert AI Marketing Agent.
    Product: ${productName}
    Target Audience: ${audience}
    Goal: ${goal}
    Tone: ${tone}
    Context from past successful campaigns: ${context}

    Generate marketing content in English AND Hindi.

    RULES:
    - Return ONLY valid JSON, no markdown, no extra text
    - No trailing commas
    - Must be parseable by JSON.parse()
    - Include an "engagementScore" (integer 70-99) for every item
    - Generate EXACTLY: 5 captions, 5 taglines, 3 adCopies
    - For each adCopy, add an "imagePrompt" field: a short, vivid, photorealistic image description (max 20 words) that is highly specific to '${productName}' targeting '${audience}' for '${goal}'

    Output MUST follow this exact JSON structure:
    {
      "captions": [
        {"text": "Caption 1 in English", "language": "en", "engagementScore": 88},
        {"text": "Caption 2 in English", "language": "en", "engagementScore": 85},
        {"text": "Caption 3 in Hindi", "language": "hi", "engagementScore": 84},
        {"text": "Caption 4 in English", "language": "en", "engagementScore": 90},
        {"text": "Caption 5 in Hindi", "language": "hi", "engagementScore": 87}
      ],
      "taglines": [
        {"text": "Tagline 1", "language": "en", "engagementScore": 92},
        {"text": "Tagline 2", "language": "en", "engagementScore": 88},
        {"text": "Tagline 3", "language": "hi", "engagementScore": 85},
        {"text": "Tagline 4", "language": "en", "engagementScore": 89},
        {"text": "Tagline 5", "language": "hi", "engagementScore": 86}
      ],
      "adCopies": [
        {"text": "Full ad copy 1", "language": "en", "engagementScore": 95, "imagePrompt": "specific product scene description"},
        {"text": "Full ad copy 2", "language": "hi", "engagementScore": 91, "imagePrompt": "Hindi-context marketing scene"},
        {"text": "Full ad copy 3", "language": "en", "engagementScore": 88, "imagePrompt": "lifestyle shot with the product"}
      ]
    }
  `;

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      let text = response.text || "";

      // ✅ Remove markdown if present
      text = text.replace(/```json|```/g, '').trim();

      const parsed = safeParseJSON(text);

      if (!parsed || !validateOutput(parsed)) {
        throw new Error("Invalid AI response structure");
      }

      return parsed;

    } catch (error) {
      console.error("Gemini API Error, falling back to mock:", error);
      return getMockContent(productName, tone);
    }
  } else {
    return getMockContent(productName, tone);
  }
};

function getMockContent(product, tone) {
  return {
    captions: [
      { text: `Discover the magic of ${product}!`, language: "en", engagementScore: 85 },
      { text: `Level up your life with ${product}.`, language: "en", engagementScore: 90 },
      { text: `अपना जीवन बदलें ${product} के साथ।`, language: "hi", engagementScore: 88 },
      { text: `The ultimate solution: ${product}.`, language: "en", engagementScore: 82 },
      { text: `बेहतरीन अनुभव: ${product} !`, language: "hi", engagementScore: 89 }
    ],
    taglines: [
      { text: `Experience ${product} like never before.`, language: "en", engagementScore: 92 },
      { text: `Simply better.`, language: "en", engagementScore: 75 },
      { text: `सरल। बेहतर।`, language: "hi", engagementScore: 80 },
      { text: `Your daily companion.`, language: "en", engagementScore: 85 },
      { text: `आपका सच्चा साथी।`, language: "hi", engagementScore: 87 }
    ],
    adCopies: [
      { text: `Looking for the perfect way to reach your goals? Try ${product} today and see the difference. With our new technology, your success is guaranteed.`, language: "en", engagementScore: 95 },
      { text: `क्या आप सफलता की तलाश में हैं? आज ही ${product} अपनाएं और फर्क देखें!`, language: "hi", engagementScore: 91 },
      { text: `Don't miss out on the offer of the year for ${product}. Limited time only!`, language: "en", engagementScore: 88 }
    ]
  };
}