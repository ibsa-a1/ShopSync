require("dotenv").config();
const app = require("./app");
const { connectDB } = require("./src/config/db");
const bot = require("./src/config/telegram");

const PORT = process.env.PORT || 5000;

async function startServer() {
  await connectDB();

  const server = app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);

    if (!bot) {
      console.log("[telegram] Webhook not registered yet; configure BOT_TOKEN when bot routes are ready.");
    }
  });

  return server;
}

startServer().catch((err) => {
  console.error("[server] Failed to start:", err);
  process.exit(1);
});
