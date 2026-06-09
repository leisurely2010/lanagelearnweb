import type { NextApiRequest, NextApiResponse } from 'next'

const authCookieNames = [
  'next-auth.session-token',
  '__Secure-next-auth.session-token',
  'next-auth.csrf-token',
  '__Host-next-auth.csrf-token',
  'next-auth.callback-url',
  '__Secure-next-auth.callback-url',
]

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  const { mode } = req.body

  if (!mode || !['local', 'online'].includes(mode)) {
    return res.status(400).json({ message: 'Invalid mode, must be "local" or "online"' })
  }

  const clearCookies = authCookieNames
    .map((name) => `${name}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Lax`)
  clearCookies.push(
    `db_mode=${mode}; Path=/; SameSite=Lax; Max-Age=${60 * 60 * 24 * 30}`
  )
  res.setHeader('Set-Cookie', clearCookies)
  return res.status(200).json({ mode, reloginRequired: true })
}
