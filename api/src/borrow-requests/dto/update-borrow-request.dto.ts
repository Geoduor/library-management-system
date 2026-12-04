import { BorrowStatus } from '@prisma/client';
import { IsDateString, IsEnum, IsNumber, IsOptional, Min } from 'class-validator';

export class UpdateBorrowRequestDto {
  @IsEnum(BorrowStatus)
  status!: BorrowStatus;

  @IsOptional()
  @IsDateString()
  returnedAt?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  ratePerDay?: number;
}