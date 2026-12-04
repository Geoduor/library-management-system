import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

function parseSlotDateTime(dateStr: string, timeStr: string): Date {
  if (timeStr.includes('T')) {
    return new Date(timeStr);
  }
  const datePart = dateStr.includes('T') ? dateStr.split('T')[0] : dateStr;
  return new Date(`${datePart}T${timeStr.length === 5 ? `${timeStr}:00` : timeStr}`);
}

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async listSpaces() {
    const count = await this.prisma.space.count();
    if (count === 0) {
      await this.prisma.space.createMany({
        data: [
          { name: 'Quiet Study Room A', capacity: 4, location: '1st Floor' },
          { name: 'Collaborative Pod B', capacity: 8, location: '2nd Floor' },
          { name: 'Media & Research Lab', capacity: 12, location: '3rd Floor' },
        ],
      });
    }
    return this.prisma.space.findMany({ orderBy: { id: 'asc' } });
  }

  async create(userId: number, dto: CreateBookingDto) {
    const space = await this.prisma.space.findUnique({
      where: { id: dto.spaceId },
    });
    if (!space) {
      throw new NotFoundException(`Space #${dto.spaceId} not found.`);
    }

    const bookingDate = new Date(dto.date);
    const startDateTime = parseSlotDateTime(dto.date, dto.startTime);
    const endDateTime = parseSlotDateTime(dto.date, dto.endTime);

    if (
      Number.isNaN(bookingDate.getTime()) ||
      Number.isNaN(startDateTime.getTime()) ||
      Number.isNaN(endDateTime.getTime())
    ) {
      throw new BadRequestException('Invalid date or time format.');
    }

    if (endDateTime <= startDateTime) {
      throw new BadRequestException('endTime must be after startTime.');
    }

    const overlappingBooking = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        status: { not: BookingStatus.CANCELLED },
        startTime: { lt: endDateTime },
        endTime: { gt: startDateTime },
      },
    });

    if (overlappingBooking) {
      throw new ConflictException(
        'This study space is already booked during the selected time window.',
      );
    }

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: dto.spaceId,
        date: bookingDate,
        startTime: startDateTime,
        endTime: endDateTime,
        status: BookingStatus.CONFIRMED,
      },
      include: {
        space: { select: { id: true, name: true, capacity: true } },
      },
    });
  }

  async findAll() {
    return this.prisma.booking.findMany({
      orderBy: { startTime: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true } },
        space: { select: { id: true, name: true, capacity: true } },
      },
    });
  }

  async findByUser(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      orderBy: { startTime: 'desc' },
      include: {
        space: { select: { id: true, name: true, capacity: true } },
      },
    });
  }
}