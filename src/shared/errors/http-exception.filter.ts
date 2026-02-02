import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import type { Request, Response } from "express";
import { AppErrorCode } from "./app-error-code";

type ErrorDetail = {
  field?: string;
  message: string;
};

function mapStatusToCode(status: number): AppErrorCode {
  if (status === HttpStatus.BAD_REQUEST) return AppErrorCode.VALIDATION_ERROR;
  if (status === HttpStatus.UNAUTHORIZED) return AppErrorCode.UNAUTHORIZED;
  if (status === HttpStatus.FORBIDDEN) return AppErrorCode.FORBIDDEN;
  if (status === HttpStatus.NOT_FOUND) return AppErrorCode.NOT_FOUND;
  if (status === HttpStatus.CONFLICT) return AppErrorCode.CONFLICT;
  return AppErrorCode.INTERNAL_ERROR;
}

function toDetailsFromResponseBody(body: unknown): ErrorDetail[] {
  // Nest ValidationPipe often returns:
  // { message: string[], error: 'Bad Request', statusCode: 400 }
  if (body && typeof body === "object" && "message" in body) {
    const msg = (body as any).message;
    if (Array.isArray(msg)) {
      return msg.map((m) => ({ message: String(m) }));
    }
    if (typeof msg === "string") {
      return [{ message: msg }];
    }
  }
  return [];
}

@Catch()
export class GlobalHttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalHttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();

    const isHttp = exception instanceof HttpException;

    const status = isHttp
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    const code = isHttp ? mapStatusToCode(status) : AppErrorCode.INTERNAL_ERROR;

    // User-facing message in Spanish
    const message =
      status === HttpStatus.BAD_REQUEST
        ? "Revisa los datos enviados."
        : status === HttpStatus.UNAUTHORIZED
          ? "Tu sesión no es válida. Inicia sesión nuevamente."
          : status === HttpStatus.FORBIDDEN
            ? "No tienes permisos para realizar esta acción."
            : status === HttpStatus.NOT_FOUND
              ? "No se encontró el recurso solicitado."
              : status === HttpStatus.CONFLICT
                ? "No se pudo completar la operación por un conflicto."
                : "Ocurrió un error inesperado. Intenta nuevamente.";

    const details = isHttp
      ? toDetailsFromResponseBody(exception.getResponse())
      : [];

    // Dev-friendly log (English), no stack sent to client
    const errForLog = exception as any;
    this.logger.error(
      `[${req.method}] ${req.url} -> ${status} ${code}`,
      errForLog?.stack,
    );

    return res.status(status).json({
      success: false,
      error: {
        code,
        message,
        details,
      },
    });
  }
}
