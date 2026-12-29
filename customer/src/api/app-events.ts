import { Express, Request, Response } from "express";
import { CustomerService } from "../services/customer-service";

const appEvents = (app: Express): void => {
  const service = new CustomerService();

  app.use("/app-events", async (req: Request, res: Response) => {
    const { payload } = req.body as { payload: string };

    await service.SubscribeEvents(payload);

    console.log("============= Shopping ================");
    console.log(payload);
    res.json(payload);
  });
};

export default appEvents;
