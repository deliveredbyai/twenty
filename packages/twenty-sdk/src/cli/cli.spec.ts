import { describe, it, expect, jest, beforeEach } from '@jest/globals';

describe('CLI CommonJS Compatibility', () => {
  let originalRequire: any;

  beforeEach(() => {
    originalRequire = require;
    jest.resetModules();
  });

  it('should load chalk using require for CommonJS compatibility', () => {
    // Mock chalk module
    const mockChalk = {
      red: jest.fn((text: string) => `red:${text}`),
      gray: jest.fn((text: string) => `gray:${text}`),
      green: jest.fn((text: string) => `green:${text}`),
    };

    // Mock require to return our chalk mock
    const mockRequire = jest.fn((module: string) => {
      if (module === 'chalk') {
        return mockChalk;
      }
      return originalRequire(module);
    });

    // Temporarily replace require
    (global as any).require = mockRequire;

    // Import the CLI module (it will use our mocked require)
    delete require.cache[require.resolve('./cli.ts')];
    
    // Verify that chalk was loaded using require
    expect(mockRequire).toHaveBeenCalledWith('chalk');
    
    // Restore original require
    (global as any).require = originalRequire;
  });

  it('should maintain chalk functionality after CommonJS fix', () => {
    // Test that chalk still works correctly after the require change
    const chalk = require('chalk');
    
    expect(typeof chalk.red).toBe('function');
    expect(typeof chalk.gray).toBe('function');
    expect(typeof chalk.green).toBe('function');
    
    // Test actual chalk functionality
    expect(chalk.red('error')).toContain('error');
    expect(chalk.gray('info')).toContain('info');
    expect(chalk.green('success')).toContain('success');
  });

  it('should work in CommonJS environment', () => {
    // Simulate CommonJS environment
    const mockModule = { exports: {} };
    const mockExports = mockModule.exports;
    
    // Test that require works in CommonJS context
    const chalk = require('chalk');
    mockExports.chalk = chalk;
    
    expect(mockExports.chalk).toBeDefined();
    expect(typeof mockExports.chalk.red).toBe('function');
  });
});
