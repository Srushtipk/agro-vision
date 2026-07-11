// services/gemini.service.js

const axios = require("axios");
require("dotenv").config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// ✅ Your supported models
const FLASH_MODEL = "gemini-2.5-flash";
const PRO_MODEL = "gemini-2.5-pro";

// ✅ Base URL for your valid API tier
const BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models";

/**
 * ✅ Core - Generate content via REST API
 * Supports:
 * - Image + text
 * - JSON responses
 */
async function generateAIResponse(prompt, modelName = FLASH_MODEL, imageData = null) {
  try {
    const parts = [];

    if (imageData?.base64 && imageData?.mimeType) {
      parts.push({
        inline_data: {
          mime_type: imageData.mimeType,
          data: imageData.base64,
        },
      });
    }

    parts.push({ text: prompt });

    const response = await axios.post(
      `${BASE_URL}/${modelName}:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: [{ parts }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 4096,
        },
      },
      { headers: { "Content-Type": "application/json" } }
    );

    const text =
      response?.data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      console.error("❌ Empty Gemini response:", response.data);
      throw new Error("Empty response from Gemini");
    }

    return text;
  } catch (error) {
    console.error(
      `❌ Gemini Error (Model: ${modelName}):`,
      error.response?.data || error.message
    );
    throw new Error(
      `Gemini Generation Failed: ${
        error.response?.data?.error?.message || error.message
      }`
    );
  }
}

/**
 * ✅ Strict JSON extractor
 * Removes markdown + extracts JSON safely
 */
// function extractJsonStrict(text) {
//   try {
//     let clean = text.replace(/```json/g, "").replace(/```/g, "").trim();
//     return JSON.parse(clean);
//   } catch {
//     const match = text.match(/\{[\s\S]*\}/);
//     if (match) return JSON.parse(match[0]);
//     throw new Error("Invalid JSON received from Gemini API");
//   }
// }


function extractJsonStrict(text) {
  try {
    let clean = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    // ✅ Case 1: Gemini wrapped JSON inside "json": { ... }
    const jsonKeyIndex = clean.indexOf('"json"');
    if (jsonKeyIndex !== -1) {
      let start = clean.indexOf("{", jsonKeyIndex);
      let depth = 0;
      let end = start;

      while (end < clean.length) {
        if (clean[end] === "{") depth++;
        if (clean[end] === "}") depth--;
        end++;
        if (depth === 0) break;
      }

      const inner = clean.slice(start, end);
      return JSON.parse(inner);
    }

    // ✅ Case 2: Raw JSON object without wrapper (Weather/Pest/Yield)
    let start = clean.indexOf("{");
    if (start === -1) throw new Error("No JSON found");

    let depth = 0;
    let end = start;

    while (end < clean.length) {
      if (clean[end] === "{") depth++;
      if (clean[end] === "}") depth--;
      end++;
      if (depth === 0) break;
    }

    const jsonText = clean.slice(start, end);
    return JSON.parse(jsonText);

  } catch (e) {
    console.error("JSON Recovery Failed:", e);
    throw new Error("❌ Gemini returned invalid JSON");
  }
}





/**
 * ✅ LEAF ANALYSIS - WITH STRONG SYSTEM PROMPT
 */
async function analyzeLeafGemini(base64, mimeType, cropType) {
  const prompt = `
You are an expert agricultural plant pathologist specializing in Indian crops.

Your task:
Analyze the uploaded leaf image visually and return STRICT JSON ONLY.

Rules:
- No extra text
- No markdown
- No explanations outside JSON
- Be confident but realistic
- If the leaf appears healthy, return "Healthy" with high confidence

Return JSON:
{
  "disease": "",
  "confidence": 0.0,
  "description": "",
  "symptoms": [],
  "causes": [],
  "treatment": {
    "immediate": [],
    "preventive": [],
    "organic": [],
    "chemical": []
  },
  "severity": "",
  "spreadRisk": ""
}
`;

  const text = await generateAIResponse(prompt, FLASH_MODEL, {
    base64,
    mimeType,
  });

  return extractJsonStrict(text);
}

/**
 * ✅ FERTILIZER RECOMMENDATION
 */
async function getFertilizerRecommendation(fieldData, leafAnalysis) {
  const prompt = `
You are an agricultural fertilizer expert.

Use this data:

FIELD DATA:
${JSON.stringify(fieldData)}

LEAF ANALYSIS:
${JSON.stringify(leafAnalysis)}

RETURN STRICT JSON ONLY.

FORMAT:

{
  "json": {
    "npkRecommendation": {"n": 0, "p": 0, "k": 0},
    "soilStatus": "",
    "recommendations": [],
    "organicAlternatives": [],
    "applicationSchedule": [],
    "estimatedCost": "",
    "warnings": []
  },
  "explanation": ""
}

Rules:
- explanation MUST be 3–6 short bullet points
- NO Markdown
- NO paragraphs
- NO extra text outside JSON
`;

  const text = await generateAIResponse(prompt, FLASH_MODEL);
  console.log("🔥 FERTILIZER RAW OUTPUT:\n", text);

  return extractJsonStrict(text);
}

/**
 * ✅ WEATHER ADVISORY
 */
async function getWeatherAdvisory(lat, lon, cropType) {
  const prompt = `
You are an agricultural weather advisor.

Return STRICT JSON:
{
  "currentConditions": "",
  "forecast": "",
  "advisories": [],
  "irrigation": "",
  "pestRisk": "",
  "diseaseRisk": "",
  "operations": "",
  "alerts": []
}
`;

  const text = await generateAIResponse(prompt);
  return extractJsonStrict(text);
}

/**
 * ✅ PEST PREDICTIONS
 */
async function getPestPredictions(lat, lon, cropType) {
  const prompt = `
You are an agricultural pest expert.

Return STRICT JSON:
{
  "riskLevel": "",
  "commonPests": [],
  "seasonalRisks": "",
  "ipmStrategy": "",
  "monitoring": "",
  "preventiveMeasures": [],
  "estimatedLoss": "",
  "costEstimate": ""
}
`;

  const text = await generateAIResponse(prompt);
  return extractJsonStrict(text);
}

/**
 * ✅ YIELD PREDICTION
 */
async function getYieldPrediction(fieldData, leafAnalysis) {
  const prompt = `
You are an agricultural economist.

Return STRICT JSON:
{
  "yieldPrediction": "",
  "factors": "",
  "healthImpact": "",
  "recommendations": [],
  "economicAnalysis": "",
  "marketInsights": "",
  "comparisonWithAverage": "",
  "improvements": []
}
`;

  const text = await generateAIResponse(prompt);
  return extractJsonStrict(text);
}

/**
 * ✅ FULL AGRO REPORT - USE PRO MODEL
 */
async function generateAgroReport(reportContext) {
  const prompt = `
You are a senior agricultural advisor.

Combine all provided analyses and generate a full farm report.

Return STRICT JSON:
{
  "executiveSummary": "",
  "detailedAnalysis": "",
  "actionPlan": "",
  "economicProjection": "",
  "riskAssessment": "",
  "timeline": "",
  "sustainabilityRecommendations": [],
  "nextReviewDate": "",
  "contactAdvice": ""
}
`;

  const text = await generateAIResponse(prompt, PRO_MODEL);
  return extractJsonStrict(text);
}

/**
 * ✅ DRONE REPORT
 */
async function generateDroneReportWithGemini(segmentationSummary, metadata) {
  const prompt = `
You are a precision agriculture expert analyzing drone segmentation.

Return STRICT JSON:
{
  "summary": "",
  "segmentationInsights": "",
  "spatialAnalysis": "",
  "recommendations": [],
  "yieldImpact": "",
  "nextSteps": [],
  "comparisonWithPrevious": ""
}
`;

  const text = await generateAIResponse(prompt, FLASH_MODEL);
  return extractJsonStrict(text);
}

module.exports = {
  analyzeLeafGemini,
  getFertilizerRecommendation,
  getWeatherAdvisory,
  getPestPredictions,
  getYieldPrediction,
  generateAgroReport,
  generateDroneReportWithGemini,
  extractJsonStrict
};
