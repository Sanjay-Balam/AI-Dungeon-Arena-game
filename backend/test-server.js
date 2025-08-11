const { Elysia } = require("elysia");

const PORT = 4000;

console.log(`Attempting to start minimal server on port ${PORT}...`);

const app = new Elysia()
  .get("/", () => ({ message: "Hello World" }))
  .listen(PORT, () => {
    console.log(`✅ Minimal server running on port ${PORT}`);
  });

console.log("Server setup complete");