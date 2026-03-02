import express from "express";
import { identifyRouter } from "./routes/identify";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Routes
app.use("/", identifyRouter);

// Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok", message: "Bitespeed Identity Service is running" });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

export default app;
