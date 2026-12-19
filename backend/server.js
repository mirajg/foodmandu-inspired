import { app } from "./src/app.js";
import { env } from "./src/config/env.js";
import { connectDB } from "./src/db/db.js";

try {
  await connectDB();
  app.listen(env.PORT, () => {
    console.log(`Server running on port ${env.PORT}.`);
  });
} catch (error) {
  console.error("Unable to start the backend:", error);
  process.exitCode = 1;
}
