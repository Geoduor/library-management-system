import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Controller()
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get('spaces')
  getSpaces() {
    return this.bookingsService.listSpaces();
  }

  @Post('bookings')
  @UseGuards(JwtAuthGuard)
  create(@Req() req: any, @Body() dto: CreateBookingDto) {
    const userId = req.user.userId ?? req.user.sub ?? req.user.id;
    return this.bookingsService.create(userId, dto);
  }

  @Get('bookings/my')
  @UseGuards(JwtAuthGuard)
  findMine(@Req() req: any) {
    const userId = req.user.userId ?? req.user.sub ?? req.user.id;
    return this.bookingsService.findByUser(userId);
  }

  @Get('bookings')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  findAll() {
    return this.bookingsService.findAll();
  }
}