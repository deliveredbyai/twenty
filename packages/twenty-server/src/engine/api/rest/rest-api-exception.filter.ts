import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

import { type Response } from 'express';

import { HttpExceptionHandlerService } from 'src/engine/core-modules/exception-handler/http-exception-handler.service';
import { MetadataApiException, MetadataApiErrorCode } from './metadata/metadata-api-error.types';

@Catch()
export class RestApiExceptionFilter implements ExceptionFilter {
  constructor(
    private readonly httpExceptionHandlerService: HttpExceptionHandlerService,
  ) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let statusCode: number;
    let errorResponse: any;

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      errorResponse = exception.getResponse();
    } else if (exception instanceof MetadataApiException) {
      statusCode = exception.statusCode;
      errorResponse = {
        error: {
          code: exception.code,
          message: exception.message,
          details: exception.details,
          timestamp: new Date().toISOString(),
          path: (request as any)?.url,
        },
      };
    } else if (exception instanceof Error) {
      // Check for common error patterns to provide better error codes
      const errorCode = this.getErrorCodeFromError(exception);
      statusCode = this.getStatusCodeFromError(exception);
      
      errorResponse = {
        error: {
          code: errorCode,
          message: exception.message,
          timestamp: new Date().toISOString(),
          path: (request as any)?.url,
        },
      };
    } else {
      // Unknown error type
      statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
      errorResponse = {
        error: {
          code: MetadataApiErrorCode.INTERNAL_ERROR,
          message: 'An unexpected error occurred',
          timestamp: new Date().toISOString(),
          path: (request as any)?.url,
        },
      };
    }

    return this.httpExceptionHandlerService.handleError(
      exception as Error | HttpException,
      response,
      statusCode,
      errorResponse,
    );
  }

  private getErrorCodeFromError(error: Error): MetadataApiErrorCode {
    const message = error.message.toLowerCase();
    
    if (message.includes('validation') || message.includes('invalid')) {
      return MetadataApiErrorCode.VALIDATION_ERROR;
    }
    if (message.includes('not found')) {
      return MetadataApiErrorCode.OBJECT_NOT_FOUND;
    }
    if (message.includes('already exists') || message.includes('duplicate')) {
      return MetadataApiErrorCode.OBJECT_ALREADY_EXISTS;
    }
    if (message.includes('required')) {
      return MetadataApiErrorCode.MISSING_REQUIRED_FIELD;
    }
    
    return MetadataApiErrorCode.INTERNAL_ERROR;
  }

  private getStatusCodeFromError(error: Error): number {
    const message = error.message.toLowerCase();
    
    if (message.includes('not found')) {
      return HttpStatus.NOT_FOUND;
    }
    if (message.includes('already exists') || message.includes('duplicate')) {
      return HttpStatus.CONFLICT;
    }
    if (message.includes('validation') || message.includes('invalid')) {
      return HttpStatus.BAD_REQUEST;
    }
    if (message.includes('unauthorized')) {
      return HttpStatus.UNAUTHORIZED;
    }
    if (message.includes('forbidden')) {
      return HttpStatus.FORBIDDEN;
    }
    
    return HttpStatus.INTERNAL_SERVER_ERROR;
  }
}
