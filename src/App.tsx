import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Cloud,
  Download,
  GraduationCap,
  Menu,
  Network,
  Route,
  X,
  University,
  GitBranch,
} from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import {
  github,
  order,
  projects,
  skills,
  skillOrder,
  type ProjectId,
  type Project,
  type Role,
} from './data'
import ProjectArt from './ProjectArt'
import Terminal from './Terminal'
import IntegritySimulation from './IntegritySimulation'
import Architecture from './Architecture'
import './interactions.css'

const Topology = lazy(() => import('./Topology'))
const sections = ['Home', 'Projects', 'Skills', 'Terminal', 'About', 'Contact']
const resume = './Jeevan-Bennur-Resume.pdf'

// Only enable a GitHub-hosted badge once the public workflow exists.
const repository = import.meta.env.VITE_PUBLIC_REPOSITORY
const workflow = /^[a-z0-9-]+\/[a-z0-9_.-]+$/i.test(repository ?? '')
  ? 'https://github.com/' + repository + '/actions/workflows/ci.yml'
  : undefined

function Header() {
  const [menu, setMenu] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!menu) return
    document.querySelector<HTMLAnchorElement>('#navigation a')?.focus()
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenu(false)
        menuButton.current?.focus()
      }
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [menu])
  const [current, setCurrent] = useState('Home')
  useEffect(() => {
    function track() {
      const last = sections.filter(
        (section) =>
          (document.getElementById(section.toLowerCase())?.getBoundingClientRect().top ??
            Infinity) <= 135,
      )
      const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      const selected = sections.find((section) => '#' + section.toLowerCase() === location.hash)
      const visible =
        selected &&
        document.getElementById(selected.toLowerCase())!.getBoundingClientRect().top >= 75
      setCurrent(bottom ? (visible ? selected : 'Contact') : (last.at(-1) ?? 'Home'))
    }
    track()
    window.addEventListener('scroll', track, { passive: true })
    window.addEventListener('hashchange', track)
    return () => {
      window.removeEventListener('scroll', track)
      window.removeEventListener('hashchange', track)
    }
  }, [])
  return (
    <header>
      <div className="wrap bar">
        <a
          href="#home"
          aria-label="JB. Jeevan Bennur home"
          onClick={() => setMenu(false)}
          className="brand"
        >
          <img src="./mark.svg" width={29} height={32} alt="" />
          JB<span>.</span>
        </a>
        <nav aria-label="Main" id="navigation" className={menu ? 'expanded' : ''}>
          {sections.map((section) => (
            <a
              key={section}
              href={'#' + section.toLowerCase()}
              onClick={() => setMenu(false)}
              aria-current={current === section ? 'location' : undefined}
            >
              {section}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <a
            className="btn resume"
            href={resume}
            download
            aria-label="Download resume (PDF)"
            title="Download résumé (PDF)"
          >
            <Download size={16} /> Resume
          </a>
          <button
            ref={menuButton}
            aria-expanded={menu}
            aria-controls="navigation"
            aria-label={menu ? 'Close menu' : 'Open menu'}
            className="menu"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}

function MapPanel({ ids, open }: { ids: ProjectId[]; open: (id: ProjectId) => void }) {
  const [wide, setWide] = useState(() => matchMedia('(min-width: 680px)').matches)
  useEffect(() => {
    const media = matchMedia('(min-width: 680px)')
    const update = () => setWide(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  const list = (
    <div className="map-list">
      {ids.map((id) => {
        const project = projects[id]
        return (
          <button key={id} onClick={() => open(id)}>
            <project.icon color={project.color} size={21} />
            {project.title}
            <ArrowUpRight size={16} className="ml-auto" />
          </button>
        )
      })}
    </div>
  )
  return (
    <div className="map-panel surface">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2.5">
          <Route size={21} className="text-aqua" />
          Trace a Packet
        </h2>
        <span className="live mono">
          <i />
          Interactive
        </span>
      </div>
      <p className="map-hint">
        {wide
          ? 'Select a node to trace its route and open the case study.'
          : 'Select a project to open its case study.'}
      </p>
      {wide ? (
        <Suspense fallback={list}>
          <Topology ids={ids} open={open} />
        </Suspense>
      ) : (
        list
      )}
    </div>
  )
}

function RoleToggle({ role, change }: { role: Role; change: (role: Role) => void }) {
  return (
    <div role="group" aria-label="Order projects and skills by career profile" className="switch">
      <button aria-pressed={role === 'networking'} onClick={() => change('networking')}>
        <Network />
        Networking
      </button>
      <button aria-pressed={role === 'devops'} onClick={() => change('devops')}>
        <Cloud />
        Cloud/DevOps
      </button>
    </div>
  )
}

function ProjectCard({ project, open }: { project: Project; open: () => void }) {
  const reduced = useReducedMotion()
  return (
    <motion.article
      layout={reduced ? false : 'position'}
      transition={{ duration: 0.28 }}
      className="project surface"
      style={{ '--accent': project.color }}
    >
      <ProjectArt project={project} />
      <div className="card-content">
        <div className="mono flex items-center gap-2.5">
          <project.icon size={18} />
          {project.label}
        </div>
        <h3>
          <button onClick={open}>
            {project.title}
            <ArrowUpRight className="open-arrow" size={20} />
          </button>
        </h3>
        <p>{project.intro}</p>
        <div className="tags">
          {project.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      </div>
    </motion.article>
  )
}

function CaseStudy({ project, close }: { project: Project; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const modal = dialog.current!
    const previous = document.activeElement
    modal.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      modal.close()
      document.body.style.overflow = ''
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
      aria-labelledby="study-title"
      style={{ '--accent': project.color }}
    >
      <div className="study">
        <div className="study-top flex items-center justify-between">
          <span className="mono flex items-center gap-2">
            <project.icon size={18} />
            Case study
          </span>
          <button onClick={close} aria-label="Close case study">
            <X size={22} />
          </button>
        </div>
        <h2 id="study-title">{project.title}</h2>
        <p>{project.intro}</p>
        <div className="tags">
          {project.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
        {project.repository && (
          <a className="repo-link" href={project.repository} target="_blank" rel="noreferrer">
            <GitBranch size={15} />
            View GitHub repository
            <ArrowUpRight size={14} />
          </a>
        )}
        {project.id === 'sdn' && <IntegritySimulation />}
        <Architecture id={project.id} />
        <div className="outcome">
          <div className="mono">{project.id === 'vxlan' ? 'Lab objective' : 'Project outcome'}</div>
          <p>{project.outcome}</p>
        </div>
        {project.details.map(([title, body]) => (
          <section key={title}>
            <h3>{title}</h3>
            <p>{body}</p>
          </section>
        ))}
      </div>
    </dialog>
  )
}

function initialRole(): Role {
  const query = new URLSearchParams(location.search).get('role')
  if (query) return query === 'devops' ? 'devops' : 'networking'
  try {
    return localStorage.getItem('profile') === 'devops' ? 'devops' : 'networking'
  } catch {
    return 'networking'
  }
}
function readProject() {
  return Object.values(projects).find((p) => '#project/' + p.id === location.hash)
}

export default function App() {
  const [role, setRole] = useState<Role>(initialRole)
  const [study, setStudy] = useState(readProject)
  const ids = order[role]
  useEffect(() => {
    const sync = () => {
      setStudy(readProject())
      setRole(initialRole())
    }
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    return () => {
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('popstate', sync)
    }
  }, [])
  function change(next: Role) {
    const url = new URL(location.href)
    url.searchParams.set('role', next)
    history.replaceState(history.state, '', url)
    setRole(next)
    try {
      localStorage.setItem('profile', next)
    } catch {
      /* URL still preserves the selection. */
    }
  }
  function open(id: ProjectId) {
    history.pushState({ fromPortfolio: true }, '', '#project/' + id)
    setStudy(projects[id])
  }
  function close() {
    if (history.state?.fromPortfolio) history.back()
    else {
      history.replaceState(null, '', '#projects')
      setStudy(undefined)
      document.getElementById('projects')?.scrollIntoView()
    }
  }
  return (
    <>
      <a className="skip" href="#projects">
        Skip to projects
      </a>
      <Header />
      <main className="wrap">
        <section id="home" className="hero">
          <div className="intro">
            <div className="eyebrow mono">
              <i />
              Final-year BE CSE <span>/</span> Class of 2027
            </div>
            <h1>
              Jeevan Bennur<span>.</span>
            </h1>
            <p className="roles">
              Networking <span>&amp;</span> Cloud/DevOps
            </p>
            <p className="bio">
              I’m a computer science student at KLE Technological University exploring network
              automation, cloud operations and secure infrastructure.
            </p>
            <div className="actions flex flex-wrap gap-3">
              <a className="btn primary" href="#projects">
                Explore projects <ArrowDown size={17} />
              </a>
              <a className="btn" href="#contact">
                Get in touch <ArrowUpRight size={17} />
              </a>
            </div>
          </div>
          <MapPanel ids={ids} open={open} />
        </section>
        <section id="projects" className="block-section">
          <div className="section-heading">
            <h2>Featured projects</h2>
            <RoleToggle role={role} change={change} />
            <span className="sr-only" role="status">
              Projects and skills ordered for{' '}
              {role === 'devops' ? 'Cloud and DevOps' : 'Networking'}
            </span>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {ids.map((id) => (
              <ProjectCard project={projects[id]} key={id} open={() => open(id)} />
            ))}
          </div>
        </section>
        <section id="skills" className="block-section">
          <div className="section-heading">
            <h2>Technical skills</h2>
            <a href="#projects" className="sub-link">
              {role === 'devops' ? 'Cloud/DevOps' : 'Networking'} profile <ArrowUp size={15} />
            </a>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {skillOrder[role].map((i) => {
              const skill = skills[i]
              return (
                <article key={skill.title} className="surface skill">
                  <skill.icon color={skill.color} size={25} />
                  <h3>{skill.title}</h3>
                  <div className="tags">
                    {skill.items.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                </article>
              )
            })}
          </div>
        </section>
        <Terminal role={role} open={open} />
        <section id="about" className="block-section about">
          <div className="surface">
            <h2>About me</h2>
            <p>
              I’m Jeevan, a final-year computer science student interested in how networks behave
              when something goes wrong. My projects explore how to check a proposed change, recover
              connectivity and keep communication secure.
            </p>
            <p>
              I’m pursuing roles in network engineering, network automation, CloudOps and DevOps.
              I’m also interested in cybersecurity and AI agents.
            </p>
          </div>
          <div className="surface education">
            <div className="mono flex items-center gap-2">
              <GraduationCap size={21} />
              Education
            </div>
            <h3>BE in Computer Science &amp; Engineering</h3>
            <p className="flex gap-2 items-center">
              <University size={17} /> KLE Technological University
            </p>
            <p>Expected graduation · 2027</p>
          </div>
        </section>
        <section id="contact" className="surface contact">
          <div>
            <h2>Get in touch</h2>
            <p>Explore my work and connect with me on GitHub.</p>
          </div>
          <div className="flex gap-3 flex-wrap">
            <a className="btn primary" href={github} target="_blank" rel="noreferrer">
              <GitBranch size={17} /> GitHub <ArrowUpRight size={16} />
            </a>
            <a className="btn" href={resume} download>
              <Download size={16} /> Résumé
            </a>
          </div>
        </section>
      </main>
      <footer className="wrap flex justify-between items-center">
        <span>© Jeevan Bennur</span>
        {workflow && (
          <a href={workflow} target="_blank" rel="noreferrer">
            <img
              loading="lazy"
              src={workflow + '/badge.svg?branch=main'}
              alt="Portfolio CI status on GitHub"
            />
          </a>
        )}
        <a className="sub-link" href="#home">
          Back to top <ArrowUp size={15} />
        </a>
      </footer>
      {study && <CaseStudy project={study} close={close} />}
    </>
  )
}
