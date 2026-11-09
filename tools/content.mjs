const profile = 'https://github.com/chaitanya-bhardwaj';
export const projects = [
  {
    id: 'duet', name: 'Duet', category: 'agents', kind: 'Agent tooling', stack: 'Python · CLI orchestration',
    summary: 'Antigravity investigates. Codex reviews the evidence. Duet keeps the handoff on disk.',
    visual: ['Antigravity · investigate', 'Codex · review evidence', 'JSON · save checkpoint'],
    links: [],
    notes: [
      ['Why I built it', 'When an investigation moves between coding agents, the second agent needs the evidence and the current state. I built a coordinator that bounds the investigation and defines who gets to decide the next step.'],
      ['The decision', 'Antigravity investigates a bounded task. Codex reviews what came back. I used predefined checks and atomic JSON checkpoints so a restart can resume the same project state. New checks have to be described up front, and the handoff depends on the evidence that was recorded.'],
      ['What I verified', 'The README records two supervised CLI handoffs on Linux, offline tests, Pixi compiler smoke checks, and a datetime-fortran build and test with both compilers. Native Windows is still unverified.']
    ],
    steps: [['Investigate', 'Give Antigravity a bounded task and collect the evidence it returns.'], ['Review', 'Codex reads that evidence and decides whether to continue. Duet can run predefined checks.'], ['Checkpoint', 'Save progress atomically so the same command can resume the investigation.']]
  },
  {
    id: 'summitsphere', name: 'SummitSphere', category: 'web', kind: 'Full-stack web', stack: 'React · Express · MongoDB · Leaflet',
    summary: 'Find a Himalayan trek by location, inspect the route and weather, then book it.',
    image: ['summitsphere-demo.webp', 1280, 800, 'SummitSphere search with difficulty, duration, and location filters', 'Live demo search screen'],
    links: [['https://summitsphere-gamma.vercel.app/', 'Open demo'], [profile + '/SummitSphere', 'Source']],
    detail: 'Allow about 20 seconds for the demo backend to start.',
    notes: [
      ['What I built', 'I built the location search, booking flow and moderation tools. Leaflet displays the map in React. Express and MongoDB handle the application data.'],
      ['How listings get published', 'Users can submit treks they know. An admin reviews submissions before they appear publicly. The queue gives moderators a chance to check a listing before readers see it.'],
      ['What you can try', 'The public demo opens to the search interface shown here. Try the filters and the Near Me control.']
    ],
    steps: [['Find', 'Search by name or filter by location, difficulty and duration.'], ['Inspect', 'Look at the trek’s route and weather before starting a booking.'], ['Submit', 'Community listings enter the moderation queue before going public.']]
  },
  {
    id: 'cortex', name: 'Cortex', category: 'agents', kind: 'Rust contribution', stack: 'Rust · MCP',
    summary: 'I contributed to a terminal coding agent’s lifecycle, task routing, and tool discovery.',
    image: ['cortex-tui.webp', 1024, 683, 'Cortex terminal welcome screen and command suggestions', 'Upstream terminal screenshot'],
    links: [[profile + '/cortex', 'Project source'], ['https://github.com/x1-xh/cortex/pull/36/files', 'Cancellation patch']],
    notes: [
      ['Making shell commands cancellable', 'Cancelling an agent used to leave Cortex waiting for its shell command to finish. I changed the shell tool to check for cancellation while it waits, then stop the whole process tree. The regression test leaves a background process holding the shell’s output pipes open and checks that cancellation still returns within two seconds. The pull request passed CI.'],
      ['Where it fits', 'The Rust runtime owns the execution loop and tool registry. The terminal is the user interface for the coding agent. External MCP tools are adapted into the registry so calls go through the runtime’s existing validation and error handling.']
    ],
    steps: [['Register', 'The runtime tracks agent lifecycle and matches agents by capability.'], ['Route', 'Work is routed to a recipient’s bounded inbox. A full queue is a condition the sender must handle.'], ['Discover', 'The MCP client adapts external tools into the native tool registry.']]
  },
  {
    id: 'oracle-bot', name: 'Oracle Bot', category: 'automation', kind: 'Browser automation', stack: 'Python · Playwright · Groq',
    summary: 'I packaged a Windows app for Oracle Academy that can resume after interruptions. It uses Groq to answer quizzes and exams.',
    image: ['oracle-desktop.png', 1052, 815, 'Oracle Bot desktop window with start, continue, API key and progress controls', 'Actual Windows desktop interface'],
    links: [[profile + '/oracle-bot', 'Source'], [profile + '/oracle-bot/releases/tag/v1.0.0', 'Windows release']],
    notes: [
      ['Packaging for Windows', 'I shipped Python, Playwright and Chromium in a ZIP with a desktop launcher. After extraction, the app can start without a separate Python or browser install.'],
      ['Recovering an interrupted run', 'Playwright reads saved progress from Oracle and skips completed sections. Slow pages get a limited number of retries. If Groq runs out of quota, the app keeps the browser open, verifies a replacement key and resumes from the pause.'],
      ['What I checked', 'The Windows package passed its offline self-test, and the retry and recovery tests passed. The release still needs an end-to-end run on Windows with real Oracle courses.']
    ],
    steps: [['Open', 'Launch the browser and open the enrolled courses.'], ['Read', 'Read Oracle’s progress indicators and skip completed sections.'], ['Resume', 'Pick up unfinished work and pause if the API quota is exhausted.']]
  }
];
export const openSource = [
  ['LFortran', 'Compiler fixes and regression tests', 'https://github.com/lfortran/lfortran/pulls?q=is%3Apr+is%3Amerged+author%3Achaitanya-bhardwaj'],
  ['OpenROAD', 'Power intent, slew checks and timing fixes', 'https://github.com/The-OpenROAD-Project/OpenROAD/pulls?q=is%3Apr+is%3Amerged+author%3Achaitanya-bhardwaj'],
  ['Fortran-lang', 'Build and test fixes in fpm and stdlib', 'https://github.com/pulls?q=is%3Apr+is%3Amerged+author%3Achaitanya-bhardwaj+org%3Afortran-lang'],
  ['Libreswan', 'Redirect configuration logging', 'https://github.com/libreswan/libreswan/pull/3107'],
  ['FreeCAD', 'Merged contribution', 'https://github.com/FreeCAD/FreeCAD/pull/33532'],
  ['Eventyay', 'Merged contribution', 'https://github.com/fossasia/eventyay/pull/6414'],
  ['Processing 4', 'Merged contribution', 'https://github.com/processing/processing4/pull/1572']
];
