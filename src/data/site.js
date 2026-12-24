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

// Two rows, as in Figma. Height is each logo's drawn height in Figma. On phones the wall is three rows of three:
// `phoneOrder` is a logo's place in it and `phone` its [width, height] box, where the design sizes it by hand.
export const partnerLogos = [
  [
    { src: '/images/profile/logo-acemyx.svg', alt: 'Acemyx', height: 29.84, phoneOrder: 1 },
    { src: '/images/profile/logo-campusx.svg', alt: 'CampusX', height: 29.8, phoneOrder: 3 },
    { src: '/images/profile/logo-fleetkit.svg', alt: 'Fleetkit', height: 22.16, phoneOrder: 6 },
    { src: '/images/profile/logo-rework.svg', alt: 'Rework', height: 29.44, phoneOrder: 2 },
    { src: '/images/profile/logo-studione.svg', alt: 'Studione', height: 28.78, phone: [85, 21], phoneOrder: 5 },
  ],
  [
    { src: '/images/profile/logo-looprail.svg', alt: 'Looprail', height: 28, phoneOrder: 7 },
    { src: '/images/profile/logo-mimuads.svg', alt: 'Mimuads', height: 33, phone: [81, 23], phoneOrder: 8 },
    { src: '/images/profile/logo-rtig.svg', alt: 'RtiG Inc.', height: 28.03, phone: [61, 15], phoneOrder: 4 },
    { src: '/images/profile/logo-placeam.svg', alt: 'Placeam', height: 24, phone: [63, 13], phoneOrder: 9 },
  ],
]

export const communityLogos = [
  { src: '/images/profile/logo-nacoss.svg', alt: 'NACOSS', height: 21 },
  { src: '/images/profile/logo-updates.svg', alt: 'Updates', height: 31.55 },
  { src: '/images/profile/logo-kwarabuild.svg', alt: 'KwaraBuild', height: 34.48 },
  { src: '/images/profile/logo-cowrywise.svg', alt: 'Cowrywise', height: 32.66, phone: [96, 17.7] },
]

export const experience = [
  { role: 'Design Engineer', company: 'Placeam', date: 'Present', current: true },
  { role: 'Creative Designer', company: 'Rework', date: '2026' },
  { role: 'Web Designer', company: 'Levek Design', date: 'Nov 2025' },
  { role: 'UI/UX Designer', company: 'Freelance', date: '2025' },
  { role: 'Product Designer', company: 'Acemyx', date: '2024' },
]
