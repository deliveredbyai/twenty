import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import { HttpException, HttpStatus } from '@nestjs/common';
import { RestApiExceptionFilter } from './rest-api-exception.filter';
import { MetadataApiException, MetadataApiErrorCode } from './metadata/metadata-api-error.types';

describe('RestApiExceptionFilter', () => {
  let filter: RestApiExceptionFilter;
  let mockHttpExceptionHandlerService: any;
  let mockResponse: any;
  let mockRequest: any;
  let mockHost: any;

  beforeEach(() => {
    mockHttpExceptionHandlerService = {
      handleError: jest.fn(),
    };

    mockResponse = {
      status: jest.fn(),
      json: jest.fn(),
    };

    mockRequest = {
      url: '/rest/metadata/object',
    };

    mockHost = {
      switchToHttp: jest.fn().mockReturnValue({
        getResponse: () => mockResponse,
        getRequest: () => mockRequest,
      }),
    };

    filter = new RestApiExceptionFilter(mockHttpExceptionHandlerService);
  });

  describe('catch', () => {
    it('should handle HttpException correctly', () => {
      const exception = new HttpException('Not found', HttpStatus.NOT_FOUND);
      
      filter.catch(exception, mockHost);

      expect(mockHost.switchToHttp).toHaveBeenCalled();
      expect(mockHttpExceptionHandlerService.handleError).toHaveBeenCalledWith(
        exception,
        mockResponse,
        HttpStatus.NOT_FOUND,
        undefined
      );
    });

    it('should handle MetadataApiException correctly', () => {
      const exception = new MetadataApiException(
        MetadataApiErrorCode.INVALID_OBJECT_NAME,
        'Invalid object name',
        400,
        { field: 'name' }
      );

      filter.catch(exception, mockHost);

      const expectedErrorResponse = {
        error: {
          code: MetadataApiErrorCode.INVALID_OBJECT_NAME,
          message: 'Invalid object name',
          details: { field: 'name' },
          timestamp: expect.any(String),
          path: '/rest/metadata/object',
        },
      };

      expect(mockHttpExceptionHandlerService.handleError).toHaveBeenCalledWith(
        exception,
        mockResponse,
        400,
        expectedErrorResponse
      );
    });

    it('should handle generic Error with validation message', () => {
      const exception = new Error('Validation failed: name is required');

      filter.catch(exception, mockHost);

      const expectedErrorResponse = {
        error: {
          code: MetadataApiErrorCode.VALIDATION_ERROR,
          message: 'Validation failed: name is required',
          timestamp: expect.any(String),
          path: '/rest/metadata/object',
        },
      };

      expect(mockHttpExceptionHandlerService.handleError).toHaveBeenCalledWith(
        exception,
        mockResponse,
        HttpStatus.BAD_REQUEST,
        expectedErrorResponse
      );
    });

    it('should handle generic Error with not found message', () => {
      const exception = new Error('Object not found');

      filter.catch(exception, mockHost);

      const expectedErrorResponse = {
        error: {
          code: MetadataApiErrorCode.OBJECT_NOT_FOUND,
          message: 'Object not found',
          timestamp: expect.any(String),
          path: '/rest/metadata/object',
        },
      };

      expect(mockHttpExceptionHandlerService.handleError).toHaveBeenCalledWith(
        exception,
        mockResponse,
        HttpStatus.NOT_FOUND,
        expectedErrorResponse
      );
    });

    it('should handle generic Error with already exists message', () => {
      const exception = new Error('Object already exists');

      filter.catch(exception, mockHost);

      const expectedErrorResponse = {
        error: {
          code: MetadataApiErrorCode.OBJECT_ALREADY_EXISTS,
          message: 'Object already exists',
          timestamp: expect.any(String),
          path: '/rest/metadata/object',
        },
      };

      expect(mockHttpExceptionHandlerService.handleError).toHaveBeenCalledWith(
        exception,
        mockResponse,
        HttpStatus.CONFLICT,
        expectedErrorResponse
      );
    });

    it('should handle generic Error with required field message', () => {
      const exception = new Error('Required field is missing');

      filter.catch(exception, mockHost);

      const expectedErrorResponse = {
        error: {
          code: MetadataApiErrorCode.MISSING_REQUIRED_FIELD,
          message: 'Required field is missing',
          timestamp: expect.any(String),
          path: '/rest/metadata/object',
        },
      };

      expect(mockHttpExceptionHandlerService.handleError).toHaveBeenCalledWith(
        exception,
        mockResponse,
        HttpStatus.BAD_REQUEST,
        expectedErrorResponse
      );
    });

    it('should handle unknown error type', () => {
      const exception = 'Unknown error type';

      filter.catch(exception, mockHost);

      const expectedErrorResponse = {
        error: {
          code: MetadataApiErrorCode.INTERNAL_ERROR,
          message: 'An unexpected error occurred',
          timestamp: expect.any(String),
          path: '/rest/metadata/object',
        },
      };

      expect(mockHttpExceptionHandlerService.handleError).toHaveBeenCalledWith(
        exception,
        mockResponse,
        HttpStatus.INTERNAL_SERVER_ERROR,
        expectedErrorResponse
      );
    });
  });

  describe('getErrorCodeFromError', () => {
    it('should return VALIDATION_ERROR for validation messages', () => {
      const error = new Error('validation failed');
      filter['getErrorCodeFromError'](error);
      // Test through the catch method
      filter.catch(error, mockHost);
      
      expect(mockHttpExceptionHandlerService.handleError).toHaveBeenCalledWith(
        error,
        mockResponse,
        HttpStatus.BAD_REQUEST,
        expect.objectContaining({
          error: expect.objectContaining({
            code: MetadataApiErrorCode.VALIDATION_ERROR,
          }),
        })
      );
    });

    it('should return OBJECT_NOT_FOUND for not found messages', () => {
      const error = new Error('object not found');
      filter.catch(error, mockHost);
      
      expect(mockHttpExceptionHandlerService.handleError).toHaveBeenCalledWith(
        error,
        mockResponse,
        HttpStatus.NOT_FOUND,
        expect.objectContaining({
          error: expect.objectContaining({
            code: MetadataApiErrorCode.OBJECT_NOT_FOUND,
          }),
        })
      );
    });

    it('should return INTERNAL_ERROR for unknown messages', () => {
      const error = new Error('some unknown error');
      filter.catch(error, mockHost);
      
      expect(mockHttpExceptionHandlerService.handleError).toHaveBeenCalledWith(
        error,
        mockResponse,
        HttpStatus.INTERNAL_SERVER_ERROR,
        expect.objectContaining({
          error: expect.objectContaining({
            code: MetadataApiErrorCode.INTERNAL_ERROR,
          }),
        })
      );
    });
  });
});
