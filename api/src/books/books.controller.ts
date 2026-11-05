import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { BooksService } from './books.service';

@Controller()
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  // GET /books or GET /books?genreId=2
  @Get('books')
  findAll(@Query('genreId') genreId?: string) {
    return this.booksService.findAll(genreId ? Number(genreId) : undefined);
  }

  // GET /books/1
  @Get('books/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.findOne(id);
  }

  // GET /genres
  @Get('genres')
  findGenres() {
    return this.booksService.findGenres();
  }
}
