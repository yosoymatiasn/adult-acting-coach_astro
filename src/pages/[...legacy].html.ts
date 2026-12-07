import type { APIRoute } from 'astro'
import { classes } from '../data/classes/classes'
import { navLinks } from '../data/nav'
import { getClassPath } from '../helpers/classSessionLinks'

export const prerender = false

const pagePaths = new Set([
  ...navLinks.map(({ href }) => href),
  ...classes.map(({ slug }) => getClassPath(slug)),
])

export const ALL: APIRoute = ({ params, url, request, redirect }) => {
  const legacyPath = params.legacy?.replace(/(?:^|\/)index$/, '') ?? ''
  const target = legacyPath ? `/${legacyPath}/` : '/'

  if (!pagePaths.has(target)) return new Response(null, { status: 404 })

  const status =
    request.method === 'GET' || request.method === 'HEAD' ? 301 : 308
  return redirect(target + url.search, status)
}
