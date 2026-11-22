
class AppError extends Error {
  constructor(first, second) {
    const statusCode =
      typeof first === "number" ? first : second;

    const message =
      typeof first === "number" ? second : first;

    super(message);

    this.statusCode = statusCode || 500;
    this.name = "AppError";

    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
