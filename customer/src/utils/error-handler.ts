import { ErrorRequestHandler, NextFunction, Request, Response } from "express";
import { createLogger, transports } from "winston";
import { AppError, STATUS_CODES } from "./app-errors";

const LogErrors = createLogger({
  transports: [
    new transports.Console(),
    new transports.File({ filename: "app_error.log" }),
  ],
});

class ErrorLogger {
  async logError(err: unknown): Promise<boolean> {
    console.log("==================== Start Error Logger ===============");
    LogErrors.log({
      private: true,
      level: "error",
      message: `${new Date().toISOString()}-${JSON.stringify(err)}`,
    });
    console.log("==================== End Error Logger ===============");
    return false;
  }

  isTrustError(error: unknown): error is AppError {
    if (error instanceof AppError) {
      return error.isOperational;
    }
    return false;
  }
}

const ErrorHandler: ErrorRequestHandler = async (
  err: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const errorLogger = new ErrorLogger();

  if (err) {
    await errorLogger.logError(err);
    if (errorLogger.isTrustError(err)) {
      if (err.errorStack) {
        res.status(err.statusCode).json({ message: err.errorStack });
        return;
      }
      res.status(err.statusCode).json({ message: err.message });
      return;
    }
    const statusCode =
      err instanceof AppError ? err.statusCode : STATUS_CODES.INTERNAL_ERROR;
    const message =
      err instanceof Error ? err.message : "Internal Server Error";
    res.status(statusCode).json({ message });
    return;
  }
  next();
};

export default ErrorHandler;
