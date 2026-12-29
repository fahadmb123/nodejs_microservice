import databaseConnection from "./connection";
import { IProduct, IProductDocument } from "./models";
import { ProductRepository } from "./repository/product-repository";

export { databaseConnection, ProductRepository, IProduct, IProductDocument };
