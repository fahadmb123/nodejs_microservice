import { Express, Request, Response } from "express";

const appEvents = (app: Express): void => {
  app.use("/app-events", async (req: Request, res: Response) => {
    const { payload } = req.body as { payload: unknown };

    console.log("============= Shopping ================");
    console.log(payload);

    res.status(200).json({ message: "notified!" });
  });
};

export default appEvents;
