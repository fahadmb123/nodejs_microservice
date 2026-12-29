import { Channel } from "amqplib";
import { Express, Request, Response } from "express";
import { CUSTOMER_SERVICE, SHOPPING_SERVICE } from "../config";
import { ProductService } from "../services/product-service";
import { CreateProductInput } from "../types";
import { PublishMessage } from "../utils";
import UserAuth from "./middlewares/auth";

const productRoutes = (app: Express, channel: Channel): void => {
  const service = new ProductService();

  app.post("/product/create", async (req: Request, res: Response) => {
    const { name, desc, type, unit, price, available, suplier, banner } =
      req.body as CreateProductInput;

    const { data } = await service.CreateProduct({
      name,
      desc,
      type,
      unit,
      price,
      available,
      suplier,
      banner,
    });
    res.json(data);
  });

  app.get("/category/:type", async (req: Request, res: Response) => {
    const type = req.params.type;

    try {
      const { data } = await service.GetProductsByCategory(type);
      res.status(200).json(data);
    } catch (error) {
      res.status(404).json({ error });
    }
  });

  app.get("/whoami", (_req: Request, res: Response) => {
    res.status(200).json({ msg: "/ or /products : I am products Service" });
  });

  app.get("/:id", async (req: Request, res: Response) => {
    const productId = req.params.id;

    try {
      const { data } = await service.GetProductDescription(productId);
      res.status(200).json(data);
    } catch (error) {
      res.status(404).json({ error });
    }
  });

  app.post("/ids", async (req: Request, res: Response) => {
    const { ids } = req.body as { ids: string[] };
    const products = await service.GetSelectedProducts(ids);
    res.status(200).json(products);
  });

  app.put("/wishlist", UserAuth, async (req: Request, res: Response) => {
    const userId = req.user?._id;
    if (!userId) {
      res.status(403).json({ message: "Not Authorized" });
      return;
    }

    const { _id } = req.body as { _id: string };
    const { data } = await service.GetProductPayload(
      userId,
      { productId: _id },
      "ADD_TO_WISHLIST"
    );

    if ("error" in data) {
      res.status(404).json(data);
      return;
    }

    PublishMessage(channel, CUSTOMER_SERVICE, JSON.stringify(data));
    res.status(200).json(data.data.product);
  });

  app.delete(
    "/wishlist/:id",
    UserAuth,
    async (req: Request, res: Response) => {
      const userId = req.user?._id;
      if (!userId) {
        res.status(403).json({ message: "Not Authorized" });
        return;
      }

      const productId = req.params.id;
      const { data } = await service.GetProductPayload(
        userId,
        { productId },
        "REMOVE_FROM_WISHLIST"
      );

      if ("error" in data) {
        res.status(404).json(data);
        return;
      }

      PublishMessage(channel, CUSTOMER_SERVICE, JSON.stringify(data));
      res.status(200).json(data.data.product);
    }
  );

  app.put("/cart", UserAuth, async (req: Request, res: Response) => {
    const userId = req.user?._id;
    if (!userId) {
      res.status(403).json({ message: "Not Authorized" });
      return;
    }

    const { _id, qty } = req.body as { _id: string; qty: number };
    const { data } = await service.GetProductPayload(
      userId,
      { productId: _id, qty },
      "ADD_TO_CART"
    );

    if ("error" in data) {
      res.status(404).json(data);
      return;
    }

    PublishMessage(channel, CUSTOMER_SERVICE, JSON.stringify(data));
    PublishMessage(channel, SHOPPING_SERVICE, JSON.stringify(data));

    res.status(200).json({ product: data.data.product, unit: data.data.qty });
  });

  app.delete("/cart/:id", UserAuth, async (req: Request, res: Response) => {
    const userId = req.user?._id;
    if (!userId) {
      res.status(403).json({ message: "Not Authorized" });
      return;
    }

    const productId = req.params.id;
    const { data } = await service.GetProductPayload(
      userId,
      { productId },
      "REMOVE_FROM_CART"
    );

    if ("error" in data) {
      res.status(404).json(data);
      return;
    }

    PublishMessage(channel, CUSTOMER_SERVICE, JSON.stringify(data));
    PublishMessage(channel, SHOPPING_SERVICE, JSON.stringify(data));

    res.status(200).json({ product: data.data.product, unit: data.data.qty });
  });

  app.get("/", async (_req: Request, res: Response) => {
    try {
      const { data } = await service.GetProducts();
      res.status(200).json(data);
    } catch (error) {
      res.status(404).json({ error });
    }
  });
};

export default productRoutes;
