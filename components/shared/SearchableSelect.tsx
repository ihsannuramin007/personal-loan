'use client'

import { useState, useRef, useEffect, useId } from 'react'
import { ChevronDown, Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Option {
  value: string
  label: string
}

interface SearchableSelectProps {
  name: string
  options: Option[]
  value?: string
  defaultValue?: string
  placeholder?: string
  label?: string
  required?: boolean
  onChange?: (value: string) => void
  disabled?: boolean
}

export default function SearchableSelect({
  name,
  options,
  value: controlledValue,
  defaultValue = '',
  placeholder = 'Pilih...',
  label,
  required,
  onChange,
  disabled,
}: SearchableSelectProps) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(defaultValue)
  const containerRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const activeValue = controlledValue !== undefined ? controlledValue : selected
  const selectedOption = options.find((o) => o.value === activeValue)

  const filtered = options.filter((o) =>
    o.label.toLowerCase().includes(search.toLowerCase())
  )

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
        setSearch('')
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  useEffect(() => {
    if (open) setTimeout(() => searchRef.current?.focus(), 50)
  }, [open])

  function select(val: string) {
    setSelected(val)
    setOpen(false)
    setSearch('')
    onChange?.(val)
  }

  function clear(e: React.MouseEvent) {
    e.stopPropagation()
    setSelected('')
    onChange?.('')
  }

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-bold uppercase tracking-wide font-display">
          {label}{required && ' *'}
        </label>
      )}
      <div ref={containerRef} className="relative">
        {/* Hidden input for form submission */}
        <input type="hidden" name={name} value={activeValue} required={required} />

        {/* Trigger */}
        <button
          id={id}
          type="button"
          disabled={disabled}
          onClick={() => !disabled && setOpen((v) => !v)}
          className={cn(
            'w-full flex items-center justify-between gap-2 bg-white border-2 border-black px-4 py-3 font-body text-left',
            'focus:outline-none focus:shadow-brutal-blue focus:border-[#1A1AFF]',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            open && 'border-[#1A1AFF] shadow-brutal-blue'
          )}
        >
          <span className={selectedOption ? 'text-black' : 'text-gray-400'}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <span className="flex items-center gap-1 flex-shrink-0">
            {activeValue && !disabled && (
              <span
                role="button"
                onClick={clear}
                className="p-0.5 hover:bg-cream-dark"
              >
                <X size={12} />
              </span>
            )}
            <ChevronDown size={16} className={cn('transition-transform', open && 'rotate-180')} />
          </span>
        </button>

        {/* Dropdown */}
        {open && (
          <div className="absolute z-50 w-full top-full left-0 border-2 border-black border-t-0 bg-white shadow-brutal max-h-60 flex flex-col">
            {/* Search */}
            <div className="border-b-2 border-black px-3 py-2 flex items-center gap-2">
              <Search size={14} className="text-gray-400 flex-shrink-0" />
              <input
                ref={searchRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari..."
                className="flex-1 text-sm outline-none bg-transparent font-body"
              />
            </div>
            {/* Options */}
            <div className="overflow-y-auto flex-1">
              {filtered.length === 0 ? (
                <p className="px-4 py-3 text-sm text-gray-400 text-center">Tidak ditemukan</p>
              ) : (
                filtered.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => select(opt.value)}
                    className={cn(
                      'w-full text-left px-4 py-2.5 text-sm font-body hover:bg-[#FFD700] hover:font-bold transition-colors border-b border-black/10',
                      opt.value === activeValue && 'bg-[#FFD700] font-bold'
                    )}
                  >
                    {opt.label}
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
