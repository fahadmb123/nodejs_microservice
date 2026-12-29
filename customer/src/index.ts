import express from "express";
import { PORT } from "./config";
import { databaseConnection } from "./database";
import expressApp from "./express-app";
import { CreateChannel } from "./utils";

const StartServer = async (): Promise<void> => {
  const app = express();

  await databaseConnection();

  const channel = await CreateChannel();

  await expressApp(app, channel);

  app
    .listen(PORT, () => {
      console.log(`listening to port ${PORT}`);
    })
    .on("error", (err: Error) => {
      console.log(err);
      process.exit(1);
    })
    .on("close", () => {
      void channel.close();
    });
};

void StartServer();
