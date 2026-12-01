"use client"

import Image from 'next/image'
import { getAssetPath } from '@/utils/basePath'

interface HoldNearReaderProps {
  /** Width in reference px (at 16px root font-size); scales with the screen */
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
        // rem (not px) so the GIF shrinks with the rest of the layout
        style={{ width: `${size / 16}rem`, height: 'auto' }}
        className="object-contain"
        unoptimized
      />
    </div>
  )
}