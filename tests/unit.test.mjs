import assert from 'node:assert/strict'
import test from 'node:test'
import { projects, order, skills, skillOrder } from '../src/data.ts'
import { parseCommand } from '../src/commands.ts'

test('both roles include each case study and skill group exactly once', () => {
  for (const role of ['networking', 'devops']) {
    assert.deepEqual([...order[role]].sort(), Object.keys(projects).sort())
    assert.deepEqual(
      [...skillOrder[role]].sort(),
      skills.map((_, i) => i),
    )
  }
  assert.notDeepEqual(order.networking, order.devops)
  assert.notDeepEqual(skillOrder.networking, skillOrder.devops)
})
test('trace recognizes only existing project destinations', () => {
  for (const id of Object.keys(projects)) {
    assert.deepEqual(parseCommand(' Trace  ' + id.toUpperCase() + ' '), {
      verb: 'trace',
      target: id,
    })
  }
  assert.deepEqual(parseCommand('trace'), { verb: 'trace' })
  for (const command of ['trace unknown', 'trace toString', 'trace sdn extra']) {
    assert.deepEqual(parseCommand(command), { verb: 'invalid-target' })
  }
})
test('terminal accepts the fixed shortcuts and rejects extra input', () => {
  for (const verb of ['help', 'whoami', 'projects', 'skills', 'contact', 'clear']) {
    assert.deepEqual(parseCommand(verb), { verb })
  }
  for (const command of ['whoami && whoami', 'help;', 'clear all', '<script>', 'constructor', '']) {
    assert.deepEqual(parseCommand(command), { verb: 'unknown' })
  }
})
