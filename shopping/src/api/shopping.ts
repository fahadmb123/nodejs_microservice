import { Channel } from "amqplib";
import { Express, Request, Response } from "express";
import { CUSTOMER_SERVICE } from "../config";
import { ShoppingService } from "../services/shopping-service";
import { ShoppingProductInput } from "../types";
import { PublishMessage, SubscribeMessage } from "../utils";
import UserAuth from "./middlewares/auth";

const shoppingRoutes = (app: Express, channel: Channel): void => {
  const service = new ShoppingService();

  void SubscribeMessage(channel, service);

  app.post("/order", UserAuth, async (req: Request, res: Response) => {
    const userId = req.user?._id;
    if (!userId) {
      res.status(403).json({ message: "Not Authorized" });
      return;
    }

    const { txnNumber } = req.body as { txnNumber: string };
    const { data } = await service.PlaceOrder({ _id: userId, txnNumber });
    const payload = await service.GetOrderPayload(userId, data, "CREATE_ORDER");

    if (!("error" in payload)) {
      PublishMessage(channel, CUSTOMER_SERVICE, JSON.stringify(payload));
    }

    res.status(200).json(data);
  });

  app.get("/orders", UserAuth, async (req: Request, res: Response) => {
    const userId = req.user?._id;
    if (!userId) {
      res.status(403).json({ message: "Not Authorized" });
      return;
    }

    const { data } = await service.GetOrders(userId);
    res.status(200).json(data);
  });

  app.put("/cart", UserAuth, async (req: Request, res: Response) => {
    const userId = req.user?._id;
    if (!userId) {
      res.status(403).json({ message: "Not Authorized" });
      return;
    }

    const body = req.body as {
      _id?: string;
      product?: ShoppingProductInput;
      qty?: number;
    };
    const item: ShoppingProductInput = body.product ?? {
      _id: body._id ?? "",
    };
    const { data } = await service.ManageCart(
      userId,
      item,
      body.qty ?? 1,
      false
    );
    res.status(200).json(data);
  });

  app.delete("/cart/:id", UserAuth, async (req: Request, res: Response) => {
    const userId = req.user?._id;
    if (!userId) {
      res.status(403).json({ message: "Not Authorized" });
      return;
    }

    const productId = req.params.id || (req.body as { _id?: string })._id || "";
    const { data } = await service.ManageCart(
      userId,
      { _id: productId },
      0,
      true
    );
    res.status(200).json(data);
  });

  app.get("/cart", UserAuth, async (req: Request, res: Response) => {
    const userId = req.user?._id;
    if (!userId) {
      res.status(403).json({ message: "Not Authorized" });
      return;
    }

    const { data } = await service.GetCart({ _id: userId });
    res.status(200).json(data);
  });

  app.get("/whoami", (_req: Request, res: Response) => {
    res.status(200).json({ msg: "/shoping : I am Shopping Service" });
  });
};

export default shoppingRoutes;
