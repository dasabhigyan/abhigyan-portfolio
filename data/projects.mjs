// Every project on the site lives here. To add one: add an object below, put its images in
// assets/projects/<slug>/, then run:  node tools/build-projects.mjs
// Only true, checkable facts. Leave a field out when it is unknown: its section then stays hidden.

/**
 * @typedef {'Live'|'In Development'|'Beta'|'Completed'|'Experimental'} Status
 * @typedef {'Web Development'|'AI & ML'|'Full Stack'|'Tools & Automation'|'Experiments'} Category
 *
 * @typedef {Object} Shot            One screenshot: <file>.webp, plus <file>-sm.webp at half size.
 * @property {string} file
 * @property {string} alt
 * @property {string} caption
 * @property {number} width
 * @property {number} height
 *
 * @typedef {Object} Point
 * @property {string} title
 * @property {string} text
 *
 * @typedef {Object} ArchNode        A box in the diagram, placed on a grid. `rows` makes it taller.
 * @property {string} id
 * @property {string} title
 * @property {string} [note]
 * @property {number} col
 * @property {number} row
 * @property {number} [rows]
 *
 * @typedef {Object} ArchLink        An arrow between neighbouring boxes.
 * @property {string} from
 * @property {string} to
 * @property {string} label
 *
 * @typedef {Object} Architecture
 * @property {string} summary
 * @property {ArchNode[]} nodes
 * @property {ArchLink[]} links
 *
 * @typedef {Object} Project
 * @property {number} id
 * @property {string} slug
 * @property {string} name
 * @property {string} summary                         One or two sentences, used on cards and in search results.
 * @property {Category[]} categories                  The homepage filters are built from these.
 * @property {Status} status
 * @property {boolean} [featured]                     The first featured project gets the large homepage slot.
 * @property {number} [year]
 * @property {string} [duration]
 * @property {string} [type]
 * @property {{short:string, points:string[], credit?:{text:string, name:string, url:string}}} [role]
 * @property {string[]} stack                         Short list for the homepage.
 * @property {Object<string,string[]>} [technologies] Full list by group: Frontend, Backend, Database…
 * @property {string[]} [highlights]                  Three or four key features for the homepage.
 * @property {Shot} [cover]
 * @property {Shot[]} [screenshots]
 * @property {string} [screenshotsNote]
 * @property {{src:string, poster?:string, caption:string}} [video]
 * @property {string} [shareImage]
 * @property {string[]} [overview]
 * @property {string[]} [problem]
 * @property {string[]} [solution]
 * @property {Architecture} [architecture]
 * @property {Point[]} [features]
 * @property {Point[]} [process]
 * @property {Point[]} [challenges]
 * @property {Point[]} [decisions]
 * @property {string[]} [results]
 * @property {string[]} [lessons]
 * @property {string[]} [future]
 * @property {string} [liveUrl]
 * @property {string} [githubUrl]                     Public repositories only.
 * @property {'Public'|'Private'} [repository]
 * @property {string} [repositoryUpdated]
 * @property {string} [docsUrl]
 */

