import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('returns 0 when a book is returned on or before the due date', () => {
    const dueDate = new Date('2026-12-10T12:00:00.000Z');
    const earlyReturn = new Date('2026-12-08T10:00:00.000Z');
    const exactReturn = new Date('2026-12-10T12:00:00.000Z');

    expect(calculateFine(dueDate, earlyReturn, 2.0)).toBe(0);
    expect(calculateFine(dueDate, exactReturn, 2.0)).toBe(0);
  });

  it('calculates the overdue fine accurately when returned late', () => {
    const dueDate = new Date('2026-12-10T12:00:00.000Z');
    const lateReturn = new Date('2026-12-14T12:00:00.000Z'); // 4 days late

    expect(calculateFine(dueDate, lateReturn, 1.5)).toBe(6);
  });

  it('rounds partial overdue days up to the next full day', () => {
    const dueDate = new Date('2026-12-10T12:00:00.000Z');
    const twoHoursLate = new Date('2026-12-10T14:00:00.000Z');

    expect(calculateFine(dueDate, twoHoursLate, 2.5)).toBe(2.5);
  });
});