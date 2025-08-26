import { createApp } from '../src/web';

describe('Web Module', () => {
  it('should create an express app', () => {
    const app = createApp();
    expect(app).toBeDefined();
    expect(typeof app).toBe('function'); // Express app is a function
  });
});