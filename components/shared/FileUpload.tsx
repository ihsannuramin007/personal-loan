'use client'

import { useRef, useState, DragEvent, ChangeEvent } from 'react'
import { Upload, X, FileText } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FileUploadProps {
  onFileSelect: (file: File) => void
  onClear?: () => void
  accept?: string
  maxSizeMB?: number
  error?: string
  disabled?: boolean
}

const MAX_SIZE_MB = 5

export default function FileUpload({
  onFileSelect,
  onClear,
  accept = 'image/jpeg,image/jpg,image/png,image/webp,application/pdf',
  maxSizeMB = MAX_SIZE_MB,
  error,
  disabled,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)
  const [selected, setSelected] = useState<File | null>(null)
  const [localError, setLocalError] = useState<string | null>(null)

  function handleFile(file: File) {
    setLocalError(null)
    if (file.size > maxSizeMB * 1024 * 1024) {
      setLocalError(`File terlalu besar. Maksimal ${maxSizeMB}MB.`)
      return
    }
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf']
    if (!allowed.includes(file.type)) {
      setLocalError('Format tidak didukung. Gunakan JPG, PNG, WEBP, atau PDF.')
      return
    }
    setSelected(file)
    onFileSelect(file)
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  function handleClear() {
    setSelected(null)
    setLocalError(null)
    if (inputRef.current) inputRef.current.value = ''
    onClear?.()
  }

  const displayError = localError || error

  if (selected) {
    return (
      <div className="border-2 border-black bg-cream-dark p-4 flex items-center gap-3">
        <FileText size={24} className="text-black flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="font-bold truncate">{selected.name}</p>
          <p className="text-sm text-gray-500">
            {(selected.size / 1024 / 1024).toFixed(2)} MB
          </p>
        </div>
        <button
          type="button"
          onClick={handleClear}
          className="flex-shrink-0 hover:opacity-70 transition-opacity"
          aria-label="Hapus file"
        >
          <X size={20} />
        </button>
      </div>
    )
  }

  return (
    <div>
      <div
        onClick={() => !disabled && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={cn(
          'border-2 border-dashed border-black p-8 text-center cursor-pointer transition-colors',
          dragOver ? 'bg-yellow-50 border-solid' : 'bg-cream-dark',
          disabled && 'opacity-50 cursor-not-allowed',
          displayError && 'border-[#FF4747]'
        )}
      >
        <Upload className="mx-auto mb-3 text-gray-500" size={32} />
        <p className="font-bold">Drag &amp; drop atau klik untuk upload</p>
        <p className="text-sm text-gray-500 mt-1">JPG, PNG, WEBP, PDF — maks {maxSizeMB}MB</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        disabled={disabled}
        className="hidden"
      />
      {displayError && (
        <p className="text-sm text-[#FF4747] font-bold mt-1.5">{displayError}</p>
      )}
    </div>
  )
}
