import { Cpu, ShieldCheck, LockKeyhole, Layers } from 'lucide-react'
import type { Project } from './data'

const motifs = { netops: Cpu, sdn: ShieldCheck, secure: LockKeyhole, vxlan: Layers }

export default function ProjectArt({ project }: { project: Project }) {
  const id = project.id
  const Icon = motifs[id]
  return (
    <svg
      className="project-art"
      viewBox="0 0 240 230"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
    >
      <defs>
        <pattern id={id + '-grid'} width="44" height="24" patternUnits="userSpaceOnUse">
          <path d="m0 0 44 24m0-24L0 24" opacity=".18" strokeWidth=".7" />
        </pattern>
        <linearGradient id={id + '-top'} x2="0.3" y2="1">
          <stop stopColor="currentColor" stopOpacity=".58" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".12" />
        </linearGradient>
        <linearGradient id={id + '-sides'}>
          <stop stopColor="currentColor" stopOpacity=".1" />
          <stop offset=".48" stopColor="currentColor" stopOpacity=".38" />
          <stop offset=".51" stopColor="currentColor" stopOpacity=".07" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".22" />
        </linearGradient>
      </defs>
      <path fill={'url(#' + id + '-grid)'} stroke="none" d="M0 0h240v230H0z" />
      <g strokeWidth="1.2">
        {[1, -1].map((scale) => (
          <g key={scale} transform={'translate(132 132) scale(' + scale + ' 1)'}>
            {[0, 1, 2].map((i) => (
              <g key={i} transform={'translate(' + i * 13 + ' ' + -i * 7 + ')'}>
                <path opacity=".55" d="M15 21 60 46h22l38 21M15-21 60-46h22l38-21" />
                <circle cx="60" cy="46" r="2" fill="currentColor" />
                <circle cx="60" cy="-46" r="2" fill="currentColor" />
              </g>
            ))}
          </g>
        ))}
      </g>
      {[24, 12, 0].map((offset) => (
        <g
          opacity={1 - offset / 38}
          key={offset}
          transform={'translate(132 ' + (126 + offset) + ')'}
        >
          <path d="M-65 0v7q0 3 4 5l55 30q6 3 12 0l55-30q4-2 4-5V0" fill="#09131e" />
          <path
            d="M-65 0v7q0 3 4 5l55 30q6 3 12 0l55-30q4-2 4-5V0"
            fill={'url(#' + id + '-sides)'}
          />
          <path
            d="M-61-4-6-34Q0-37 6-34L61-4Q69 0 61 4L6 34Q0 37-6 34L-61 4Q-69 0-61-4Z"
            fill="#0a1320"
          />
          <path
            d="M-61-4-6-34Q0-37 6-34L61-4Q69 0 61 4L6 34Q0 37-6 34L-61 4Q-69 0-61-4Z"
            fill={'url(#' + id + '-top)'}
          />
          <path d="M-47 0 0-26 47 0 0 26Z" strokeDasharray="3 3" opacity=".7" />
        </g>
      ))}
      <g transform="translate(132 84)">
        <path d="M-35 0v44m70-44v44M0 0v58" strokeDasharray="3 4" opacity=".7" />
        <Icon x="-34" y="-33" size={68} strokeWidth={1.2} fill="#101d2c" className="art-icon" />
        <path d="M-32-32h-8v8m72-8h8v8m0 48v8h-8m-64 0h-8v-8" opacity=".58" />
      </g>
    </svg>
  )
}
