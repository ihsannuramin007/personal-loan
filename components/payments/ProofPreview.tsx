'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Download, ExternalLink, FileText } from 'lucide-react'

interface ProofPreviewProps {
  fileUrl: string
  fileName: string
}

export default function ProofPreview({ fileUrl, fileName }: ProofPreviewProps) {
  const [imgError, setImgError] = useState(false)
  const isPdf = fileName.toLowerCase().endsWith('.pdf')

  if (isPdf || imgError) {
    return (
      <div className="border-2 border-black bg-cream-dark p-8 text-center">
        <FileText className="mx-auto mb-3 text-gray-500" size={48} />
        <p className="font-bold mb-4">{fileName}</p>
        <a
          href={fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 border-2 border-black bg-white px-5 py-2.5 font-bold shadow-brutal hover:shadow-brutal-sm hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-100"
        >
          <Download size={16} />
          Unduh File
        </a>
      </div>
    )
  }

  return (
    <div className="border-2 border-black">
      <div className="relative w-full min-h-[300px] bg-cream-dark">
        <Image
          src={fileUrl}
          alt={`Bukti transfer: ${fileName}`}
          fill
          className="object-contain"
          onError={() => setImgError(true)}
        />
      </div>
      <div className="border-t-2 border-black p-3 flex items-center justify-between bg-white">
        <p className="text-sm text-gray-600 truncate mr-3">{fileName}</p>
        <a
          href={fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-sm font-bold text-[#1A1AFF] hover:opacity-70 flex-shrink-0"
        >
          <ExternalLink size={14} />
          Buka
        </a>
      </div>
    </div>
  )
}
