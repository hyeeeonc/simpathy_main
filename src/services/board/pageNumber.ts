// Prisma's pagination offset is limited to a signed 32-bit integer.
const MAX_OFFSET = 2_147_483_647

export function getPageNumber(value: unknown, pageSize: number) {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return 1

  const page = Number(value)
  return page >= 1 && (page - 1) * pageSize <= MAX_OFFSET ? page : 1
}
