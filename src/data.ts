import {
  BrainCircuit,
  ShieldCheck,
  LockKeyhole,
  Layers,
  Network,
  Workflow,
  Shield,
  Activity,
  type LucideIcon,
} from 'lucide-react'

export type Role = 'networking' | 'devops'
export type ProjectId = 'netops' | 'sdn' | 'secure' | 'vxlan'
export const github = 'https://github.com/JeevanBennur1234'
export type Project = {
  repository?: string
  outcome: string
  id: ProjectId
  title: string
  short: string
  label: string
  color: string
  icon: LucideIcon
  intro: string
  tags: string[]
  details: [string, string][]
}

export const projects: Record<ProjectId, Project> = {
  netops: {
    id: 'netops',
    repository: github + '/Agentic-ai-netops-guardrail',
    outcome:
      'After an administrative port shutdown, Spanning Tree restored connectivity over the alternate link in all five validated lab trials.',
    title: 'Agentic AI-NetOps Guardrail',
    short: 'AI-NetOps',
    label: 'Network automation',
    icon: BrainCircuit,
    color: '#54e6d1',
    intro: 'A safety layer that checks AI-proposed network changes before they reach a switch.',
    tags: ['Python', 'Mininet', 'Open vSwitch', 'Ryu'],
    details: [
      [
        'Design decisions',
        'The AI proposes a change. A separate verifier checks topology and reachability. An operator approves the proposal, then the system checks it again before execution. The default mode is a dry run.',
      ],
      [
        'Trade-offs',
        'Human review adds a step to remediation. The verifier checks specific connectivity conditions and cannot guarantee every possible packet path.',
      ],
      [
        'What failed',
        'Two trials started with complete packet loss before the fault was injected. They were inconclusive because there was no healthy baseline.',
      ],
      [
        'Debugging',
        'The controller was updated to clear stale spanning-tree state on reconnect. The test harness waits for fresh telemetry, the expected forwarding state and three consecutive loss-free probes.',
      ],
      [
        'Measured results',
        'Across five validated 90-second trials in a Mininet, Open vSwitch and Ryu lab, median recovery was 9.048 seconds. Recovery ranged from 9.042 to 10.131 seconds. These results measure Spanning Tree reconvergence in an emulated lab. The AI proposal step was outside the experiment.',
      ],
    ],
  },
  sdn: {
    id: 'sdn',
    title: 'SDN Integrity Monitor',
    short: 'SDN Monitor',
    label: 'Network security',
    icon: ShieldCheck,
    color: '#ac99ff',
    intro:
      'Three Ryu controllers check signed state updates for tampering and monitor traffic for anomalies.',
    tags: ['Ryu', 'OpenFlow 1.3', 'Flask'],
    repository: github + '/Decentralized-SDN-Controller-Integrity-Monitoring',
    outcome:
      'A Flask dashboard shows controller health and alerts. Operators can distinguish a broken local hash chain from a failed peer signature check.',
    details: [
      [
        'Design decisions',
        'Each Ryu controller links state snapshots with SHA3-256 hashes and signs each new block with ECDSA P-256. Push gossip delivers the signed state to both peers. Peers check freshness and signatures. Separate anomaly checks monitor packet and flow activity.',
      ],
      [
        'Trade-offs',
        'Each controller can check its peers without a central coordinator. Gossip uses plain HTTP, so the signatures protect integrity but leave the updates visible in transit. Alerts require an operator to decide how to respond.',
      ],
      [
        'What failed',
        'The three-controller lab had an OpenFlow negotiation problem. Ryu expected OpenFlow 1.3 and the switches needed a matching protocol configuration.',
      ],
      [
        'Debugging',
        'The topology script now sets OpenFlow 1.3 on every Open vSwitch bridge. The startup script waits for all three gossip services before reporting readiness.',
      ],
      [
        'Verification',
        'The Python 3.10 test job passed at revision e20d95c. The suite covers the chain, signer, integrity agent and anomaly detector independently of the Mininet lab. The simulation uses the documented alert behavior.',
      ],
    ],
  },
  secure: {
    id: 'secure',
    repository: github + '/-Client-Server-Communication',
    outcome:
      'The server relays encrypted direct messages. Recipients can also check transferred files against the original SHA-256 checksum.',
    title: 'Secure Client-Server Communication',
    short: 'Secure Sockets',
    label: 'Secure communication',
    icon: LockKeyhole,
    color: '#72b3ff',
    intro:
      'A Python socket application with mutual TLS, encrypted messaging and file integrity checks.',
    tags: ['Python', 'mTLS', 'PKI', 'TCP'],
    details: [
      [
        'Design decisions',
        'Client and server authenticate each other with certificates. A four-byte length field marks message boundaries on the TCP stream. File transfers use chunks and compare checksums before and after transfer.',
      ],
      [
        'Trade-offs',
        'Mutual TLS checks both endpoints, so each client also needs a certificate and a trusted issuer. Length-prefixed messages give the application explicit boundaries, but the receiver must assemble partial reads.',
      ],
      [
        'What failed',
        'A large-payload test could hang. The test tried to finish sending a 1 MB message before reading it, even when the message exceeded the socket buffer.',
      ],
      [
        'Debugging',
        'The fix starts a receiver thread before sending. A bounded wait and an assertion make a stalled read visible to the test runner. The test also checks the received payload length.',
      ],
      [
        'Measured results',
        'The implementation README records 54 tests passing in 10.30 seconds in a local run. The suite covers authentication, framing, file transfer and integration. Its runtime measures the whole test suite, separate from message latency.',
      ],
    ],
  },
  vxlan: {
    id: 'vxlan',
    title: 'VXLAN Lab Implementation',
    short: 'VXLAN',
    label: 'Overlay networking',
    icon: Layers,
    color: '#f2b46b',
    intro: 'An Open vSwitch lab that connects two overlay endpoints through a VXLAN tunnel.',
    tags: ['VXLAN', 'Open vSwitch'],
    outcome: 'Check whether two hosts on VNI 100 can exchange traffic across the IP underlay.',
    details: [
      [
        'Lab setup',
        'The lab places both hosts in the same virtual network. Open vSwitch encapsulates Ethernet frames at one end of the tunnel and decapsulates them at the other.',
      ],
      [
        'Design trade-off',
        'The overlay separates logical connectivity from the physical path. Troubleshooting needs to account for both layers, since a working underlay alone cannot confirm that overlay traffic reaches its destination.',
      ],
      [
        'Connectivity checks',
        'First check reachability between the tunnel endpoints on the underlay. Then check the tunnel settings and matching VNI on both ends, followed by end-to-end connectivity across the overlay.',
      ],
    ],
  },
}

export const order: Record<Role, ProjectId[]> = {
  networking: ['netops', 'sdn', 'secure', 'vxlan'],
  devops: ['netops', 'secure', 'sdn', 'vxlan'],
}

export const skills: { title: string; icon: LucideIcon; items: string[]; color: string }[] = [
  {
    title: 'Networking',
    icon: Network,
    items: ['OpenFlow', 'Mininet', 'Open vSwitch', 'STP', 'TCP/IP'],
    color: projects.netops.color,
  },
  {
    title: 'Automation',
    icon: Workflow,
    items: ['Python', 'Ryu', 'NetworkX', 'Ollama'],
    color: projects.sdn.color,
  },
  {
    title: 'Security',
    icon: Shield,
    items: ['Mutual TLS', 'PKI', 'SHA-256', 'AES-GCM'],
    color: projects.secure.color,
  },
  {
    title: 'Operations & testing',
    icon: Activity,
    items: ['Linux', 'Telemetry', 'Rollback', 'pytest'],
    color: projects.vxlan.color,
  },
]
export const skillOrder = { networking: [0, 1, 2, 3], devops: [3, 1, 0, 2] }
