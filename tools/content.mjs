const profile = 'https://github.com/chaitanya-bhardwaj';
const setuSource = 'https://github.com/sharmadivya02-creator/Setu_IIC';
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
    id: 'setu', name: 'Setu', category: 'web', kind: 'Skill mapping & placement', stack: 'React · FastAPI · Groq',
    summary: 'I built the PDF résumé import for Setu, a team project that matches student skills to job openings.',
    image: ['setu-skills.webp', 1024, 600, 'Setu student skills screen with PDF upload, sample résumé and selected skills', 'Live demo · Student skills'],
    links: [['https://setu-iic.vercel.app/', 'Open demo'], [setuSource, 'Team repository'], [setuSource + '/commit/cc4c9c8da5bd7d3255e12ddc219843afe4bef1a1', 'My résumé import commit']],
    notes: [
      ['What I built', 'Students originally selected skills one by one. I added a PDF import, from the FastAPI upload endpoint to the React review screen. Groq suggests skills and proficiency levels from the résumé text.'],
      ['Why review comes first', 'The server matches suggestions against Setu’s existing skill catalog, drops duplicates and keeps levels between 1 and 5. Students can adjust the suggested levels and apply the results to a draft before saving their profile.'],
      ['Try the student demo', 'Choose Student on the sign-in screen, then open My skills. The demo includes a sample résumé. The skills screen loaded during review, but the hosted parser returned an error when I tried the sample.']
    ],
    steps: [['Upload', 'Choose a PDF with selectable text or use the bundled sample.'], ['Match', 'Extract skills with Groq and map the suggestions to entries in Setu’s catalog.'], ['Review', 'Adjust suggested levels and apply the results to a draft before saving.']]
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
