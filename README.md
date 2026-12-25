# Jeevan Bennur · Networking, Cloud & DevOps

A static React portfolio for exploring networking and infrastructure projects. Select a node on the desktop map to trace a packet, open the SDN case study to try the integrity simulation, or type `trace sdn` in the simulated terminal. Small screens use a project list. Reduced motion skips packet travel.

## Local setup

Use Node.js 22.18 or a newer 22.x release and npm. Run these commands from the directory containing this README. Windows PowerShell can use `npm.cmd` in place of `npm`.

```sh
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173/) or the URL printed by Vite. No account, backend, controller or environment file is required.

## Architecture

| Location | Responsibility |
| --- | --- |
| `src/App.tsx` | Navigation, role preference, case-study dialogs and browser history |
| `src/data.ts` | Project content, public links and the display order for both profiles |
| `src/Topology.tsx` | Lazy-loaded React Flow topology and Motion packet animation |
| `src/ProjectArt.tsx`, `src/Architecture.tsx` | Vector illustrations and responsive diagrams |
| `src/Terminal.tsx`, `src/commands.ts` | Browser-only commands with an allowlist and local history |
| `src/IntegritySimulation.tsx` | Simulated state corruption, alert display, ten-second recovery and reset |
| `src/styles.css`, `src/interactions.css` | Tailwind CSS, local WOFF2 fonts and responsive styles |
| `public/` | Reviewed résumé, favicon and crawler rules |

The role switch sets `?role=networking` or `?role=devops` and remembers the choice in local storage. A URL preference overrides the saved value. Direct links such as `/#project/netops` use fragments, so a static host needs no route rewrites. The terminal recognizes `help`, `whoami`, `skills`, `projects`, `trace`, `contact` and `clear`. It keeps at most 40 entries in memory and cannot run shell commands.

Vite uses relative asset paths. React Flow uses React 19’s built-in compiler runtime for its memo-cache helper. Recheck this alias if upgrading React Flow or switching React versions. TypeScript 6.0 matches the installed ESLint parser’s supported range.

## Testing

Chrome is required for the Playwright tests. To use an installed Edge browser, set `BROWSER_CHANNEL=msedge` in your shell.

| Command | Checks |
| --- | --- |
| `npm run lint` | ESLint with zero warnings allowed |
| `npm run typecheck` | Strict TypeScript checks without emission |
| `npm run test:unit` | Role ordering, terminal parsing and rejection of unknown input |
| `npm run build` | TypeScript and Vite production build to `dist/` |
| `npm run test:browser` | Run against an existing build on a temporary loopback preview |
| `npm test` | Unit tests, production build and browser tests |
| `npm run preview` | Manually inspect the build at [localhost:4173](http://localhost:4173/) |
| `npm run format` | Format the source, tests and configuration |

Browser coverage includes navigation, focus restoration, direct links, downloads, profile switching, all four packet routes, terminal input, touch shortcuts, simulation recovery and reset, layout overflow and page errors. axe-core checks the main page and dialogs at desktop, tablet and phone widths. Automated audits cover only part of accessibility. Review keyboard order, zoom, readability and the screen reader experience before a release.

## GitHub Actions

[Portfolio CI](.github/workflows/ci.yml) runs on pull requests and pushes to `main`. One read-only Ubuntu job installs locked dependencies, runs ESLint, checks TypeScript, runs the unit tests, builds with Vite and runs the browser suite. It then checks accessibility and SEO with Lighthouse against a temporary preview. Both category scores must reach 95. Reports stay on the runner. The workflow needs no deployment secrets and does not publish the site.

After the workflow has run in a public GitHub repository, set `VITE_PUBLIC_REPOSITORY` to that repository’s actual owner and name separated by a slash and rebuild. The footer will link to the workflow and display its GitHub-hosted status badge for `main`. Leave the variable unset for local development or private repositories. Only public values belong in Vite client variables.

## Deployment after approval

[Vercel Hobby](https://vercel.com/docs/plans/hobby) is the simplest choice for a personal, non-commercial site. [Vercel detects Vite](https://vite.dev/guide/static-deploy.html#vercel). GitHub Pages can serve the same static files but needs a publishing step for the built output.

1. Review the files in the standalone portfolio repository, including the public résumé. Keep academic projects, raw evidence, environment files and private contact details outside the repository.
2. After approval, push only the portfolio repository to GitHub. Check the first Portfolio CI run and resolve failures before releasing.
3. Once publication is authorized, import the repository in Vercel. Select the Vite preset, repository root, Node 22.x, `npm ci`, `npm run build` and output directory `dist`. No server or custom redirects are needed.
4. Optionally enable the public CI badge as described above. Deploy, then verify the production URL, résumé, direct links, GitHub links and responsive layouts.
5. Vercel Git integration can redeploy future production-branch pushes automatically. Use manual deployment or disable automatic deployments if every release needs separate approval. CI runs independently and does not block Vercel deployments by itself.

## Project evidence

- [Guardrail evidence matrix](https://github.com/JeevanBennur1234/Agentic-ai-netops-guardrail/blob/master/docs/CLAIMS_EVIDENCE.md) documents the emulated failover trials. The recovery time measures Spanning Tree reconvergence.
- [SDN project](https://github.com/JeevanBennur1234/Decentralized-SDN-Controller-Integrity-Monitoring) documents peer checks, the Flask dashboard and simulated alerts. See the [OpenFlow negotiation fix](https://github.com/JeevanBennur1234/Decentralized-SDN-Controller-Integrity-Monitoring/commit/e7428ca943b0eb38c2e1e65ed362f4645fd78e56). The portfolio uses simulated state only.
- The [secure communication implementation](https://github.com/JeevanBennur1234/-Client-Server-Communication) reports a local run of 54 tests in 10.30 seconds. See the [large-message test fix](https://github.com/JeevanBennur1234/-Client-Server-Communication/commit/51eed96e3e37cfba2d411fe765277811fc5433b0).
- The VXLAN lab description uses the supplied Open vSwitch and VNI 100 setup. Its connectivity checks are a procedure. No measured result or public repository is asserted.