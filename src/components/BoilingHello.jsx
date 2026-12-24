// The handwritten "hello" from Figma as four drawings side by side, swapped six times a second so the line seems alive.
// Each drawing has its own wobble and weight, in one flat green, the skater's. No edge tints: they read as a bevel.
// Visitors who prefer reduced motion see the first drawing, held still.
export default function BoilingHello({ className = '' }) {
  return (
    <div className={`relative aspect-[330/155] overflow-hidden ${className}`}>
      <img
        src="/images/home/hello.svg"
        alt="hello"
        width="1320"
        height="155"
        className="absolute left-0 top-0 h-full w-[400%] max-w-none motion-safe:animate-[line-boil_0.667s_steps(4)_infinite]"
      />
    </div>
  )
}
