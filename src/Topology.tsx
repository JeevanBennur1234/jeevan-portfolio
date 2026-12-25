import { useEffect, useRef, useState } from 'react'
import {
  ReactFlow,
  Handle,
  Position,
  type Node,
  type NodeProps,
  type Edge,
  type EdgeProps,
} from '@xyflow/react'
import { motion, useReducedMotion } from 'motion/react'
import { projects, type ProjectId, type Project } from './data'
import '@xyflow/react/dist/base.css'

type Destination = Node<
  { project: Project; left: boolean; active: boolean; trace: () => void },
  'destination'
>
type Cable = Edge<{ color: string; active: boolean; arrive: () => void }, 'cable'>

function Router() {
  return (
    <div className="router" aria-hidden="true">
      <Handle id="west" type="source" position={Position.Left} />
      <Handle id="east" type="source" position={Position.Right} />
      <svg viewBox="0 0 126 112" fill="none">
        <defs>
          <linearGradient id="face" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#247b80" />
            <stop offset="1" stopColor="#113146" />
          </linearGradient>
          <linearGradient id="side">
            <stop stopColor="#124854" />
            <stop offset=".5" stopColor="#0d2536" />
            <stop offset="1" stopColor="#145866" />
          </linearGradient>
        </defs>
        <path d="M6 71 63 40 120 71 63 102Z" stroke="#52ffe0" opacity=".26" />
        {[16, 0].map((y) => (
          <g key={y} transform={'translate(0 ' + y + ')'}>
            <path
              d="M14 36v16q0 3 4 5l41 22q4 2 8 0l41-22q4-2 4-5V36Z"
              fill="url(#side)"
              stroke="#36b5ac"
            />
            <path
              d="M17 32 59 10q4-2 8 0l42 22q6 4 0 8L67 62q-4 2-8 0L17 40q-6-4 0-8Z"
              fill="url(#face)"
              stroke="#61ead8"
              strokeWidth="1.6"
            />
            <path
              d="m25 51 18 10m-18-6 18 10"
              stroke="#51d9c8"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {[0, 6, 12, 18].map((x) => (
              <circle key={x} cx={82 + x} cy={62 - x * 0.53} r="1.8" fill="#79ffe1" />
            ))}
          </g>
        ))}
        <g stroke="#9ffff0" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="m39 36 16-9m-10-1 10 1-1 6m33 3-16 9m10 1-10-1 1-6M52 42l22-12m-13-5 17 9M48 38l17 9" />
        </g>
      </svg>
    </div>
  )
}

function ProjectNode({ data }: NodeProps<Destination>) {
  const { project, left, active, trace } = data
  const Icon = project.icon
  return (
    <>
      <Handle type="target" position={left ? Position.Right : Position.Left} />
      <button
        className={'destination nodrag nopan' + (active ? ' tracing' : '')}
        style={{ '--accent': project.color }}
        onClick={trace}
        aria-label={project.short + ' — Trace a packet to ' + project.title}
      >
        <Icon size={29} strokeWidth={1.7} />
        {project.short}
      </button>
    </>
  )
}

function NetworkCable({
  sourceX: x,
  sourceY: y,
  targetX: tx,
  targetY: ty,
  data,
}: EdgeProps<Cable>) {
  if (!data) return null
  const dx = Math.sign(tx - x),
    dy = Math.sign(ty - y)
  const mid = (tx + x) / 2
  const r = Math.min(14, Math.abs(tx - x) / 3)
  const path =
    'M ' +
    x +
    ' ' +
    y +
    ' H ' +
    (mid - r * dx) +
    ' Q ' +
    mid +
    ' ' +
    y +
    ' ' +
    mid +
    ' ' +
    (y + r * dy) +
    ' V ' +
    (ty - r * dy) +
    ' Q ' +
    mid +
    ' ' +
    ty +
    ' ' +
    (mid + r * dx) +
    ' ' +
    ty +
    ' H ' +
    tx
  return (
    <g style={{ color: data.color }}>
      <path
        d={path}
        fill="none"
        stroke="currentColor"
        opacity={data.active ? 1 : 0.52}
        strokeWidth="1.6"
      />
      <path d={path} fill="none" stroke="currentColor" strokeDasharray="3 8" strokeWidth="1.8" />
      <circle cx={mid} cy={(ty + y) / 2} r={3} fill="currentColor" className="signal" />
      <circle cx={tx - 4 * dx} cy={ty} r={3} fill="currentColor" />
      {data.active && (
        <motion.circle
          className="packet"
          r="6"
          fill="white"
          stroke={data.color}
          strokeWidth="3"
          style={{ offsetPath: 'path("' + path + '")' }}
          initial={{ offsetDistance: '0%' }}
          animate={{ offsetDistance: '100%' }}
          transition={{ duration: 0.64, ease: 'easeInOut' }}
          onAnimationComplete={data.arrive}
        />
      )}
    </g>
  )
}

const nodeTypes = { destination: ProjectNode, router: Router }
const edgeTypes = { cable: NetworkCable }

export default function Topology({
  ids,
  open,
}: {
  ids: ProjectId[]
  open: (id: ProjectId) => void
}) {
  const area = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [active, setActive] = useState<ProjectId>()
  const reduced = useReducedMotion()
  useEffect(() => {
    const observer = new ResizeObserver((entries) => setWidth(entries[0].contentRect.width))
    observer.observe(area.current!)
    const cancel = () => setActive(undefined)
    window.addEventListener('hashchange', cancel)
    return () => {
      observer.disconnect()
      window.removeEventListener('hashchange', cancel)
    }
  }, [])
  const nodes: Node[] = [
    { id: 'router', type: 'router', position: { x: width / 2 - 63, y: 80 }, data: {} },
  ]
  const edges: Cable[] = []
  ids.forEach((id, i) => {
    const left = i % 2 === 0
    const project = projects[id]
    nodes.push({
      id,
      type: 'destination',
      position: { x: left ? 0 : width - 136, y: i < 2 ? 13 : 171 },
      data: {
        project,
        left,
        active: id === active,
        trace: () => (reduced ? open(id) : setActive(id)),
      },
    })
    edges.push({
      id: 'path-' + id,
      source: 'router',
      sourceHandle: left ? 'west' : 'east',
      target: id,
      type: 'cable',
      data: {
        color: project.color,
        active: id === active,
        arrive: () => {
          setActive(undefined)
          open(id)
        },
      },
    })
  })
  return (
    <div ref={area} className="topology">
      {width > 0 && (
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          nodesDraggable={false}
          nodesConnectable={false}
          nodesFocusable={false}
          edgesFocusable={false}
          elementsSelectable={false}
          panOnDrag={false}
          zoomOnScroll={false}
          zoomOnPinch={false}
          zoomOnDoubleClick={false}
          preventScrolling={false}
          autoPanOnNodeFocus={false}
          aria-label="Trace a packet to a project"
        />
      )}
      <span role="status" className="sr-only">
        {active && 'Tracing to ' + projects[active].title}
      </span>
    </div>
  )
}
