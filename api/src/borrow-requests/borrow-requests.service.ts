import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { calculateFine } from './fine-calculator';

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const ids = dto.bookIds?.length
      ? dto.bookIds
      : dto.bookId
        ? [dto.bookId]
        : [];

    if (ids.length === 0) {
      throw new BadRequestException('Provide bookId or a non-empty bookIds array.');
    }

    const defaultDueDate = dto.dueDate
      ? new Date(dto.dueDate)
      : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

    const createdRequests: any[] = [];

    for (const bookId of ids) {
      const book = await this.prisma.book.findUnique({ where: { id: bookId } });
      if (!book) {
        throw new NotFoundException(`Book #${bookId} not found.`);
      }
      if (book.availableCopies < 1) {
        throw new ConflictException(`"${book.title}" currently has no available copies.`);
      }

      const request = await this.prisma.borrowRequest.create({
        data: {
          userId,
          bookId,
          status: BorrowStatus.PENDING,
          dueDate: defaultDueDate,
        },
        include: {
          book: { select: { id: true, title: true, author: true } },
        },
      });
      createdRequests.push(request);
    }

    return createdRequests.length === 1 ? createdRequests[0] : createdRequests;
  }

  async findAll() {
    return this.prisma.borrowRequest.findMany({
      orderBy: { requestedAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true } },
        book: { select: { id: true, title: true, author: true } },
      },
    });
  }

  async findByUser(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      orderBy: { requestedAt: 'desc' },
      include: {
        book: { select: { id: true, title: true, author: true } },
      },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    const existing = await this.prisma.borrowRequest.findUnique({
      where: { id },
      include: { book: true },
    });

    if (!existing) {
      throw new NotFoundException(`Borrow request #${id} not found.`);
    }

    let returnedAt = existing.returnedAt;
    let fineAmount = existing.fineAmount;

    if (dto.status === BorrowStatus.RETURNED) {
      returnedAt = dto.returnedAt ? new Date(dto.returnedAt) : new Date();
      fineAmount = calculateFine(existing.dueDate, returnedAt, dto.ratePerDay ?? 1.0);
    }

    const wasCheckedOut =
      existing.status === BorrowStatus.APPROVED ||
      existing.status === BorrowStatus.BORROWED ||
      existing.status === BorrowStatus.OVERDUE;

    const isCheckingOut =
      dto.status === BorrowStatus.APPROVED ||
      dto.status === BorrowStatus.BORROWED;

    return this.prisma.$transaction(async (tx) => {
      if (!wasCheckedOut && isCheckingOut) {
        if (existing.book.availableCopies < 1) {
          throw new ConflictException('No available copies left to approve this request.');
        }
        await tx.book.update({
          where: { id: existing.bookId },
          data: { availableCopies: { decrement: 1 } },
        });
      }

      if (wasCheckedOut && dto.status === BorrowStatus.RETURNED) {
        await tx.book.update({
          where: { id: existing.bookId },
          data: { availableCopies: { increment: 1 } },
        });
      }

      return tx.borrowRequest.update({
        where: { id },
        data: {
          status: dto.status,
          returnedAt,
          fineAmount,
        },
        include: {
          user: { select: { id: true, name: true, email: true } },
          book: { select: { id: true, title: true, author: true } },
        },
      });
    });
  }
}