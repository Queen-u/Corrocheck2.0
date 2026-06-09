require("dotenv").config();

module.exports = {
  PORT: process.env.PORT || 3000,
  ROBOFLOW_API_KEY: process.env.ROBOFLOW_API_KEY || "",
  ROBOFLOW_MODEL_ID: process.env.ROBOFLOW_MODEL_ID || "corrocheck-2-0",
  ROBOFLOW_VERSION: process.env.ROBOFLOW_VERSION || "4",
};
