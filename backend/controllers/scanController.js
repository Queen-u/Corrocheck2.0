const { classifyImage } = require("../services/roboflowService");

async function predict(req, res) {
  const { imageBase64 } = req.body;

  if (!imageBase64) {
    return res.status(400).json({ error: "imageBase64 is required" });
  }

  try {
    const result = await classifyImage(imageBase64);
    res.json(result);
  } catch (error) {
    console.error("Prediction error:", error.message);
    res.status(500).json({ error: "Prediction failed", details: error.message });
  }
}

module.exports = { predict };
