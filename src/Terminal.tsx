import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, SquareTerminal } from 'lucide-react'
import { github, order, projects, skills, skillOrder, type ProjectId, type Role } from './data'

import { commands, parseCommand } from './commands'
type Entry = { command: string; output: ReactNode }

export default function Terminal({ role, open }: { role: Role; open: (id: ProjectId) => void }) {
  const [entries, setEntries] = useState<Entry[]>([])
  const [input, setInput] = useState('')
  const log = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const ids = order[role]
  useEffect(() => {
    const el = log.current!
    el.scrollTop = el.scrollHeight
  }, [entries])

  // Parse a closed vocabulary. Input stays in memory and is rendered only as React text.
  function run(raw: string) {
    const command = raw.trim()
    if (!command) return
    const { verb, target } = parseCommand(command)
    setInput('')
    let output: ReactNode
    switch (verb) {
      case 'clear':
        setEntries([])
        return
      case 'whoami':
        output =
          'Jeevan Bennur · Final-year BE CSE student at KLE Technological University · Class of 2027\nNetworking · Network automation · CloudOps · DevOps'
        break
      case 'skills':
        output = skillOrder[role]
          .map((i) => skills[i].title + '  /  ' + skills[i].items.join(', '))
          .join('\n')
        break
      case 'projects':
        output = ids.map((id) => id.padEnd(8) + projects[id].title).join('\n')
        break
      case 'invalid-target':
      case 'trace':
        if (target) output = 'Portfolio router → ' + projects[target].title
        else
          output = (
            <>
              {verb === 'invalid-target' ? 'Unknown destination. ' : ''}Choose a project or type
              trace followed by its ID.
              <div className="trace-options">
                {ids.map((id) => (
                  <button key={id} onClick={() => run('trace ' + id)}>
                    {id}
                  </button>
                ))}
              </div>
            </>
          )
        break
      case 'contact':
        output = (
          <a href={github} target="_blank" rel="noreferrer">
            GitHub ↗ {github}
          </a>
        )
        break
      case 'help':
        output =
          'whoami   Profile and education\nskills   Skills in profile order\nprojects Project IDs and titles\ntrace    Open a study, e.g. trace sdn\ncontact  GitHub profile\nclear    Clear this terminal\nhelp     Show commands'
        break
      default:
        output = 'Unknown command. Type help to see the available commands.'
    }
    setEntries((previous) => [...previous.slice(-39), { command, output }])
    if (target) open(target)
  }
  return (
    <section className="block-section" id="terminal" aria-labelledby="terminal-title">
      <div className="section-heading">
        <h2 id="terminal-title">Interactive terminal</h2>
      </div>
      <div className="surface console">
        <div className="console-bar">
          <span className="flex items-center gap-2">
            <SquareTerminal size={18} />
            jeevan@portfolio
          </span>
          <span className="mono">Simulated</span>
        </div>
        <div ref={log} className="console-log" role="log" aria-label="Terminal output" tabIndex={0}>
          {!entries.length && (
            <p>
              Type <strong>help</strong> or tap a command below to explore the portfolio.
            </p>
          )}
          {entries.map(({ command, output }, i) => (
            <div className="entry" key={i}>
              <strong>$ {command}</strong>
              <div>{output}</div>
            </div>
          ))}
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            field.current?.focus()
            run(input)
          }}
        >
          <span aria-hidden="true">$</span>
          <input
            ref={field}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={120}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            placeholder="Enter a command"
            aria-label="Terminal command"
          />
          <button aria-label="Run command" type="submit">
            <ArrowRight size={19} />
          </button>
        </form>
        <div className="shortcuts" role="group" aria-label="Terminal shortcuts">
          {commands.map((cmd) => (
            <button key={cmd} onClick={() => run(cmd)}>
              {cmd}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
