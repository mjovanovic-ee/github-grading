// Uslov za vremenski period (od/do) nad zadatim poljem datuma.
export function uPeriodu(od?: Date, doDatuma?: Date) {
  return od || doDatuma ? { ...(od && { gte: od }), ...(doDatuma && { lte: doDatuma }) } : undefined;
}
