"use client"

import { useState, useRef, useEffect } from 'react'
import { MoreHorizontal } from 'lucide-react'
import { useSchedule } from '@/hooks/useSchedule'
import HoldNearReader from '@/components/ApplePayAnimation'
import Ticket from '@/components/Ticket'

// Key for localStorage
const STORAGE_KEY = 'blazers-ticket-simulator-state'

// Interface for the persisted state
interface TicketState {
  sharedSection: string
  sharedRow: string
  sharedEntryInfo: string
  time1: string
  date1: string
  team1: string
  seat1: string
  time2: string
  date2: string
  team2: string
  seat2: string
  currentIndex: number
}

export default function Component() {
  const { time: defaultTime, date: defaultDate, team: defaultTeam } = useSchedule()
  
  // Loading state to prevent flash
  const [isLoaded, setIsLoaded] = useState(false)
  
  // Function to load state from localStorage
  const loadStateFromStorage = (): Partial<TicketState> => {
    if (typeof window === 'undefined') return {}
    
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? JSON.parse(stored) : {}
    } catch (error) {
      console.error('Error loading state from localStorage:', error)
      return {}
    }
  }

  // Function to save state to localStorage
  const saveStateToStorage = (state: TicketState) => {
    if (typeof window === 'undefined') return
    
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch (error) {
      console.error('Error saving state to localStorage:', error)
    }
  }

  // Initialize state with defaults (will be updated after localStorage loads)
  // Shared state (synchronized between tickets)
  const [sharedSection, setSharedSection] = useState('317')
  const [sharedRow, setSharedRow] = useState('J')
  const [sharedEntryInfo, setSharedEntryInfo] = useState('C18')

  // State for ticket 1
  const [time1, setTime1] = useState(defaultTime)
  const [date1, setDate1] = useState(defaultDate)
  const [team1, setTeam1] = useState(defaultTeam)
  const [seat1, setSeat1] = useState('7')

  // State for ticket 2
  const [time2, setTime2] = useState(defaultTime)
  const [date2, setDate2] = useState(defaultDate)
  const [team2, setTeam2] = useState(defaultTeam)
  const [seat2, setSeat2] = useState('8')

  // Swipe functionality
  const containerRef = useRef<HTMLDivElement>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [startX, setStartX] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [translateX, setTranslateX] = useState(0)

  // Load localStorage data after component mounts to prevent flash
  useEffect(() => {
    const savedState = loadStateFromStorage()
    
    // Update all state with saved values
    if (savedState.sharedSection) setSharedSection(savedState.sharedSection)
    if (savedState.sharedRow) setSharedRow(savedState.sharedRow)
    if (savedState.sharedEntryInfo) setSharedEntryInfo(savedState.sharedEntryInfo)
    if (savedState.time1) setTime1(savedState.time1)
    if (savedState.date1) setDate1(savedState.date1)
    if (savedState.team1) setTeam1(savedState.team1)
    if (savedState.seat1) setSeat1(savedState.seat1)
    if (savedState.time2) setTime2(savedState.time2)
    if (savedState.date2) setDate2(savedState.date2)
    if (savedState.team2) setTeam2(savedState.team2)
    if (savedState.seat2) setSeat2(savedState.seat2)
    if (savedState.currentIndex !== undefined) setCurrentIndex(savedState.currentIndex)
    
    setIsLoaded(true)
  }, []) // Empty dependency array means this runs once after mount

  const handleTouchStart = (e: React.TouchEvent) => {
    setStartX(e.touches[0].clientX)
    setIsDragging(true)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return
    
    // Don't preventDefault here - will be handled by native listener
    
    const currentX = e.touches[0].clientX
    const diff = currentX - startX
    const containerWidth = containerRef.current?.clientWidth || 0
    const gap = 5 // 5px gap between tickets
    
    // Calculate new translateX based on current index and drag distance
    const baseTranslate = -currentIndex * (containerWidth + gap)
    setTranslateX(baseTranslate + diff)
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!isDragging) return
    setIsDragging(false)
    
    const endX = e.changedTouches[0].clientX
    const diff = endX - startX
    const containerWidth = containerRef.current?.clientWidth || 0
    const gap = 5 // 5px gap between tickets
    const threshold = containerWidth * 0.3 // 30% of container width

    let newIndex = currentIndex

    if (diff > threshold && currentIndex > 0) {
      newIndex = currentIndex - 1
    } else if (diff < -threshold && currentIndex < 1) {
      newIndex = currentIndex + 1
    }

    setCurrentIndex(newIndex)
    setTranslateX(-newIndex * (containerWidth + gap))
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    setStartX(e.clientX)
    setIsDragging(true)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return
    
    e.preventDefault() // Prevent text selection while dragging
    
    const currentX = e.clientX
    const diff = currentX - startX
    const containerWidth = containerRef.current?.clientWidth || 0
    const gap = 5 // 5px gap between tickets
    
    const baseTranslate = -currentIndex * (containerWidth + gap)
    setTranslateX(baseTranslate + diff)
  }

  const handleMouseUp = (e: React.MouseEvent) => {
    if (!isDragging) return
    setIsDragging(false)
    
    const endX = e.clientX
    const diff = endX - startX
    const containerWidth = containerRef.current?.clientWidth || 0
    const gap = 5 // 5px gap between tickets
    const threshold = containerWidth * 0.3

    let newIndex = currentIndex

    if (diff > threshold && currentIndex > 0) {
      newIndex = currentIndex - 1
    } else if (diff < -threshold && currentIndex < 1) {
      newIndex = currentIndex + 1
    }

    setCurrentIndex(newIndex)
    setTranslateX(-newIndex * (containerWidth + gap))
  }

  useEffect(() => {
    const handleResize = () => {
      const containerWidth = containerRef.current?.clientWidth || 0
      const gap = 5 // 5px gap between tickets
      setTranslateX(-currentIndex * (containerWidth + gap))
    }

    window.addEventListener('resize', handleResize)
    handleResize() // Set initial position

    return () => window.removeEventListener('resize', handleResize)
  }, [currentIndex])

  // Add native touch event listeners to prevent default behavior
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const handleTouchMoveNative = (e: TouchEvent) => {
      if (isDragging) {
        e.preventDefault() // This will work with native events
      }
    }

    // Add with { passive: false } to allow preventDefault
    container.addEventListener('touchmove', handleTouchMoveNative, { passive: false })

    return () => {
      container.removeEventListener('touchmove', handleTouchMoveNative)
    }
  }, [isDragging])

  // Save state to localStorage whenever any state changes
  useEffect(() => {
    const currentState: TicketState = {
      sharedSection,
      sharedRow,
      sharedEntryInfo,
      time1,
      date1,
      team1,
      seat1,
      time2,
      date2,
      team2,
      seat2,
      currentIndex
    }
    
    saveStateToStorage(currentState)
  }, [
    sharedSection,
    sharedRow,
    sharedEntryInfo,
    time1,
    date1,
    team1,
    seat1,
    time2,
    date2,
    team2,
    seat2,
    currentIndex
  ])

  // Show loading screen until localStorage data is loaded
  if (!isLoaded) {
    return (
      <div className="flex flex-col h-screen bg-black text-white font-sans items-center justify-center">
        <div className="text-white text-lg">Loading...</div>
      </div>
    )
  }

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

      {/* Swipeable Ticket Container */}
      <div className="flex-2 flex justify-center items-center p-4 overflow-hidden">
        <div 
          ref={containerRef}
          className="relative w-full max-w-md touch-pan-x"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          style={{ userSelect: 'none' }}
        >
          <div 
            className="flex gap-[5px] transition-transform duration-300 ease-out"
            style={{ 
              transform: `translateX(${translateX}px)`,
              transitionDuration: isDragging ? '0ms' : '300ms'
            }}
          >
            <Ticket
              time={time1}
              date={date1}
              team={team1}
              section={sharedSection}
              row={sharedRow}
              seat={seat1}
              entryInfo={sharedEntryInfo}
              onTimeChange={setTime1}
              onDateChange={setDate1}
              onTeamChange={setTeam1}
              onSectionChange={setSharedSection}
              onRowChange={setSharedRow}
              onSeatChange={setSeat1}
              onEntryInfoChange={setSharedEntryInfo}
            />
            <Ticket
              time={time2}
              date={date2}
              team={team2}
              section={sharedSection}
              row={sharedRow}
              seat={seat2}
              entryInfo={sharedEntryInfo}
              onTimeChange={setTime2}
              onDateChange={setDate2}
              onTeamChange={setTeam2}
              onSectionChange={setSharedSection}
              onRowChange={setSharedRow}
              onSeatChange={setSeat2}
              onEntryInfoChange={setSharedEntryInfo}
            />
          </div>
        </div>
      </div>

      {/* Ticket Indicator Dots */}
      <div className="flex justify-center space-x-2 pb-4">
        <div 
          className={`w-2 h-2 rounded-full transition-colors ${
            currentIndex === 0 ? 'bg-white' : 'bg-gray-500'
          }`}
        />
        <div 
          className={`w-2 h-2 rounded-full transition-colors ${
            currentIndex === 1 ? 'bg-white' : 'bg-gray-500'
          }`}
        />
      </div>

      {/* Bottom Bar - Hold Near Reader */}
      <div className="flex flex-col items-center p-4 space-y-3">
        <HoldNearReader size={200} />
      </div>
    </div>
  )
}