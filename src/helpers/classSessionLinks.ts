export const getClassSessionId = (date: string) =>
  `session-${date
    .toLowerCase()
    .replaceAll('+', '-plus-')
    .replace(/[^a-z0-9-]+/g, '-')}`

export const getClassSessionHref = (slug: string, date: string) => {
  const id = getClassSessionId(date)
  return `/classes/${slug}?session=${id}#${id}`
}
