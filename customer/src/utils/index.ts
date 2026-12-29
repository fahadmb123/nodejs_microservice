import amqplib, { Channel, ConsumeMessage } from "amqplib";
import bcrypt from "bcryptjs";
import { Request } from "express";
import jwt from "jsonwebtoken";
import {
  APP_SECRET,
  CUSTOMER_SERVICE,
  EXCHANGE_NAME,
  MSG_QUEUE_URL,
} from "../config";
import { AuthPayload, EventSubscriber } from "../types";

export const GenerateSalt = async (): Promise<string> => {
  return bcrypt.genSalt();
};

export const GeneratePassword = async (
  password: string,
  salt: string
): Promise<string> => {
  return bcrypt.hash(password, salt);
};

export const ValidatePassword = async (
  enteredPassword: string,
  savedPassword: string,
  salt: string
): Promise<boolean> => {
  return (await GeneratePassword(enteredPassword, salt)) === savedPassword;
};

export const GenerateSignature = async (
  payload: AuthPayload
): Promise<string> => {
  return jwt.sign(payload, APP_SECRET, { expiresIn: "30d" });
};

export const ValidateSignature = async (req: Request): Promise<boolean> => {
  try {
    const signature = req.get("Authorization");
    if (!signature) {
      return false;
    }
    const token = signature.split(" ")[1];
    if (!token) {
      return false;
    }
    const payload = jwt.verify(token, APP_SECRET) as AuthPayload;
    req.user = payload;
    return true;
  } catch (error) {
    console.log(error);
    return false;
  }
};

export const FormateData = <T>(data: T): { data: T } => {
  if (data) {
    return { data };
  }
  throw new Error("Data Not found!");
};

export const CreateChannel = async (): Promise<Channel> => {
  const connection = await amqplib.connect(MSG_QUEUE_URL);
  const channel = await connection.createChannel();
  await channel.assertExchange(EXCHANGE_NAME, "direct", { durable: true });
  return channel;
};

export const PublishMessage = (
  channel: Channel,
  service: string,
  msg: string
): void => {
  channel.publish(EXCHANGE_NAME, service, Buffer.from(msg));
  console.log("Sent: ", msg);
};

export const SubscribeMessage = async (
  channel: Channel,
  service: EventSubscriber
): Promise<void> => {
  await channel.assertExchange(EXCHANGE_NAME, "direct", { durable: true });
  const q = await channel.assertQueue("", { exclusive: true });
  console.log(` Waiting for messages in queue: ${q.queue}`);

  await channel.bindQueue(q.queue, EXCHANGE_NAME, CUSTOMER_SERVICE);

  await channel.consume(
    q.queue,
    (msg: ConsumeMessage | null) => {
      if (msg?.content) {
        console.log("the message is:", msg.content.toString());
        void service.SubscribeEvents(msg.content.toString());
      }
      console.log("[X] received");
    },
    {
      noAck: true,
    }
  );
};
