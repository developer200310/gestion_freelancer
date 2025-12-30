const app = require("./app");

// Only start the server if we're not running as a Vercel function
if (process.env.NODE_ENV !== "production" || !process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () =>
    console.log("Server running on port", PORT)
  );
}

module.exports = app;
