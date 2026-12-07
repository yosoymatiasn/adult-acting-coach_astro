import { classes } from './classes.ts'
import { sessions } from './sessions.ts'

const recordedClassSlugs = new Set(sessions.map((session) => session.classSlug))

export const catalogClasses = classes
  .filter((classData) => recordedClassSlugs.has(classData.slug))
  .sort((a, b) => a.title.localeCompare(b.title))
