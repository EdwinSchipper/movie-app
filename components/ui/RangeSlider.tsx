'use client'

import { useId, useState } from 'react'
import { Range, Root, Thumb, Track } from '@radix-ui/react-slider'
import UISpinner from './Spinner'

export type UIRangeValue = [number, number]

export interface UIRangeSliderProps {
  value: UIRangeValue
  min?: number
  max?: number
  step?: number
  minStepsBetweenThumbs?: number
  onChange?: (value: UIRangeValue) => void
  onCommit?: (value: UIRangeValue) => void
  label?: string
  minThumbAriaLabel?: string
  maxThumbAriaLabel?: string
  formatValue?: (value: number) => string
  showValueTooltips?: boolean
  disabled?: boolean
  isLoading?: boolean
  name?: string
  className?: string
}

export default function UIRangeSlider({
  value,
  min = 0,
  max = 100,
  step = 1,
  minStepsBetweenThumbs = 0,
  onChange,
  onCommit,
  label,
  minThumbAriaLabel,
  maxThumbAriaLabel,
  formatValue = (current) => String(current),
  showValueTooltips = true,
  disabled = false,
  isLoading = false,
  name,
  className = '',
}: UIRangeSliderProps) {
  const generatedId = useId()
  const labelId = label ? `range-slider-label-${generatedId}` : undefined
  const safeValue = normalizeRangeValue(value, min, max)
  const baseKey = `${safeValue[0]}:${safeValue[1]}`

  const [prevBaseKey, setPrevBaseKey] = useState(baseKey)
  const [draftValue, setDraftValue] = useState<UIRangeValue | null>(null)

  if (prevBaseKey !== baseKey) {
    setPrevBaseKey(baseKey)
    if (draftValue !== null) {
      setDraftValue(null)
    }
  }

  const activeValue = draftValue ?? safeValue

  const resolvedMinLabel =
    minThumbAriaLabel ?? (label ? `${label} minimum` : 'Minimale waarde')
  const resolvedMaxLabel =
    maxThumbAriaLabel ?? (label ? `${label} maximum` : 'Maximale waarde')

  const handleValueChange = (nextValues: number[]) => {
    const nextRange = normalizeRangeValue(nextValues, min, max)
    setDraftValue(nextRange)
    onChange?.(nextRange)
  }

  const handleValueCommit = (committedValues: number[]) => {
    const nextRange = normalizeRangeValue(committedValues, min, max)
    if (nextRange[0] === safeValue[0] && nextRange[1] === safeValue[1]) {
      setDraftValue(null)
      return
    }
    onCommit?.(nextRange)
  }

  return (
    <div
      role={labelId ? 'group' : undefined}
      aria-labelledby={labelId}
      aria-busy={isLoading || undefined}
      className={`inline-flex flex-col gap-1.5 select-none ${
        disabled ? 'opacity-50 cursor-not-allowed' : ''
      } ${className}`.trim()}
    >
      {label ? (
        <div className="flex items-center justify-between gap-2">
          <span id={labelId} className="label-form">
            {label}
          </span>
          {isLoading ? <UISpinner size="xs" className="text-brand" /> : null}
        </div>
      ) : null}

      <div
        className={`flex items-center px-2.5 ${
          showValueTooltips ? 'pt-7 pb-2' : 'py-2.5'
        }`}
      >
        <Root
          value={activeValue}
          min={min}
          max={max}
          step={step}
          minStepsBetweenThumbs={minStepsBetweenThumbs}
          preserveThumbOrder
          disabled={disabled}
          name={name}
          onValueChange={handleValueChange}
          onValueCommit={handleValueCommit}
          className="relative flex w-full touch-none items-center"
        >
          <Track className="relative h-1.5 w-full grow overflow-hidden rounded-pill bg-surface-hover border border-border-subtle">
            <Range className="absolute h-full rounded-pill bg-brand" />
          </Track>

          {activeValue.map((thumbValue, index) => (
            <Thumb
              key={index === 0 ? 'min' : 'max'}
              aria-label={index === 0 ? resolvedMinLabel : resolvedMaxLabel}
              className="group relative block h-4 w-4 rounded-pill border-2 border-brand bg-canvas shadow-xs transition-transform motion-reduce:transition-none hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 data-disabled:pointer-events-none after:absolute after:-inset-2 after:content-[''] cursor-grab active:cursor-grabbing"
            >
              {showValueTooltips ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-xs border border-border-default bg-surface px-1.5 py-0.5 font-mono text-2xs font-semibold leading-none text-fg-primary shadow-xs whitespace-nowrap"
                >
                  {formatValue(thumbValue)}
                  <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-surface" />
                </span>
              ) : null}
            </Thumb>
          ))}
        </Root>
      </div>
    </div>
  )
}

function normalizeRangeValue(
  values: readonly number[],
  min: number,
  max: number
): UIRangeValue {
  const safeMinBound = Math.min(min, max)
  const safeMaxBound = Math.max(min, max)
  const rawFirst = Number.isFinite(values[0]) ? values[0] : safeMinBound
  const rawSecond = Number.isFinite(values[1]) ? values[1] : safeMaxBound

  const clampedFirst = Math.min(safeMaxBound, Math.max(safeMinBound, rawFirst))
  const clampedSecond = Math.min(safeMaxBound, Math.max(safeMinBound, rawSecond))

  return clampedFirst <= clampedSecond
    ? [clampedFirst, clampedSecond]
    : [clampedSecond, clampedFirst]
}
