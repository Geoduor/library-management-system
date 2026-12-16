import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

// No `role` field on purpose: anyone can call /auth/register, so every new
// account is a PATRON. Librarians come from the seed or an existing librarian.
export class RegisterDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsString()
  @IsNotEmpty()
  name: string;
}
