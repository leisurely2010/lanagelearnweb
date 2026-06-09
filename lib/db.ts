import { PrismaClient } from '@prisma/client'
import type { NextApiRequest } from 'next'
import { createLocalStore } from './localStore'

const globalForPrisma = globalThis as unknown as {
  onlinePrisma: PrismaClient | undefined
  localStore: any | undefined
}

const onlinePrisma =
  globalForPrisma.onlinePrisma ??
  new PrismaClient()

const localStore =
  globalForPrisma.localStore ??
  createLocalStore()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.onlinePrisma = onlinePrisma
  globalForPrisma.localStore = localStore
}

function parseDbCookie(req: NextApiRequest): string | null {
  try {
    const cookieHeader = req.headers.cookie
    if (!cookieHeader) return null
    const match = cookieHeader.match(/(?:^|;\s*)db_mode=([^;]*)/)
    return match ? match[1] : null
  } catch {
    return null
  }
}

export function getDb(req?: NextApiRequest): PrismaClient | any {
  if (!req) {
    return onlinePrisma
  }

  const dbMode = parseDbCookie(req)
  if (dbMode === 'local') {
    return localStore
  }

  return onlinePrisma
}

export { onlinePrisma, localStore }
