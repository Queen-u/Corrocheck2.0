const API_KEY = process.env.EXPO_PUBLIC_ROBOFLOW_API_KEY;
const MODEL_ID = process.env.EXPO_PUBLIC_ROBOFLOW_MODEL_ID;
const VERSION = process.env.EXPO_PUBLIC_ROBOFLOW_VERSION;

const ENDPOINT = `https://serverless.roboflow.com/${MODEL_ID}/${VERSION}?api_key=${API_KEY}`;

function uriToBase64(uri) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.onload = () => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(",")[1]);
      reader.onerror = () => reject(new Error("FileReader failed"));
      reader.readAsDataURL(xhr.response);
    };
    xhr.onerror = () => reject(new Error("Failed to read image file"));
    xhr.responseType = "blob";
    xhr.open("GET", uri, true);
    xhr.send(null);
  });
}

export async function predictCorrosionType({ photoUri }) {
  const imageBase64 = await uriToBase64(photoUri);

  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: imageBase64,
  });

  if (!response.ok) {
    throw new Error(`Roboflow request failed (${response.status})`);
  }

  const data = await response.json();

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
