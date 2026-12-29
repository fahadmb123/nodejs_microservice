import { Channel } from "amqplib";
import { Express, Request, Response } from "express";
import { CustomerService } from "../services/customer-service";
import { AddressInput, SignInInput, SignUpInput } from "../types";
import { SubscribeMessage } from "../utils";
import UserAuth from "./middlewares/auth";

const customerRoutes = (app: Express, channel: Channel): void => {
  const service = new CustomerService();

  void SubscribeMessage(channel, service);

  app.post("/signup", async (req: Request, res: Response) => {
    const { email, password, phone } = req.body as SignUpInput;
    const { data } = await service.SignUp({ email, password, phone });
    res.json(data);
  });

  app.post("/login", async (req: Request, res: Response) => {
    const { email, password } = req.body as SignInInput;
    const { data } = await service.SignIn({ email, password });
    res.json(data);
  });

  app.post("/address", UserAuth, async (req: Request, res: Response) => {
    const userId = req.user?._id;
    if (!userId) {
      res.status(403).json({ message: "Not Authorized" });
      return;
    }

    const { street, postalCode, city, country } = req.body as AddressInput;
    const { data } = await service.AddNewAddress(userId, {
      street,
      postalCode,
      city,
      country,
    });
    res.json(data);
  });

  app.get("/profile", UserAuth, async (req: Request, res: Response) => {
    const userId = req.user?._id;
    if (!userId) {
      res.status(403).json({ message: "Not Authorized" });
      return;
    }

    const { data } = await service.GetProfile({ _id: userId });
    res.json(data);
  });

  app.get(
    "/shoping-details",
    UserAuth,
    async (req: Request, res: Response) => {
      const userId = req.user?._id;
      if (!userId) {
        res.status(403).json({ message: "Not Authorized" });
        return;
      }

      const { data } = await service.GetShopingDetails(userId);
      res.json(data);
    }
  );

  app.get("/wishlist", UserAuth, async (req: Request, res: Response) => {
    const userId = req.user?._id;
    if (!userId) {
      res.status(403).json({ message: "Not Authorized" });
      return;
    }

    const { data } = await service.GetWishList(userId);
    res.status(200).json(data);
  });

  app.get("/whoami", (_req: Request, res: Response) => {
    res.status(200).json({ msg: "/customer : I am Customer Service" });
  });
};

export default customerRoutes;
