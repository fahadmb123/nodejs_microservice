import { Channel } from "amqplib";
import cors from "cors";
import express, { Express } from "express";
import path from "path";
import { shopping } from "./api";
import { CreateChannel } from "./utils";

const expressApp = async (
  app: Express,
  existingChannel?: Channel
): Promise<void> => {
  app.use(express.json());
  app.use(cors());
  app.use(express.static(path.join(__dirname, "public")));

  const channel = existingChannel ?? (await CreateChannel());
  shopping(app, channel);
};

export default expressApp;
