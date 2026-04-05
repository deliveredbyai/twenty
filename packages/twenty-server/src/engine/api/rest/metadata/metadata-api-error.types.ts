export enum MetadataApiErrorCode {
  INVALID_OBJECT_NAME = 'INVALID_OBJECT_NAME',
  INVALID_FIELD_TYPE = 'INVALID_FIELD_TYPE',
  MISSING_REQUIRED_FIELD = 'MISSING_REQUIRED_FIELD',
  OBJECT_ALREADY_EXISTS = 'OBJECT_ALREADY_EXISTS',
  OBJECT_NOT_FOUND = 'OBJECT_NOT_FOUND',
  INVALID_RELATIONSHIP = 'INVALID_RELATIONSHIP',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  INTERNAL_ERROR = 'INTERNAL_ERROR',
}

export interface MetadataApiError extends Error {
  code: MetadataApiErrorCode;
  details?: Record<string, any>;
  statusCode: number;
}

export class MetadataApiException extends Error implements MetadataApiError {
  constructor(
    public code: MetadataApiErrorCode,
    message: string,
    public statusCode: number = 400,
    public details?: Record<string, any>,
  ) {
    super(message);
    this.name = 'MetadataApiException';
  }
}

export const createMetadataError = (
  code: MetadataApiErrorCode,
  message: string,
  details?: Record<string, any>,
  statusCode: number = 400,
): MetadataApiException => {
  return new MetadataApiException(code, message, statusCode, details);
};
