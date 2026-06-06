import "dotenv/config";
import "./db.js";
import { app } from "./app.js";

const port = Number(process.env.PORT || 3000);

app.listen(port, () => {
  console.log(`Mini-CRM API boilerplate is running on http://localhost:${port}`);
});
