import Image from 'next/image'
import { getTmdbImageUrl } from '@/lib/utils'
import type { CastMember } from '@/types'

export interface ActorListProps {
  actors?: CastMember[] | null
  heading?: string
  limit?: number
  className?: string
}

export default function ActorList({
  actors,
  heading = 'Cast',
  limit = 10,
  className = '',
}: ActorListProps) {
  const visibleActors = (actors ?? []).slice(0, limit)

  if (visibleActors.length === 0) {
    return (
      <section
        aria-labelledby="actor-list-heading"
        className={`my-6 ${className}`.trim()}
      >
        <h2 id="actor-list-heading" className="h3 mb-4">
          {heading}
        </h2>
        <p className="text-sm text-fg-muted">Geen acteurs gevonden.</p>
      </section>
    )
  }

  return (
    <section
      aria-labelledby="actor-list-heading"
      className={`my-6 ${className}`.trim()}
    >
      <h2 id="actor-list-heading" className="h3 mb-4">
        {heading}
      </h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {visibleActors.map((actor) => {
          const photoUrl = getTmdbImageUrl(actor.profile_path, 'w300')

          return (
            <div key={actor.credit_id ?? actor.id}>
              <div className="relative aspect-2/3 w-full overflow-hidden rounded-control bg-surface-hover">
                {photoUrl ? (
                  <Image
                    src={photoUrl}
                    alt={actor.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 20vw, 150px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-fg-muted">
                    Geen foto
                  </div>
                )}
              </div>

              <p className="mt-2 text-sm font-medium text-fg-primary">
                {actor.name}
              </p>
              {actor.character ? (
                <p className="text-xs text-fg-muted">{actor.character}</p>
              ) : null}
            </div>
          )
        })}
      </div>
    </section>
  )
}
