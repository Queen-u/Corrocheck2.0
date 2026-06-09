const express = require("express");
const cors = require("cors");
const { PORT } = require("./config/env");
const scanRoutes = require("./routes/scanRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", scanRoutes);

app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => {
  console.log(`CorroCheck backend running on port ${PORT}`);
});
