// Every video on the site comes from this file. After a change run:  node tools/build-projects.mjs
// Any field left out hides its part of the page. Never fill one with a guess.
// Pictures: assets/projects/<slug>/<name>.webp. Videos: assets/videos/ (H.264 MP4; HEVC files do not play in every browser).
/**
 * @typedef {'Short-Form'|'Long-Form'|'Cinematic'|'Motion Graphics'|'Commercial'|'Animation'|'Experimental'} VideoCategory
 *
 * @typedef {Object} VideoFile
 * @property {string} [src]                 Our own file, e.g. assets/videos/name.mp4
 * @property {{provider:'youtube'|'vimeo', id:string}} [embed]   Loaded only after a click
 * @property {string} [externalUrl]         Link to the original post, also the fallback for an embed
 * @property {string} poster                A real frame: <name>.webp
 * @property {string} alt
 * @property {number} width                 True size in pixels: the shape on the page comes from these two
 * @property {number} height
 * @property {number} seconds
 * @property {string} [preview]             Silent clip of a few seconds for hover, about 100 KB
 * @property {string} [captions]            .vtt file
 *
 * @typedef {Object} Moment                 A point in the video. A click plays from there.
 * @property {string} title
 * @property {number} at                    Seconds
 *
 * @typedef {Object} VideoProject
 * @property {number} id
 * @property {string} slug
 * @property {string} title
 * @property {string} type
 * @property {string} summary
 * @property {VideoCategory[]} categories   The filters are built from these
 * @property {boolean} [featured]           Listed first
 * @property {number} [year]
 * @property {string} [client]
 * @property {string} [style]               Editing style, in a few words
 * @property {string[]} [software]          Confirmed tools only
 * @property {VideoFile} video
 * @property {string} [shareImage]
 * @property {boolean} [caseStudy]          true makes /work/video/<slug>: title, video, description, details, links, related videos
 * @property {{label:string, url:string}[]} [links]   Checked links, shown under the details on the case study
 * @property {Moment[]} [techniques]        Shown on the homepage, each linked to its example
 * @property {string[]} [related]           Slugs; left out = the other videos
 */

/** The 30-60 second showreel. The big player appears once this is filled in.
 * @type {{title:string, video:VideoFile} | null} */
export const showreel = null;

/** @type {VideoProject[]} */
export const videos = [
  {
    id: 1,
    slug: 'rooh',
    title: 'Rooh',
    type: 'Music video',
    summary: 'A short film announcing the song Rooh.',
    categories: ['Cinematic', 'Short-Form'],
    featured: true,
    year: 2025,
    client: 'Azooz',
    style: 'Story told in three captions',
    video: {
      src: 'assets/videos/music.mp4',
      preview: 'assets/videos/rooh-preview.mp4',
      poster: 'poster',
      alt: 'The word Rooh in white script over a blue staircase',
      width: 640,
      height: 360,
      seconds: 34.76,
    },
    shareImage: 'share.jpg',
    caseStudy: true,
    techniques: [
      { title: 'Visual storytelling', at: 3.9 },
      { title: 'On-screen titles', at: 12.6 },
      { title: 'Creative transitions', at: 28 },
    ],
  },
  {
    id: 2,
    slug: 'patisserie',
    title: 'Patisserie',
    type: 'Store promotion',
    summary: 'A promotional video for Patisserie And Cafe by Hungerr Over Heels, a bakery and café in Baleshwar, Odisha.',
    categories: ['Commercial'],
    year: 2025,
    client: 'Patisserie And Cafe by Hungerr Over Heels',
    style: 'Quick walkthrough',
    video: {
      src: 'assets/videos/promo-h264.mp4',
      preview: 'assets/videos/patisserie-preview.mp4',
      poster: 'poster',
      alt: 'The lit Patisserie sign above the shop windows at night',
      width: 720,
      height: 406,
      seconds: 29.63,
    },
    shareImage: 'share.jpg',
    caseStudy: true,
    links: [{ label: 'View Store', url: 'https://share.google/7mn0N8THlj7eMAPiX' }],
    techniques: [{ title: 'Short-form pacing', at: 8.9 }],
  },
];
