import type { NextApiRequest, NextApiResponse } from 'next'
import { onlinePrisma } from '@/lib/db'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    await onlinePrisma.$queryRaw`SELECT 1`
    res.status(200).json({ online: true })
  } catch {
    res.status(200).json({ online: false })
  }
}
