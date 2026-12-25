import { useEffect, useRef, useState } from 'react'
import { CircleCheck, RotateCcw, TriangleAlert, Zap } from 'lucide-react'

type Phase = 'normal' | 'violation' | 'recovered'
const controllers = ['ctrl_01', 'ctrl_02', 'ctrl_03']

export default function IntegritySimulation() {
  const [phase, setPhase] = useState<Phase>('normal')
  const monitor = useRef<HTMLElement>(null)
  const failed = phase === 'violation'
  // Match the project's dashboard simulator. No network access or controller keys.
  useEffect(() => {
    if (!failed) return
    monitor.current?.scrollIntoView({ block: 'center', behavior: 'instant' })
    const timeout = window.setTimeout(() => setPhase('recovered'), 10000)
    return () => window.clearTimeout(timeout)
  }, [failed])

  return (
    <section ref={monitor} className="integrity" aria-labelledby="monitor-name">
      <div className="monitor-title">
        <h3 id="monitor-name">Controller status</h3>
        <span className="mono">Simulation</span>
      </div>
      <p>
        Break It models a corrupted state hash and signature on ctrl_02. Only this browser view
        changes.
      </p>
      <div className="controllers">
        {controllers.map((id) => {
          const invalid = failed && id === 'ctrl_02'
          const Status = invalid ? TriangleAlert : CircleCheck
          return (
            <div key={id} className={invalid ? 'invalid' : ''}>
              <span>{id}</span>
              <Status size={18} />
              {invalid ? 'Violation' : 'Healthy'}
            </div>
          )
        })}
      </div>
      <div className="verification" role="status" aria-atomic="true">
        <strong className={failed ? 'invalid' : ''}>
          {failed
            ? 'Verification failed'
            : phase === 'recovered'
              ? 'State restored · Verification passed'
              : 'Verification passed'}
        </strong>
        <span>
          {failed
            ? 'Local chain invalid · Peer signature invalid'
            : 'Local chain intact · Peer signature valid'}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        <button className="btn primary" disabled={failed} onClick={() => setPhase('violation')}>
          <Zap size={16} />
          Break It
        </button>
        <button className="btn" onClick={() => setPhase('normal')}>
          <RotateCcw size={15} />
          Reset
        </button>
      </div>
      {phase !== 'normal' && (
        <div role={failed ? 'alert' : 'note'} className={'events' + (failed ? ' invalid' : '')}>
          <strong>{failed ? 'Integrity alerts · ctrl_02' : 'Previous alerts · ctrl_02'}</strong>
          <p>
            <code>HASH_MISMATCH</code> The local SHA3-256 chain failed its integrity check.
          </p>
          <p>
            <code>SIG_INVALID</code> A peer could not verify the ECDSA P-256 signature.
          </p>
          <p>
            {failed
              ? 'The simulation restores the state after 10 seconds.'
              : 'The simulation has restored the original state. Reset clears this history.'}
          </p>
        </div>
      )}
    </section>
  )
}
