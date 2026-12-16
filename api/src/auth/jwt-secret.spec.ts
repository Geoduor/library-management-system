import { getJwtSecret } from './jwt-secret';

describe('getJwtSecret', () => {
  const saved = { ...process.env };

  afterEach(() => {
    process.env = { ...saved };
  });

  it('uses JWT_SECRET when it is set', () => {
    process.env.JWT_SECRET = 'from-env';
    process.env.NODE_ENV = 'production';
    expect(getJwtSecret()).toBe('from-env');
  });

  it('refuses to fall back to the dev secret in production', () => {
    delete process.env.JWT_SECRET;
    process.env.NODE_ENV = 'production';
    expect(() => getJwtSecret()).toThrow('JWT_SECRET must be set in production');
  });

  it('treats an empty JWT_SECRET as missing in production', () => {
    process.env.JWT_SECRET = '';
    process.env.NODE_ENV = 'production';
    expect(() => getJwtSecret()).toThrow();
  });

  it('keeps the dev secret for local development', () => {
    delete process.env.JWT_SECRET;
    process.env.NODE_ENV = 'development';
    expect(getJwtSecret()).toBe('dev-jwt-secret');
  });
});