/** @type {Project[]} */
export const projects = [
  {
    id: 1,
    slug: 'planora',
    name: 'Planora',
    summary: 'An application that helps users plan their day and reminds them what they need to do.',
    categories: ['Full Stack', 'Web Development'],
    status: 'Live',
    featured: true,
    year: 2026,
    type: 'Productivity web app',
    stack: ['React', 'TypeScript', 'Supabase', 'Tailwind CSS', 'Vite'],
    technologies: {
      Frontend: ['React 19', 'TypeScript', 'Tailwind CSS 4', 'TanStack Query', 'React Router', 'Motion', 'Zod'],
      Backend: ['Supabase Edge Functions', 'Supabase Auth'],
      Database: ['PostgreSQL', 'Row Level Security'],
      APIs: ['Web Push'],
      Deployment: ['Vercel'],
      'Development tools': ['Vite', 'Vitest', 'Dependabot'],
    },
    highlights: ['Plan a day in half-hour slots', 'Reminders, even when the app is closed', 'Repeating tasks, projects and tags', 'Guest mode, no email needed'],
    cover: { file: 'dashboard', alt: 'Planora dashboard with today’s progress, a weekly chart and task counts', caption: 'Dashboard', width: 1800, height: 1125 },
    screenshots: [
      { file: 'dashboard', alt: 'Planora dashboard with today’s progress, a weekly chart and task counts', caption: 'Dashboard', width: 1800, height: 1125 },
      { file: 'today', alt: 'Planora Today page listing four tasks with times, projects and priorities', caption: 'Today', width: 1800, height: 1125 },
      { file: 'plan', alt: 'Planora Plan page with an hour-by-hour timeline and a list of tasks to schedule', caption: 'Plan', width: 1800, height: 1125 },
      { file: 'calendar', alt: 'Planora month calendar with tasks on their due days', caption: 'Calendar', width: 1800, height: 1125 },
      { file: 'search', alt: 'Planora Search page with filters for status, priority, project, tag and due date', caption: 'Search and filters', width: 1800, height: 1125 },
      { file: 'quick-find', alt: 'Planora quick find window listing actions and pages with their keyboard shortcuts', caption: 'Quick find', width: 1800, height: 1125 },
      { file: 'mobile-dashboard', alt: 'Planora dashboard on a phone', caption: 'Dashboard, phone', width: 780, height: 1688 },
      { file: 'mobile-today', alt: 'Planora Today page on a phone', caption: 'Today, phone', width: 780, height: 1688 },
      { file: 'mobile-plan', alt: 'Planora Plan page on a phone', caption: 'Plan, phone', width: 780, height: 1688 },
    ],
    screenshotsNote: 'The live app, shown with sample tasks.',
    shareImage: 'share.jpg',
    overview: [
      'Planora is a personal productivity app for tasks, projects and a clear view of the day. People can sign up with an email address, or try it first as a guest.',
      'Tasks can have due dates and times, priorities, projects, tags and reminders. They appear across a dashboard, daily lists, a half-hour planner, a calendar and search.',
    ],
    architecture: {
      summary: 'The React app talks straight to Supabase. A scheduled function sends reminders, so they arrive even when the app is closed.',
      nodes: [
        { id: 'app', title: 'React app', note: 'Built with Vite, on Vercel', col: 0, row: 0, rows: 2 },
        { id: 'auth', title: 'Supabase Auth', note: 'Email or guest', col: 1, row: 0 },
        { id: 'db', title: 'PostgreSQL', note: 'Row Level Security', col: 1, row: 1 },
        { id: 'cron', title: 'Scheduler', note: 'pg_cron', col: 2, row: 0 },
        { id: 'fn', title: 'Edge Function', note: 'send-reminders', col: 2, row: 1, rows: 2 },
        { id: 'push', title: 'Push service', note: 'Run by the browser maker', col: 1, row: 2 },
        { id: 'sw', title: 'Service worker', note: 'On the user’s device', col: 0, row: 2 },
      ],
      links: [
        { from: 'app', to: 'auth', label: 'Sign in' },
        { from: 'app', to: 'db', label: 'Own tasks' },
        { from: 'auth', to: 'db', label: 'User ID' },
        { from: 'cron', to: 'fn', label: 'Every minute' },
        { from: 'fn', to: 'db', label: 'Find due' },
        { from: 'fn', to: 'push', label: 'Web Push' },
        { from: 'push', to: 'sw', label: 'Reminder' },
        { from: 'sw', to: 'app', label: 'Opens Today' },
      ],
    },
    features: [
      { title: 'Tasks', text: 'Due dates and times, priorities, projects, tags and reminders, with repeats by day, weekday, week, month or year.' },
      { title: 'Day planner', text: 'Drag or tap tasks into half-hour slots to lay out a day.' },
      { title: 'Dashboard', text: 'Today’s progress, the current streak and a weekly chart.' },
      { title: 'Calendar and search', text: 'Click a day to add a task, or filter by status, priority, project, tag and due date.' },
      { title: 'Background reminders', text: 'Push notifications 2 hours, 1 hour and 30 minutes before a task is due.' },
      { title: 'Keyboard shortcuts', text: 'A quick-find window for pages, projects and tasks, and single-letter shortcuts.' },
      { title: 'Accounts', text: 'Email sign-up, password reset, guest mode and account deletion.' },
      { title: 'Themes', text: 'Light, dark and automatic, with an accent colour that recolours the whole app.' },
    ],
    process: [
      { title: 'Foundation', text: 'Project setup, design tokens and the database schema.' },
      { title: 'Interface', text: 'Core components, then the app shell, routing and task screens.' },
      { title: 'Accounts and data', text: 'Sign-in and protected pages, then tasks and projects stored in Supabase.' },
      { title: 'Views', text: 'Tags, search, filters, the dashboard and the calendar.' },
      { title: 'Daily use', text: 'Repeating tasks, reminders, drag-and-drop and keyboard shortcuts.' },
      { title: 'Testing and release', text: '50 unit tests for dates, repeats, search, statistics and planner slots, plus security hardening and deployment.' },
    ],
    decisions: [
      { title: 'Changes show before they are saved', text: 'The screen updates at once and the save runs in the background. If it fails, the change is undone and a message appears.' },
      { title: 'The database enforces privacy', text: 'The browser only holds a public key, so Row Level Security in PostgreSQL decides which rows each person can read or change.' },
      { title: 'A strict content security policy', text: 'Sign-in sessions are kept in browser storage, so inline scripts are blocked as the main defence against stolen sessions.' },
      { title: 'Each reminder is claimed before it is sent', text: 'The function records a reminder first. If another run has already claimed it, it is skipped, so nobody is notified twice.' },
      { title: 'Repeat rules use a calendar standard', text: 'They are stored as a small part of the iCalendar format, which keeps them compatible with other tools.' },
      { title: 'Heavier pages load on demand', text: 'The calendar, dashboard, planner, search and tags pages are separate downloads, so the first screen needs less code.' },
    ],
    liveUrl: 'https://planorareminder.vercel.app/',
    githubUrl: 'https://github.com/subhranilsahu/Planora',
    repository: 'Public',
    repositoryUpdated: '13 December 2026',
    docsUrl: 'https://github.com/subhranilsahu/Planora#readme',
  },
]
