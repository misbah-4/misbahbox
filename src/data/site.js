export const site = {
  brand: 'Misbahbox',
  email: 'hello@misbah.com',
  mailto: 'mailto:hellodamiii@gmail.com',
  socials: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/musbaudeen' },
    { label: 'Twitter/X', href: 'https://x.com/designincues' },
    { label: 'Instagram', href: 'https://www.instagram.com/misbahbox' },
  ],
}

// Update these two words each time the hero moodboard changes.
export const moodboardLabel = ['November', 'Moodboard']

export const nav = [
  { label: 'Work', to: '/work' },
  { label: 'Profile', to: '/profile' },
  { label: 'Atelier', to: '/atelier' },
]

export const selectedWorks = [
  { name: 'placeam', cta: 'View Case Study', to: '/work/placeam' },
  { name: 'fleetkit', cta: 'View Case Study', to: '/work/fleetkit' },
  { name: 'acemyx', cta: 'View Live Site', href: 'https://acemyx.com/' },
]

export const sideProjects = [
  { label: 'Kanvas: Browser extension for inspecting designs', href: 'https://github.com/misbah-4/design-inspector' },
  { label: 'Benchwork: Workflow tracker for design engineers', href: 'https://usebenchwork.vercel.app' },
  { label: 'Moodmakr: Figma plugin for annotating your design taste', href: 'https://github.com/misbah-4/Moodtip' },
  { label: 'PitchCraft: Football manager game', href: 'https://playpitchcraft.vercel.app' },
  { label: 'Handson: Machine learning project' },
]

// Move a quote into approvedTestimonials only after the person quoted has signed off on the wording.
const approvedTestimonials = []

// Drafts stay out of production builds entirely.
const draftTestimonials = import.meta.env.DEV
  ? [
      {
        brand: 'Placeam',
        name: 'UncleJude',
        avatar: '/images/home/avatar.webp',
        box: 204,
        quote: 'Misbah just gets it. You drop a rough idea in the chat and a few days later you’re clicking through something that feels like a real product.',
      },
      {
        brand: 'Fleetkit',
        name: '[Name needed]',
        avatar: '/images/home/avatar-fleetkit.webp',
        logo: '/images/home/logo-fleetkit.svg',
        width: 108,
        box: 204,
        quote: 'Honestly the easiest designer we’ve worked with. Asks the right questions, moves fast, and the handoff to dev was painless.',
      },
      {
        brand: 'Acemyx',
        name: 'Abdurrahman',
        avatar: '/images/home/avatar-acemyx.webp',
        logo: '/images/profile/logo-acemyx.svg',
        width: 117,
        height: 30,
        box: 217,
        quote: 'Send Misbah the messy version. What comes back is clean, simple and ready to build.',
      },
    ]
  : []

export const testimonials = [...approvedTestimonials, ...draftTestimonials]

// A work's thumbnail is its own `thumb` if set, otherwise the first image of its case study.
export const works = [
  { name: 'Placeam', to: '/work/placeam', tags: 'digital, fashion, shopping' },
  { name: 'Fleetkit', to: '/work/fleetkit', thumb: '/images/work/fleetkit-thumb.webp', tags: 'digital, commercial, shopping' },
  { name: 'Acemyx', to: '/work/acemyx', tags: 'identity, digital, education' },
  { name: 'Placeam Design Studio', to: '/work/placeam-design-studio', tags: 'digital, fashion, ai' },
  { name: 'Campusx', tags: 'digital, food & drink, shopping' },
]

// Two rows, as in Figma. Heights are each logo's Figma height; box is its slot width.
export const partnerLogos = [
  [
    { src: '/images/profile/logo-acemyx.svg', alt: 'Acemyx', height: 29.84, box: 204 },
    { src: '/images/profile/logo-campusx.svg', alt: 'CampusX', height: 29.8, box: 204 },
    { src: '/images/profile/logo-fleetkit.svg', alt: 'Fleetkit', height: 22.16, box: 204 },
    { src: '/images/profile/logo-rework.svg', alt: 'Rework', height: 29.44, box: 217 },
    { src: '/images/profile/logo-studione.svg', alt: 'Studione', height: 28.78, box: 209.2 },
  ],
  [
    { src: '/images/profile/logo-looprail.svg', alt: 'Looprail', height: 100, box: 217 },
    { src: '/images/profile/logo-mimuads.svg', alt: 'Mimuads', height: 33, box: 204 },
    { src: '/images/profile/logo-rtig.svg', alt: 'RtiG Inc.', height: 28.03, box: 204 },
    { src: '/images/profile/logo-placeam.svg', alt: 'Placeam', height: 24, box: 204 },
  ],
]

export const communityLogos = [
  { src: '/images/profile/logo-nacoss.svg', alt: 'NACOSS', height: 21, box: 204 },
  { src: '/images/profile/logo-updates.svg', alt: 'Updates', height: 100, box: 217 },
  // TODO: name this community; the Figma layer is unnamed ("Group 72").
  { src: '/images/profile/logo-community-mark.svg', alt: 'Community logo', height: 34.48, box: 204 },
  { src: '/images/profile/logo-cowrywise.svg', alt: 'Cowrywise', height: 32.66, box: 204 },
]

export const experience = [
  { role: 'Design Engineer', company: 'Placeam', date: 'Present', current: true },
  { role: 'Creative Designer', company: 'Rework', date: '2026' },
  { role: 'Web Designer', company: 'Levek Design', date: 'Nov 2025' },
  { role: 'UI/UX Designer', company: 'Freelance', date: '2025' },
  { role: 'Product Designer', company: 'Acemyx', date: '2024' },
]
