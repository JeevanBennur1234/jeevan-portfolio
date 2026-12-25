import {
  ArrowDown,
  ArrowLeftRight,
  ArrowRight,
  Bot,
  Cable,
  FileCheck2,
  Globe,
  Monitor,
  Network,
  Router,
  Server,
  ShieldCheck,
  UserCheck,
  type LucideIcon,
} from 'lucide-react'
import type { ProjectId } from './data'

function Node({ icon: Icon, label, sub }: { icon: LucideIcon; label: string; sub: string }) {
  return (
    <div className="arch-node">
      <Icon size={21} aria-hidden="true" />
      <strong>{label}</strong>
      <span>{sub}</span>
    </div>
  )
}

function Link({ label }: { label: string }) {
  return (
    <div className="arch-link">
      <ArrowDown size={15} />
      {label}
    </div>
  )
}
const diagrams = {
  netops: (
    <>
      <div className="arch-row">
        <Node icon={Network} label="Ryu" sub="Telemetry" />
        <ArrowRight />
        <Node icon={Bot} label="AI agent" sub="Proposal" />
        <ArrowRight />
        <Node icon={ShieldCheck} label="Verifier" sub="Topology" />
      </div>
      <Link label="Safe proposals go to review" />
      <div className="arch-row">
        <Node icon={UserCheck} label="Operator" sub="Approval" />
        <ArrowRight />
        <Node icon={ShieldCheck} label="Recheck" sub="Fresh state" />
        <ArrowRight />
        <Node icon={Router} label="Executor" sub="OVS rules" />
      </div>
      <Link label="Check connectivity and installed rules" />
      <div className="arch-band">Record success or roll back the affected rules</div>
    </>
  ),
  sdn: (
    <>
      <div className="arch-band">Ryu controllers · Signed updates via gossip</div>
      <div className="arch-row">
        <Node icon={Server} label="C1" sub="Peers 2, 3" />
        <Node icon={Server} label="C2" sub="Peers 1, 3" />
        <Node icon={Server} label="C3" sub="Peers 1, 2" />
      </div>
      <Link label="OpenFlow 1.3 · Two controllers per switch" />
      <div className="arch-row">
        <Node icon={Router} label="OVS 1" sub="C1 + C2" />
        <ArrowLeftRight />
        <Node icon={Router} label="OVS 2" sub="C2 + C3" />
        <ArrowLeftRight />
        <Node icon={Router} label="OVS 3" sub="C3 + C1" />
      </div>
      <div className="arch-band">Mininet · Three hosts per switch</div>
      <div className="arch-tail">Controller state and alerts → Flask → Socket.IO dashboard</div>
    </>
  ),
  secure: (
    <>
      <div className="arch-band">Certificate authority → Client and server certificates</div>
      <div className="arch-row">
        <Node icon={Monitor} label="Client" sub="Socket" />
        <ArrowLeftRight />
        <Node icon={ShieldCheck} label="mTLS" sub="TCP" />
        <ArrowLeftRight />
        <Node icon={Server} label="Server" sub="Socket" />
      </div>
      <Link label="Length-prefixed messages" />
      <div className="arch-row">
        <Node icon={UserCheck} label="Direct chat" sub="Encrypted relay" />
        <Node icon={FileCheck2} label="File transfer" sub="SHA-256 check" />
      </div>
    </>
  ),
  vxlan: (
    <>
      <div className="arch-band">Overlay · VNI 100</div>
      <div className="arch-row">
        <Node icon={Monitor} label="Host A" sub="Endpoint" />
        <ArrowLeftRight />
        <Node icon={Cable} label="VXLAN" sub="Tunnel" />
        <ArrowLeftRight />
        <Node icon={Monitor} label="Host B" sub="Endpoint" />
      </div>
      <Link label="Encapsulation and decapsulation" />
      <div className="arch-row">
        <Node icon={Router} label="OVS A" sub="Tunnel end" />
        <ArrowLeftRight />
        <Node icon={Globe} label="IP" sub="Underlay" />
        <ArrowLeftRight />
        <Node icon={Router} label="OVS B" sub="Tunnel end" />
      </div>
    </>
  ),
}

export default function Architecture({ id }: { id: ProjectId }) {
  return (
    <figure className="architecture">
      <figcaption className="mono">{id === 'vxlan' ? 'Lab topology' : 'Architecture'}</figcaption>
      {diagrams[id]}
    </figure>
  )
}
