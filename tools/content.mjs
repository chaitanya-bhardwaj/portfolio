export const github = 'https://github.com';
const user = github + '/Chaitanya-970';
const pr = number => github + '/x1-xh/cortex/pull/' + number;

export const stages = [
  ['Register', 'An agent has to be ready to receive work', 'The runtime tracks six lifecycle states. Its registry matches combinations of capabilities and breaks ties by agent ID, so the same eligible set gives a predictable choice.', [[pr(30), 'Lifecycle states'], [pr(49), 'Capability matching']]],
  ['Route', 'Deliver work to a specific inbox', 'An endpoint carries the sender’s identity and routes to an exact key. Each inbox is FIFO and bounded. If an inbox fills up, the sender gets a failure it has to handle.', [[pr(39), 'Mailbox implementation']]],
  ['Discover tools', 'Apply the same rules to external tools', 'The MCP client adapts discovered tools into Cortex’s native registry. Calls then use the same validation, error handling and event tracing as native tools.', [[pr(24), 'MCP integration']]],
  ['Review outcome', 'Match the reply to the original request', 'Typed results and failures are correlated with a request and checked against reply ownership. Lifecycle changes revoke stale endpoints and cancel pending correlations.', [[pr(39), 'Reply ownership and cleanup']]]
];

export const projects = [
  {
    id: 'cortex', name: 'Cortex', kind: 'Rust / upstream contribution',
    intro: 'A terminal coding agent. I contributed the runtime plumbing that lets agents find each other, route work and call external tools.',
    links: [[github + '/x1-xh/cortex/pulls?q=is%3Apr+is%3Amerged+author%3AChaitanya-970', 'My merged PRs'], [user + '/cortex', 'GitHub fork']],
    sections: [
      ['The problem', 'Once a terminal agent delegates work, the runtime has to decide who can receive it, how much work can queue, and who owns a reply. I contributed lifecycle management, capability matching, mailbox routing and MCP tool discovery upstream.'],
      ['The decision', 'I implemented exact routing keys and bounded FIFO inboxes. That makes the destination and queue limit explicit. A sender now has to handle a full inbox, and the runtime has to revoke endpoints when the recipient leaves. Receipt itself grants no new tool permissions.'],
      ['What landed', 'The upstream mailbox change includes tests for routing, reply ownership and cleanup. The PR reports a diagnostic run with 143 passing tests and one pre-existing Windows path assertion filtered. The merged changes below let you inspect each part directly.']
    ]
  },
  {
    id: 'duet', name: 'Duet', kind: 'Python / developer tooling',
    intro: 'A supervised handoff between Antigravity and Codex, with predefined checks and a record of the evidence.',
    flow: ['Antigravity investigates', 'Codex reviews evidence', 'Checks run', 'State is saved'],
    links: [[user + '/codex-antigravity-orchestrator', 'Source and validation notes']],
    sections: [
      ['Why I built it', 'A multi-agent investigation can lose context between turns. Duet gives the agents a bounded task, preserves what each observed, and records progress so the investigation can resume.'],
      ['What I checked', 'The README records Linux validation with offline tests, two supervised handoffs, Pixi compiler smoke checks and a datetime-fortran build and test with both compilers. Native Windows remains unverified.']
    ]
  },
  {
    id: 'summitsphere', name: 'SummitSphere', kind: 'React / full-stack application',
    intro: 'A trek booking app that combines nearby routes, weather and booking.',
    flow: ['Search by location', 'Inspect route and weather', 'Book a trek', 'Moderate listings'],
    links: [['https://summitsphere-gamma.vercel.app/', 'Open live demo'], [user + '/SummitSphere', 'View source']],
    note: 'Allow about 20 seconds for the demo backend to start.',
    sections: [
      ['What I built', 'I built the location search, the booking flow and the moderation tools. The React interface uses Leaflet for maps, and the Express API and MongoDB handle application data.'],
      ['See it in use', 'Open the demo to explore the map and find a trek. The repository documents setup and the application stack.']
    ]
  },
  {
    id: 'oracle-bot', name: 'Oracle Bot', kind: 'Python / browser automation',
    intro: 'A desktop utility that navigates Oracle Academy courses and tracks progress with Playwright.',
    flow: ['Launch Chromium', 'Navigate the course', 'Track progress'],
    links: [[user + '/oracle-bot', 'View source'], [user + '/oracle-bot/releases', 'Windows releases']],
    sections: [
      ['How it works', 'I packaged Python, Playwright and Chromium for Windows. Playwright handles course navigation and progress tracking. The project also uses Groq to generate answers for quizzes and exams.'],
      ['Validation', 'The release page hosts the Windows builds. The README says end-to-end Windows validation is pending.']
    ]
  }
];

export const upstream = [
  ['LFortran', 'Compiler fixes and regression tests', github + '/lfortran/lfortran/pulls?q=is%3Apr+is%3Amerged+author%3AChaitanya-970'],
  ['OpenROAD', 'Power intent, slew checks and timing fixes', github + '/The-OpenROAD-Project/OpenROAD/pulls?q=is%3Apr+is%3Amerged+author%3AChaitanya-970'],
  ['Fortran-lang', 'Build and test fixes in fpm and stdlib', github + '/pulls?q=is%3Apr+is%3Amerged+author%3AChaitanya-970+org%3Afortran-lang'],
  ['Libreswan', 'Redirect configuration logging', github + '/libreswan/libreswan/pull/3107'],
  ['FreeCAD', '', github + '/FreeCAD/FreeCAD/pull/33532'],
  ['Eventyay', '', github + '/fossasia/eventyay/pull/6414'],
  ['Processing 4', '', github + '/processing/processing4/pull/1572']
];
