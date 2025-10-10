"use client"

import Image from 'next/image'
import { getAssetPath } from '@/utils/basePath'

interface HoldNearReaderProps {
  size?: number
  className?: string
}

export default function HoldNearReader({ size = 60, className = '' }: HoldNearReaderProps) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <Image
        src={getAssetPath('/hold-near-reader.gif')}
        alt="Hold Near Reader"
        width={size}
        height={size}
        className="object-contain"
        unoptimized
      />
    </div>
  )
}