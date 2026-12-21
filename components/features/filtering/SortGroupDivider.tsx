export interface SortGroupDividerProps {
  id: string
  heading: string
  count?: number
}

export default function SortGroupDivider({
  id,
  heading,
  count,
}: SortGroupDividerProps) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <h2
        id={id}
        className="badge-surface px-2.5 py-0.5 text-xs font-semibold tracking-wide text-fg-primary shrink-0"
      >
        <span>{heading}</span>
        {typeof count === 'number' && (
          <span className="text-2xs font-mono text-fg-muted">
            <span className="sr-only">(</span>
            {count}
            <span className="sr-only">)</span>
          </span>
        )}
      </h2>
      <div aria-hidden="true" className="h-px flex-1 bg-border-subtle" />
    </div>
  )
}
