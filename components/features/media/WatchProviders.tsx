import Image from 'next/image'
import { getTmdbImageUrl } from '@/lib/utils'
import type { WatchProvider, WatchProviderRegion } from '@/types'

export interface WatchProvidersProps {
  providers?: WatchProviderRegion | null
  heading?: string
  className?: string
}

export default function WatchProviders({
  providers,
  heading = 'Waar te kijken (NL)',
  className = '',
}: WatchProvidersProps) {
  const streamProviders = providers?.flatrate ?? []
  const rentProviders = providers?.rent ?? []
  const buyProviders = providers?.buy ?? []

  if (
    streamProviders.length === 0 &&
    rentProviders.length === 0 &&
    buyProviders.length === 0
  ) {
    return null
  }

  return (
    <section
      aria-labelledby="watch-providers-heading"
      className={`rounded-card border border-border-subtle bg-surface p-4 sm:p-5 space-y-4 ${className}`.trim()}
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="watch-providers-heading" className="h4">
          {heading}
        </h2>
        <span className="label-meta">Bron: JustWatch</span>
      </div>

      {streamProviders.length > 0 ? (
        <WatchProviderGroup label="Streamen" items={streamProviders} />
      ) : null}

      {rentProviders.length > 0 ? (
        <WatchProviderGroup label="Huren" items={rentProviders} />
      ) : null}

      {buyProviders.length > 0 ? (
        <WatchProviderGroup label="Kopen" items={buyProviders} />
      ) : null}
    </section>
  )
}

interface WatchProviderGroupProps {
  label: string
  items: WatchProvider[]
}

function WatchProviderGroup({ label, items }: WatchProviderGroupProps) {
  return (
    <div className="space-y-2">
      <h3 className="label-form">{label}</h3>
      <ul className="flex flex-wrap gap-2">
        {items.map((provider) => {
          const logoUrl = getTmdbImageUrl(provider.logo_path, 'w200')

          return (
            <li
              key={provider.provider_id}
              className="inline-flex items-center gap-2 rounded-control border border-border-subtle bg-canvas/60 px-2.5 py-1.5"
            >
              {logoUrl ? (
                <Image
                  src={logoUrl}
                  alt=""
                  width={24}
                  height={24}
                  className="rounded-xs object-cover shrink-0"
                />
              ) : null}
              <span className="text-xs font-medium text-fg-primary">
                {provider.provider_name}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
