const { createApp } = require("./app");
const { createPool, createRepository } = require("./db");

const pool = createPool();
const app = createApp(createRepository(pool));
const port = Number(process.env.PORT || 3000);

app.listen(port, () => {
  console.log(`Wiremit API listening on port ${port}`);
});
