"use client"

import Image from 'next/image'

interface HoldNearReaderProps {
  size?: number
  className?: string
}

export default function HoldNearReader({ size = 60, className = '' }: HoldNearReaderProps) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <Image
        src="/hold-near-reader.gif"
        alt="Hold Near Reader"
        width={size}
        height={size}
        className="object-contain"
        unoptimized
      />
    </div>
  )
}