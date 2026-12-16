const DEFAULT_STACK_BADGES = [
  'Next.js 16',
  'React 19',
  'TypeScript',
  'Tailwind CSS v4',
  'Supabase',
  'TMDB API',
]

export interface DashboardTextProps {
  heading: string
  description: string
  badges?: string[]
}

export default function DashboardText({
  heading,
  description,
  badges = DEFAULT_STACK_BADGES,
}: DashboardTextProps) {
  return (
    <div className="my-20">
      <h2 className="h2 mb-3 text-pretty">{heading}</h2>
      <p className="text-sm md:text-base text-fg-secondary leading-relaxed">
        {description}
      </p>

      {badges.length > 0 && (
        <ul
          aria-label="Gebruikte technologieën"
          className="mt-5 flex flex-wrap gap-2"
        >
          {badges.map((badge) => (
            <li
              key={badge}
              className="inline-flex items-center rounded-md border border-border-default bg-surface/80 px-3 py-1 text-xs font-medium text-fg-secondary"
            >
              {badge}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
