const axios = require("axios");
const { ROBOFLOW_API_KEY, ROBOFLOW_MODEL_ID, ROBOFLOW_VERSION } = require("../config/env");

const ENDPOINT = `https://serverless.roboflow.com/${ROBOFLOW_MODEL_ID}/${ROBOFLOW_VERSION}?api_key=${ROBOFLOW_API_KEY}`;

async function classifyImage(imageBase64) {
  const { data } = await axios.post(ENDPOINT, imageBase64, {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });

  // Serverless API: { top, confidence, predictions: [{ class, confidence }, ...] }
  const topClass = data.top || data.predictions?.[0]?.class || "Unknown";
  const topConfidence = data.confidence ?? data.predictions?.[0]?.confidence ?? 0;

  return {
    corrosionType: topClass,
    confidence: Math.round(
      topConfidence > 1 ? topConfidence : topConfidence * 100
    ),
    modelSource: "roboflow",
  };
}

module.exports = { classifyImage };
