import type { APIRoute } from 'astro'
import { catalogClasses } from '../data/classes/catalog'
import { navLinks } from '../data/nav'
import { getClassPath } from '../helpers/classSessionLinks'

export const GET: APIRoute = ({ site }) => {
  const paths = [
    ...navLinks.map(({ href }) => href),
    ...catalogClasses.map(({ slug }) => getClassPath(slug)),
  ]
  const entries = paths
    .map((path) => `  <url><loc>${new URL(path, site).href}</loc></url>`)
    .join('\n')

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
  )
}
