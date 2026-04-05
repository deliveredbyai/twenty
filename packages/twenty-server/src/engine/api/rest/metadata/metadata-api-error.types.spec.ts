import { describe, it, expect } from '@jest/globals';
import { 
  MetadataApiErrorCode, 
  MetadataApiException, 
  createMetadataError 
} from './metadata-api-error.types';

describe('Metadata API Error Types', () => {
  describe('MetadataApiErrorCode', () => {
    it('should have all expected error codes', () => {
      expect(MetadataApiErrorCode.INVALID_OBJECT_NAME).toBeDefined();
      expect(MetadataApiErrorCode.INVALID_FIELD_TYPE).toBeDefined();
      expect(MetadataApiErrorCode.MISSING_REQUIRED_FIELD).toBeDefined();
      expect(MetadataApiErrorCode.OBJECT_ALREADY_EXISTS).toBeDefined();
      expect(MetadataApiErrorCode.OBJECT_NOT_FOUND).toBeDefined();
      expect(MetadataApiErrorCode.INVALID_RELATIONSHIP).toBeDefined();
      expect(MetadataApiErrorCode.VALIDATION_ERROR).toBeDefined();
      expect(MetadataApiErrorCode.INTERNAL_ERROR).toBeDefined();
    });
  });

  describe('MetadataApiException', () => {
    it('should create exception with required properties', () => {
      const exception = new MetadataApiException(
        MetadataApiErrorCode.INVALID_OBJECT_NAME,
        'Invalid object name provided',
        400,
        { fieldName: 'name' }
      );

      expect(exception.code).toBe(MetadataApiErrorCode.INVALID_OBJECT_NAME);
      expect(exception.message).toBe('Invalid object name provided');
      expect(exception.statusCode).toBe(400);
      expect(exception.details).toEqual({ fieldName: 'name' });
      expect(exception.name).toBe('MetadataApiException');
    });

    it('should use default status code 400', () => {
      const exception = new MetadataApiException(
        MetadataApiErrorCode.VALIDATION_ERROR,
        'Validation failed'
      );

      expect(exception.statusCode).toBe(400);
    });

    it('should handle missing details', () => {
      const exception = new MetadataApiException(
        MetadataApiErrorCode.INTERNAL_ERROR,
        'Internal server error'
      );

      expect(exception.details).toBeUndefined();
    });
  });

  describe('createMetadataError', () => {
    it('should create MetadataApiException with all parameters', () => {
      const error = createMetadataError(
        MetadataApiErrorCode.OBJECT_ALREADY_EXISTS,
        'Object already exists',
        { objectName: 'Contact' },
        409
      );

      expect(error).toBeInstanceOf(MetadataApiException);
      expect(error.code).toBe(MetadataApiErrorCode.OBJECT_ALREADY_EXISTS);
      expect(error.message).toBe('Object already exists');
      expect(error.statusCode).toBe(409);
      expect(error.details).toEqual({ objectName: 'Contact' });
    });

    it('should use default status code 400', () => {
      const error = createMetadataError(
        MetadataApiErrorCode.INVALID_FIELD_TYPE,
        'Invalid field type'
      );

      expect(error.statusCode).toBe(400);
    });

    it('should handle missing details', () => {
      const error = createMetadataError(
        MetadataApiErrorCode.MISSING_REQUIRED_FIELD,
        'Required field missing'
      );

      expect(error.details).toBeUndefined();
    });
  });
});
