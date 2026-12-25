import { projects, type ProjectId } from './data.ts'

export const commands = [
  'help',
  'whoami',
  'skills',
  'projects',
  'trace',
  'contact',
  'clear',
] as const
type Command = {
  verb: (typeof commands)[number] | 'unknown' | 'invalid-target'
  target?: ProjectId
}

export function parseCommand(raw: string): Command {
  const [name, ...args] = raw.trim().toLowerCase().split(/\s+/)
  const verb = commands.find((item) => item === name)
  if (!verb) return { verb: 'unknown' }
  if (!args.length) return { verb }
  if (verb !== 'trace') return { verb: 'unknown' }
  const target = Object.values(projects).find((project) => project.id === args[0])?.id
  return args.length === 1 && target ? { verb, target } : { verb: 'invalid-target' }
}
