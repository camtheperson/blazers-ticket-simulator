"use client"

import { useState } from 'react'
import { MoreHorizontal, } from 'lucide-react'

import blazersCourt from '@/app/images/blazers-court.jpg';
import blazersLogo from '@/app/images/blazers-logo.jpg'
import Image from 'next/image';
import { useSchedule } from '@/hooks/useSchedule';
import HoldNearReader from '@/components/ApplePayAnimation';

export default function Component() {
  const { time: defaultTime, date: defaultDate, team: defaultTeam } = useSchedule();
  const [time, setTime] = useState(defaultTime)
  const [date, setDate] = useState(defaultDate)
  const [team, setTeam] = useState(defaultTeam)
  const [section, setSection] = useState('317')
  const [row, setRow] = useState('J')
  const [seat, setSeat] = useState('7')
  const [entryInfo, setEntryInfo] = useState('C18')

  return (
    <div className="flex flex-col h-screen bg-black text-white font-sans">
      {/* Navigation Bar */}
      <div className="flex justify-between items-center p-4">
        <button className="text-white font-bold">
          Done
        </button>
        <button className="text-white border-[1px] border-white rounded-full">
          <MoreHorizontal size={18} />
        </button>
      </div>

    {/* Ticket Content */}
    <div className="flex-1 flex justify-center items-center p-4">
      <div className="relative w-full max-w-md border-[1px] border-[#6c6c6c] p-4">
        <div className="flex justify-between mb-6">
          <Image src={blazersLogo} alt="Blazers" className="w-7 h-auto aspect-[73/88] object-contain" />

          <div className="flex flex-col justify-end">
            <input
              type="text"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-[100px] bg-transparent text-white text-xs"
            />
            <input
              type="text"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-[100px] bg-transparent text-white text-sm" 
            />
          </div>
        </div>

        <div className="overflow-hidden -mx-4 mb-3">
          <Image src={blazersCourt} alt="Basketball court" className="w-full object-contain" />
        </div>

        <div className="space-y-4 mb-[8vh]">
          <div>
            <div className="text-xs">MODA CENTER</div>
            <input
              type="text"
              value={team}
              onChange={(e) => setTeam(e.target.value)}
              className="bg-transparent text-white text-2xl w-full"
            />
          </div>
          <div className="flex justify-between">
            <div>
              <div className="text-xs">SEC</div>
              <input
                type="text"
                value={section}
                onChange={(e) => setSection(e.target.value)}
                className="bg-transparent text-white text-2xl w-16"
              />
            </div>
            <div>
              <div className="text-xs">ROW</div>
              <input
                type="text"
                value={row}
                onChange={(e) => setRow(e.target.value)}
                className="bg-transparent text-white text-2xl w-16"
              />
            </div>
            <div>
              <div className="text-xs">SEAT</div>
              <input
                type="text"
                value={seat}
                onChange={(e) => setSeat(e.target.value)}
                className="bg-transparent text-white text-2xl w-16"
              />
            </div>
          </div>
          <div>
            <div className="text-xs">ENTRY INFO</div>
            <input
              type="text"
              value={entryInfo}
              onChange={(e) => setEntryInfo(e.target.value)}
              className="bg-transparent text-white text-2xl w-full"
            />
          </div>
        </div>
      </div>
    </div>


      {/* Bottom Bar - Hold Near Reader */}
      <div className="flex flex-col items-center p-4 space-y-3">
        <HoldNearReader size={200} />
      </div>
    </div>
  )
}