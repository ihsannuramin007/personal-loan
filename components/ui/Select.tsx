import { SelectHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'
import { ChevronDown } from 'lucide-react'

interface SelectOption {
  value: string
  label: string
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  options: SelectOption[]
  placeholder?: string
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, options, placeholder, id, ...props }, ref) => {
    const selectId = id || label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={selectId}
            className="block text-sm font-bold uppercase tracking-wide font-display"
          >
            {label}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            className={cn(
              'w-full bg-white text-black border-2 border-black px-4 py-3 rounded-none',
              'focus:outline-none focus:shadow-brutal-blue focus:border-[#1A1AFF]',
              'appearance-none cursor-pointer font-body',
              'disabled:bg-cream-dark disabled:cursor-not-allowed',
              error && 'border-[#FF4747]',
              className
            )}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-black"
            size={18}
          />
        </div>
        {error && <p className="text-sm text-[#FF4747] font-bold">{error}</p>}
      </div>
    )
  }
)

Select.displayName = 'Select'

export default Select
