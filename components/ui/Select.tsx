'use client'

import { useEffect, useRef, useState } from 'react'
import {
  Field,
  Label,
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from '@headlessui/react'
import { ChevronDownIcon } from '@heroicons/react/20/solid'
import UISpinner from './Spinner'

export interface UISelectOption<T extends string = string> {
  value: T
  label: string
}

export interface UISelectProps<T extends string = string> {
  value: T
  options: UISelectOption<T>[]
  onChange: (value: T) => void
  label?: string
  className?: string
  disabled?: boolean
  isLoading?: boolean
  size?: 'sm' | 'md'
}

const selectSizes = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-3.5 py-2 text-sm',
}

export default function UISelect<T extends string = string>({
  value,
  options,
  onChange,
  label,
  className = '',
  disabled = false,
  isLoading = false,
  size = 'md',
}: UISelectProps<T>) {
  const selectedOption =
    options.find((opt) => opt.value === value) || options[0]
  const borderClass = isLoading ? 'border-brand/60' : 'border-border-default'
  const isHiddenRef = useRef(false)
  const [listboxKey, setListboxKey] = useState(0)

  useEffect(() => {
    isHiddenRef.current = false

    return () => {
      isHiddenRef.current = true
      queueMicrotask(() => {
        if (isHiddenRef.current) {
          setListboxKey((current) => current + 1)
        }
      })
    }
  }, [])

  return (
    <Field
      disabled={disabled}
      className={`inline-flex flex-col gap-1.5 ${className}`.trim()}
    >
      {label ? (
        <Label className="label-form">
          {label}
        </Label>
      ) : null}
      <Listbox key={listboxKey} value={value} onChange={onChange}>
        <ListboxButton
          aria-busy={isLoading || undefined}
          className={`relative w-full cursor-pointer rounded-control border ${borderClass} bg-canvas/80 ${selectSizes[size]} pr-8 text-left font-medium text-fg-primary shadow-xs transition-colors focus:outline-none data-hover:border-fg-muted/50 data-focus:border-brand data-focus:ring-2 data-focus:ring-brand/40 data-disabled:cursor-not-allowed data-disabled:opacity-50`}
        >
          <span className="block truncate">{selectedOption?.label}</span>
          <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5 text-fg-muted">
            {isLoading ? (
              <UISpinner size="sm" className="text-brand" />
            ) : (
              <ChevronDownIcon className="h-4 w-4" aria-hidden="true" />
            )}
          </span>
        </ListboxButton>

        <ListboxOptions
          anchor="bottom start"
          modal={false}
          transition
          className="[--anchor-gap:4px] z-60 max-h-60 w-(--button-width) overflow-auto rounded-control border border-border-default bg-surface py-1 text-sm shadow-xl focus:outline-none transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 data-closed:pointer-events-none"
        >
          {options.map((option) => (
            <ListboxOption
              key={option.value}
              value={option.value}
              className="group relative cursor-pointer select-none py-2 px-3 text-fg-secondary transition-colors focus:outline-none data-focus:bg-surface-hover data-focus:text-fg-primary data-selected:font-semibold data-selected:text-brand data-focus:data-selected:text-brand"
            >
              <span className="block truncate">{option.label}</span>
            </ListboxOption>
          ))}
        </ListboxOptions>
      </Listbox>
    </Field>
  )
}
