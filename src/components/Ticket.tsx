"use client"

import Image from 'next/image'
import blazersCourt from '@/app/images/blazers-court.jpg'
import blazersLogo from '@/app/images/blazers-logo.jpg'
import tapToPay from '../../public/tap-to-pay.jpg'
import notch from '../../public/notch.jpg'

interface TicketProps {
  time: string
  date: string
  team: string
  section: string
  row: string
  seat: string
  entryInfo: string
  onTimeChange: (value: string) => void
  onDateChange: (value: string) => void
  onTeamChange: (value: string) => void
  onSectionChange: (value: string) => void
  onRowChange: (value: string) => void
  onSeatChange: (value: string) => void
  onEntryInfoChange: (value: string) => void
}

export default function Ticket({
  time,
  date,
  team,
  section,
  row,
  seat,
  entryInfo,
  onTimeChange,
  onDateChange,
  onTeamChange,
  onSectionChange,
  onRowChange,
  onSeatChange,
  onEntryInfoChange
}: TicketProps) {
  return (
    <div className="relative w-full max-w-md flex-shrink-0 border border-[#6c6c6c]">
      
      {/* Notch at top center */}
      <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 z-10">
        <Image src={notch} alt="Notch" className="w-12 h-7 object-contain" />
      </div>
      
      <div className="p-4 pt-2">
        <div className="flex justify-between mb-6">
          <Image src={blazersLogo} alt="Blazers" className="w-7 h-auto aspect-[73/88] object-contain" />

          <div className="flex flex-col justify-end text-right">
            <input
              type="text"
              value={time}
              onChange={(e) => onTimeChange(e.target.value)}
              className="w-[6.875rem] bg-transparent text-white text-sm"
            />
            <input
              type="text"
              value={date}
              onChange={(e) => onDateChange(e.target.value)}
              className="w-[6.875rem] bg-transparent text-white text-lg font-medium"
            />
          </div>
        </div>

        <div className="overflow-hidden -mx-4 mb-3">
          <Image src={blazersCourt} alt="Basketball court" className="w-full object-contain" />
        </div>

        <div className="space-y-4 mb-[4.75rem]">
        <div>
          <div className="text-xs">MODA CENTER</div>
          <input
            type="text"
            value={team}
            onChange={(e) => onTeamChange(e.target.value)}
            className="bg-transparent text-white text-2xl w-full"
          />
        </div>
        <div className="flex">
          <div className="flex-shrink-0">
            <div className="text-xs">SEC</div>
            <input
              type="text"
              value={section}
              onChange={(e) => onSectionChange(e.target.value)}
              className="bg-transparent text-white text-2xl w-16"
            />
          </div>
          <div className="flex-1 flex justify-center">
            <div className="w-5">
              <div className="text-xs">ROW</div>
              <input
                type="text"
                value={row}
                onChange={(e) => onRowChange(e.target.value)}
                className="bg-transparent text-white text-2xl w-16"
              />
            </div>
          </div>
          <div className="flex-shrink-0">
            <div className="text-xs text-right">SEAT</div>
            <input
              type="text"
              value={seat}
              onChange={(e) => onSeatChange(e.target.value)}
              className="bg-transparent text-white text-2xl w-16 text-right"
            />
          </div>
        </div>
        <div>
          <div className="text-xs">ENTRY INFO</div>
          <input
            type="text"
            value={entryInfo}
            onChange={(e) => onEntryInfoChange(e.target.value)}
            className="bg-transparent text-white text-2xl w-full"
          />
        </div>
        </div>

        {/* Tap to pay icon at bottom right */}
        <div className="absolute bottom-1 right-2">
          <Image src={tapToPay} alt="Tap to pay" className="w-8 h-8 object-contain" />
        </div>
      </div>
    </div>
  )
}