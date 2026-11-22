const profile = 'https://github.com/chaitanya-bhardwaj';
const summitSource = profile + '/SummitSphere';
const setuSource = 'https://github.com/sharmadivya02-creator/Setu_IIC';
const oracleSource = profile + '/oracle-bot';

export const projects = [
  {
    id: 'duet', name: 'Duet', category: 'agents', kind: 'Agent tooling',
    stack: 'Python · CLI orchestration · MCP',
    summary: 'A local coordinator that pairs Antigravity investigations with Codex review and saves progress between handoffs.',
    overview: 'A local coordinator for coding agents. Antigravity investigates, Codex reviews the evidence, and Duet saves the handoff so work can resume.',
    visual: ['Antigravity · investigate', 'Codex · review evidence', 'JSON · save checkpoint'],
    links: [],
    sections: [
      {
        title: 'Giving two agents a shared memory',
        paragraphs: [
          'When one agent picks up another agent’s work, it needs more than a final answer. It needs the task, the checks already run, the evidence collected, and the reason for the next step.',
          'I built Duet to coordinate that handoff on the local machine. It gives Antigravity a bounded investigation, passes the results to Codex for review, and records progress as it moves through a project catalog.'
        ]
      },
      {
        title: 'What happens during a handoff',
        flow: [
          ['Investigate', 'Antigravity works within the task’s bounds and returns evidence.'],
          ['Review', 'Codex reviews the evidence and chooses the next step. The coordinator can run predefined checks.'],
          ['Save', 'Duet writes the result and next state to disk before continuing.']
        ]
      },
      {
        title: 'Recovery belongs in the coordinator',
        paragraphs: [
          'I used atomic JSON checkpoints so an interrupted write does not replace a good checkpoint with a partial file. A later run can recover the recorded state and continue the investigation.',
          'Saving the state makes the workflow inspectable, but the quality of a review still depends on the evidence captured at the handoff. I keep the task boundaries and predefined checks explicit so the next agent has something concrete to evaluate.'
        ]
      },
      {
        title: 'Checks beyond a simulated conversation',
        paragraphs: [
          'The investigation prototype has been exercised through supervised Linux CLI handoffs, real Pixi compiler smoke checks, and a datetime-fortran build and test using both compilers.',
          'Native Windows MCP checks also cover tool discovery, duplicate starts, cancellation, saved reports, and restart behavior. The documentation records which checks use simulated agents. The general project-building loop is still in development.'
        ]
      }
    ]
  },
  {
    id: 'summitsphere', name: 'SummitSphere', category: 'web', kind: 'Full-stack web',
    stack: 'React · Express · MongoDB · Leaflet',
    summary: 'Discover Himalayan treks, inspect route maps and weather, and plan a booking in one place.',
    overview: 'A trekking platform for discovering Himalayan routes, checking trail maps and weather, and booking a trip. Trekkers can also save, review, and submit expeditions.',
    image: ['summitsphere-demo.webp', 1280, 800, 'SummitSphere trek search with location, difficulty, and duration filters'],
    links: [['https://summitsphere-gamma.vercel.app/', 'Open demo'], [summitSource, 'Source']],
    detail: 'Allow about 20 seconds for the demo backend to start.',
    sections: [
      {
        title: 'From a place to a plan',
        paragraphs: [
          'I built the discovery and planning flow around the questions someone asks before choosing a trek. Where is it? How long does it take? What is the route like, and what weather should I expect?',
          'Search combines state, difficulty, and duration filters. A trek page brings together the itinerary, a Leaflet route map, a location-specific forecast, community reviews, and the booking form. A downloadable field manual gives the visitor something to take away.'
        ]
      },
      {
        title: 'Nearby search uses the trail’s coordinates',
        paragraphs: [
          'The Near Me flow sends the visitor’s coordinates to Express. MongoDB’s geospatial query finds nearby treks while keeping the other discovery filters in place.',
          'I kept route geometry in the application data so the same trek can be located in search and drawn on its detail page. The weather lookup uses the trail’s location, which makes the forecast relevant to the destination.'
        ],
        links: [[summitSource + '/blob/main/backend/controllers/trekController.js', 'Search implementation']]
      },
      {
        title: 'A community submission has a review stage',
        paragraphs: [
          'A signed-in visitor can add a trek and plot its route. The submission enters an admin queue before it is published in discovery. The administration tools also handle bookings and flagged reviews.',
          'Bookings are attached to the signed-in user and stored in MongoDB. The confirmation email runs after the booking is saved, so an email-provider failure can be handled separately from the reservation.'
        ],
        links: [[summitSource + '/blob/main/backend/routes/bookingRoutes.js', 'Booking flow']]
      },
      {
        title: 'Explore the application',
        points: [
          'Start with the discovery filters or Near Me. Location search asks for browser location access.',
          'Open a trek to inspect its map, forecast, itinerary, and reviews.',
          'Sign in to save a trek, make a booking, or submit a route.'
        ]
      }
    ]
  },
  {
    id: 'setu', name: 'Setu', category: 'web', kind: 'Skill mapping & placement',
    stack: 'React · FastAPI · PostgreSQL · Groq',
    summary: 'A skill-mapping platform that connects students, faculty, and recruiters through explainable job matches.',
    overview: 'A placement platform that connects student skills to job requirements. Students find suitable roles, faculty see skill gaps, and recruiters get ranked candidates.',
    image: ['setu-demo.webp', 1920, 1200, 'Setu landing page with a student character jumping beside the project name'],
    links: [['https://setu-iic.vercel.app/', 'Open demo'], [setuSource, 'Source']],
    detail: 'During the last demo check, the skills page loaded but resume import returned an error.',
    sections: [
      {
        title: 'Three views of the same skills',
        paragraphs: [
          'I built Setu around a structured skill profile that can be compared with a job’s requirements. Keeping that information in one place connects the student, faculty, and recruiter views.'
        ],
        points: [
          'Students maintain their skills and proficiency levels, then see how they match a role.',
          'Faculty compare batch-level skills with market demand to identify gaps.',
          'Recruiters view candidates ranked against a posting’s requirements.'
        ]
      },
      {
        title: 'A match needs an explanation',
        paragraphs: [
          'The matching engine separates skills that meet a requirement, skills below the requested level, and skills that are missing. Must-have requirements carry more weight than nice-to-have requirements.',
          'Related skills can earn partial credit. The engine uses the strongest related skill for each requirement and caps that credit, so a collection of weak similarities cannot add up to a full match. The result includes the contributing skills alongside the score.'
        ],
        links: [[setuSource + '/blob/main/setu/backend/app/engine.py', 'Matching engine']]
      },
      {
        title: 'Turning a resume into an editable profile',
        paragraphs: [
          'Entering every skill by hand is slow. I built a PDF import that extracts resume text and asks Groq for skill suggestions and proficiency levels. FastAPI maps those suggestions to the existing skill catalog, removes duplicates, and keeps levels between 1 and 5.',
          'The React screen presents the results for review. A student can deselect a suggestion or change its level before applying it to a draft. Saving the profile is a separate action, which gives the student control over what becomes part of their record.'
        ],
        flow: [
          ['Import', 'Choose a PDF containing selectable text or load the sample resume.'],
          ['Review', 'Check the detected skills and edit their suggested levels.'],
          ['Save', 'Apply the selected suggestions, review the profile, and save it.']
        ],
        links: [[setuSource + '/commit/cc4c9c8da5bd7d3255e12ddc219843afe4bef1a1', 'Resume import implementation']]
      },
      {
        title: 'Try the student flow',
        paragraphs: [
          'Open the demo, choose Student on the sign-in screen, and visit My skills. The page includes a sample resume for trying the import flow.',
          'The hosted parser returned an error in the last review. The skills interface and the source implementation are available to inspect.'
        ]
      }
    ]
  },
  {
    id: 'oracle-bot', name: 'Oracle Bot', category: 'automation', kind: 'Browser automation',
    stack: 'Python · Playwright · Groq',
    summary: 'A Windows app for Oracle Academy navigation, Groq-powered assessment answering, and recovery after interruptions.',
    overview: 'A Windows desktop app that automates Oracle Academy course navigation, reads lesson progress, and uses Groq to answer choice-based quizzes and exams.',
    image: ['oracle-desktop.png', 1052, 815, 'Oracle Bot desktop window with Start, Continue, API key, and progress controls'],
    links: [[oracleSource, 'Source'], [oracleSource + '/releases/tag/v1.0.0', 'Windows release']],
    sections: [
      {
        title: 'A desktop entry point for a browser workflow',
        paragraphs: [
          'I built a desktop launcher around the automation so the user can start the browser, enter a Groq key, sign in, and continue from one window. The app shows progress, pauses, and errors while Playwright operates the course pages.',
          'The ZIP bundles Python, Playwright, Chromium, and their dependencies. After extraction, the app runs without a separate Python or browser installation. The executable and its bundled files stay together.'
        ]
      },
      {
        title: 'The difficult part is getting back to work',
        paragraphs: [
          'A course session can be interrupted by a slow page, a sign-in request, or an exhausted API quota. I built the recovery flow around the browser’s current state and Oracle’s saved progress.'
        ],
        points: [
          'Completed sections are identified from Oracle’s progress indicators and skipped.',
          'Slow page operations get a bounded retry budget.',
          'A quota pause leaves the browser session open. A replacement key is verified before the run resumes.',
          'An invalid key leaves the app paused with an error, preserving the point at which the user needs to intervene.'
        ]
      },
      {
        title: 'What the progress bar actually measures',
        paragraphs: [
          'The desktop progress bar tracks the current assessment. It resets as the run moves to another assessment, so it does not represent completion of every enrolled course.',
          'Course navigation and assessment answering are both part of the project’s scope. The implementation work to evaluate here includes browser-state handling, interruption recovery, and packaging a Python browser tool for Windows.'
        ]
      },
      {
        title: 'Release checks and current limits',
        paragraphs: [
          'The Windows package passed offline window, browser, engine, and worker checks. Retry and recovery behavior also has dedicated tests.',
          'The complete Windows workflow against real Oracle courses still needs an end-to-end validation run. Groq-generated answers can be incorrect, so the resulting assessment scores need checking.'
        ],
        links: [[oracleSource + '/tree/main/tests', 'Tests'], [oracleSource + '/tree/main/docs', 'Release documentation']]
      }
    ]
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
