import { z } from 'zod';

// Lists are sorted newest first, with the id breaking ties. The cursor holds the last row's
// position ("<time>_<id>") rather than pointing at the row, so paging still works if that
// row is deleted in the meantime.
export const pageQuerySchema = z.object({
  cursor: z.string().regex(/^\d{1,15}_[a-z0-9]{1,40}$/, 'Invalid cursor').optional(),
});

// Prisma filter for the rows after the cursor. idField is the column that breaks ties.
export function afterCursor(cursor, idField = 'id') {
  if (!cursor) return {};
  const [time, id] = cursor.split('_');
  const createdAt = new Date(Number(time));
  return { OR: [{ createdAt: { lt: createdAt } }, { createdAt, [idField]: { lt: id } }] };
}

// Query with take: pageSize + 1, then pass the rows here: the extra row tells us
// whether there is another page. nextCursor is null on the last one.
export function toPage(rows, pageSize, idField = 'id') {
  const page = rows.slice(0, pageSize);
  const last = page.at(-1);
  return {
    rows: page,
    nextCursor: rows.length > pageSize ? `${last.createdAt.getTime()}_${last[idField]}` : null,
  };
}
