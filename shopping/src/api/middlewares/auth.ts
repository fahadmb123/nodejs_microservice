import { NextFunction, Request, Response } from "express";
import { ValidateSignature } from "../../utils";

const UserAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const isAuthorized = await ValidateSignature(req);

  if (isAuthorized) {
    next();
    return;
  }
  res.status(403).json({ message: "Not Authorized" });
};

export default UserAuth;
