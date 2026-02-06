import type { NextApiResponse } from "next";

export interface ApiError {
  message: string;
  code?: string;
}

export function isMongoDbConnectionError(error: any): boolean {
  const mongoConnectionErrors = ["ESERVFAIL", "ENOTFOUND", "ECONNREFUSED", "ECONNRESET", "ETIMEDOUT"];
  return mongoConnectionErrors.includes(error?.code) || 
         error?.message?.includes("connect ECONNREFUSED") ||
         error?.message?.includes("querySrv");
}

export function handleApiError(
  error: any,
  res: NextApiResponse,
  defaultMessage = "Internal server error"
) {
  const isDev = process.env.NODE_ENV === "development";
  const isDbError = isMongoDbConnectionError(error);

  // Log the full error
  console.error("API Error:", {
    message: error?.message,
    code: error?.code,
    syscall: error?.syscall,
    hostname: error?.hostname,
    stack: error?.stack,
  });

  // Determine error message and status code
  let statusCode = 500;
  let errorMessage = defaultMessage;

  if (isDbError) {
    statusCode = 503; // Service Unavailable
    errorMessage = "Database connection failed. Please try again.";
  } else if (error?.name === "ValidationError") {
    statusCode = 400;
    errorMessage = "Validation error";
  } else if (error?.code === 11000) {
    statusCode = 400;
    errorMessage = "Duplicate entry";
  }

  // Include error details in development or for debugging
  const responseData: any = {
    message: errorMessage,
    code: error?.code || "UNKNOWN_ERROR",
  };

  if (isDev) {
    responseData.details = error?.message;
    responseData.debugInfo = {
      syscall: error?.syscall,
      hostname: error?.hostname,
    };
  }

  return res.status(statusCode).json(responseData);
}

export function handlePaginatedApiError(
  error: any,
  res: NextApiResponse,
  defaultMessage = "Internal server error"
) {
  const isDev = process.env.NODE_ENV === "development";
  const isDbError = isMongoDbConnectionError(error);

  console.error("API Error:", {
    message: error?.message,
    code: error?.code,
    syscall: error?.syscall,
    hostname: error?.hostname,
    stack: error?.stack,
  });

  let statusCode = 500;
  let errorMessage = defaultMessage;

  if (isDbError) {
    statusCode = 503;
    errorMessage = "Database connection failed. Please try again.";
  } else if (error?.name === "ValidationError") {
    statusCode = 400;
    errorMessage = "Validation error";
  }

  const responseData: any = {
    message: errorMessage,
    code: error?.code || "UNKNOWN_ERROR",
    data: [],
    pagination: {
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
    },
  };

  if (isDev) {
    responseData.details = error?.message;
  }

  return res.status(statusCode).json(responseData);
}
