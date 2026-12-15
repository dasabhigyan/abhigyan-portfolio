// What the résumé PDF says. Only facts already on the site or on the public GitHub profile. After a change run:
//   node tools/build-resume.mjs   then   node tools/build-projects.mjs
// Profile links come from data/profiles.mjs.
export const resume = {
  file: 'Abhigyan_Das_Resume.pdf',
  name: 'Abhigyan Das',
  title: 'Creative Developer',
  email: 'abhigyandivu@gmail.com',
  site: 'https://techabhigyan.vercel.app',
  place: 'India',
  summary: 'Creative developer working in development and visual storytelling. B.Tech in AI and MBA student at Zenith School of AI. I build websites and web apps, and edit short-form, promotional and cinematic video. Open to projects and collaborations.',
  education: [{ what: 'B.Tech in AI and MBA', where: 'Zenith School of AI', when: '2026 – 2030' }],
  experience: [
    { what: 'Social Media Coordinator', where: 'Zenith School of AI', when: 'September 2026 – Present' },
    { what: 'Freelance', when: '2024 – Present' },
  ],
  development: [
    {
      what: 'Planora', where: 'Productivity web app, contributor', when: '2026',
      points: ['Helps users plan their day and reminds them what they need to do, with a half-hour day planner, calendar, search and push reminders.', 'Built with React, TypeScript, Supabase (PostgreSQL), Tailwind CSS and Vite.'],
      links: [['Live app', 'https://planorareminder.vercel.app/'], ['Code', 'https://github.com/subhranilsahu/Planora']],
    },
    {
      what: '3D Portfolio', where: 'Personal website', when: '2026',
      points: ['One-page, scroll-driven 3D site for desktop and phones, with project case studies and a server-side inquiry form.', 'Built with JavaScript, Three.js, GSAP and Vercel.'],
      links: [['Website', 'https://techabhigyan.vercel.app'], ['Code', 'https://github.com/dasabhigyan/abhigyan-portfolio']],
    },
  ],
  video: [
    { what: 'Rooh', where: 'Music video for Azooz', when: '2025', points: ['A short film announcing the song, told in three captions.'], links: [['Watch', 'https://techabhigyan.vercel.app/work/video/rooh']] },
    { what: 'Patisserie', where: 'Store promotion for Patisserie And Cafe by Hungerr Over Heels', when: '2025', points: ['A promotional video for a bakery and café in Baleshwar, Odisha.'], links: [['Watch', 'https://techabhigyan.vercel.app/work/video/patisserie']] },
  ],
  technical: [
    ['Languages', 'Python, JavaScript, HTML, CSS'],
    ['Libraries and tools', 'Three.js, GSAP, Git, GitHub, VS Code, Vercel'],
    ['Web development', 'Portfolio and business websites, landing pages, responsive development, website optimization'],
    ['AI and automation', 'AI-powered applications, chatbots, LLM integrations, workflow automation, API integrations'],
  ],
  creative: [
    ['Video editing', 'Instagram Reels, YouTube Shorts, long-form, cinematic and promotional videos'],
    ['Finishing', 'Motion graphics, color grading'],
  ],
};
