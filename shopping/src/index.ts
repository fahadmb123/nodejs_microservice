import express from "express";
import { PORT } from "./config";
import { databaseConnection } from "./database";
import expressApp from "./express-app";

const StartServer = async (): Promise<void> => {
  const app = express();

  await databaseConnection();

  await expressApp(app);

  app
    .listen(PORT, () => {
      console.log(`listening to port ${PORT}`);
    })
    .on("error", (err: Error) => {
      console.log(err);
      process.exit(1);
    });
};

void StartServer();
