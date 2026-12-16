import { ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';

describe('AuthService.register', () => {
  const pipe = new ValidationPipe({ whitelist: true });

  function makeService() {
    const create = jest.fn(async ({ data }) => ({
      id: 1,
      email: data.email,
      name: data.name,
      role: data.role,
      createdAt: new Date(),
    }));
    const prisma = {
      user: { findUnique: jest.fn().mockResolvedValue(null), create },
    };
    const jwt = new JwtService({ secret: 'test-secret' });
    return { service: new AuthService(prisma as never, jwt), create };
  }

  // Runs the body through the same global pipe as main.ts, so this is what
  // the controller would really hand to the service.
  async function asRequestBody(body: object): Promise<RegisterDto> {
    return pipe.transform(body, { type: 'body', metatype: RegisterDto });
  }

  it('makes a self-registered account a PATRON even when the body asks for LIBRARIAN', async () => {
    const { service, create } = makeService();
    const dto = await asRequestBody({
      email: 'mallory@example.com',
      password: 'Password123!',
      name: 'Mallory',
      role: 'LIBRARIAN',
    });

    expect(dto).not.toHaveProperty('role');

    const result = await service.register(dto);

    expect(create.mock.calls[0][0].data.role).toBe(Role.PATRON);
    expect(result.user.role).toBe(Role.PATRON);
  });

  it('puts PATRON in the token for a self-registered account', async () => {
    const { service } = makeService();
    const dto = await asRequestBody({
      email: 'mallory@example.com',
      password: 'Password123!',
      name: 'Mallory',
      role: 'LIBRARIAN',
    });

    const { access_token } = await service.register(dto);
    const payload = new JwtService({ secret: 'test-secret' }).decode(access_token);

    expect(payload.role).toBe(Role.PATRON);
  });
});
