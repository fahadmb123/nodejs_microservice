import { Express, Request, Response } from "express";
import { ShoppingService } from "../services/shopping-service";

const appEvents = (app: Express): void => {
  const service = new ShoppingService();

  app.use("/app-events", async (req: Request, res: Response) => {
    const { payload } = req.body as { payload: string };
    console.log("============= Shopping ================");
    console.log(payload);

    await service.SubscribeEvents(payload);
    res.status(200).json({ message: "notified!" });
  });
};

export default appEvents;
