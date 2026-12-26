import { Link } from 'react-router-dom'
import WorkHero from '../components/WorkHero.jsx'
import { projects } from '../data/projects.js'
import { works } from '../data/site.js'

const firstCaseStudyImage = (to) => projects[to?.split('/').pop()]?.sections.find(({ image }) => image)?.image.src

// The card link already carries the project name, so the picture itself is decorative.
function Thumbnail({ src }) {
  return src ? <img src={src} alt="" loading="lazy" decoding="async" className="size-full object-cover" /> : null
}

function Work() {
  return (
    <div className="mx-auto max-w-[1512px] px-page">
      {/* Desktop takes the Profile hero's space: same section height, and the art shares the keycap's height and centre. */}
      <div className="pt-27.5 lg:h-148.5 lg:pt-50">
        <WorkHero className="mx-auto h-44.5 w-35.5 lg:aspect-[206/225] lg:h-auto lg:w-[clamp(134px,13.62vw,206px)]" />
      </div>
      <div data-reveal className="mt-20 flex items-end justify-between gap-4 lg:mt-0">
        <h1 className="text-h1 font-medium leading-[1.2] tracking-[-0.01em] text-fg">Works</h1>
        <p className="text-base-lg leading-6 text-muted">(Case Studies)</p>
      </div>
      <div className="mt-8 grid grid-cols-1 gap-x-4 gap-y-12 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3 lg:gap-y-16">
        {works.map(({ name, tags, to, thumb }) => (
          <article key={name} data-reveal className="flex flex-col gap-6">
            {to ? (
              <Link to={to} aria-label={`${name} case study`} className="block aspect-[461/307] w-full overflow-hidden bg-stone">
                <Thumbnail src={thumb ?? firstCaseStudyImage(to)} />
              </Link>
            ) : (
              <div className="aspect-[461/307] w-full bg-stone" />
            )}
            <div className="flex flex-col gap-2 md:gap-1 text-base-lg uppercase leading-6 tracking-[0.02em] max-md:text-[14px] max-md:leading-5 md:text-ui">
              <h2 className="font-medium text-ink">{name}</h2>
              {tags && <p className="text-muted">{tags}</p>}
            </div>
          </article>
        ))}
      </div>
      <div className="h-20 lg:h-52" />
    </div>
  )
}

export default Work
