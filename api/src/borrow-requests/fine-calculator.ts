export function calculateFine(
  dueDate: Date | string,
  returnDate: Date | string,
  ratePerDay = 1.0,
): number {
  const due = new Date(dueDate);
  const returned = new Date(returnDate);

  const msPerDay = 1000 * 60 * 60 * 24;
  const diffMs = returned.getTime() - due.getTime();

  if (diffMs <= 0) {
    return 0;
  }

  const overdueDays = Math.ceil(diffMs / msPerDay);
  return Number((overdueDays * ratePerDay).toFixed(2));
}