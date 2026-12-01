"use client"

import { useState, useRef, useEffect } from 'react'
import { MoreHorizontal } from 'lucide-react'
import { getDefaultGame, toDayKey } from '@/utils/schedule'
import HoldNearReader from '@/components/ApplePayAnimation'
import Ticket from '@/components/Ticket'

// Key for localStorage
const STORAGE_KEY = 'blazers-ticket-simulator-state'

const DEFAULT_SECTION = '317'
const DEFAULT_ROW = 'J'
const DEFAULT_ENTRY_INFO = 'C18'
const DEFAULT_SEATS = ['7', '8']

// Game fields the user has edited. Only valid for the day they were made, so
// every new day falls back to that day's opponent/time from the schedule.
interface GameOverrides {
  day?: string
  team?: string
  date?: string
  time?: string
}

// Interface for the persisted state
interface TicketState {
  sharedSection: string
  sharedRow: string
  sharedEntryInfo: string
  seats: string[]
  gameOverrides: GameOverrides
}

// Next seat after the given one ("7" -> "8"); blank if it isn't a plain number
const nextSeat = (seat: string | undefined): string =>
  seat !== undefined && /^\d+$/.test(seat) ? String(Number(seat) + 1) : ''

export default function Component() {
  // Loading state to prevent flash
  const [isLoaded, setIsLoaded] = useState(false)

  // Function to load state from localStorage
  const loadStateFromStorage = (): Partial<TicketState> & { seat1?: string; seat2?: string } => {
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

  // Today's game from the schedule (refreshed after mount)
  const [defaultGame, setDefaultGame] = useState(() => getDefaultGame())
  const [gameOverrides, setGameOverrides] = useState<GameOverrides>({})
  const team = gameOverrides.team ?? defaultGame.team
  const date = gameOverrides.date ?? defaultGame.date
  const time = gameOverrides.time ?? defaultGame.time

  // Shared state (synchronized between all tickets)
  const [sharedSection, setSharedSection] = useState(DEFAULT_SECTION)
  const [sharedRow, setSharedRow] = useState(DEFAULT_ROW)
  const [sharedEntryInfo, setSharedEntryInfo] = useState(DEFAULT_ENTRY_INFO)

  // One seat per ticket (independent between tickets)
  const [seats, setSeats] = useState(DEFAULT_SEATS)

  // Dropdown menu
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  // Swipe functionality
  const containerRef = useRef<HTMLDivElement>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [startX, setStartX] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [translateX, setTranslateX] = useState(0)

  // Load localStorage data after component mounts to prevent flash
  useEffect(() => {
    const savedState = loadStateFromStorage()
    const today = new Date()

    if (savedState.sharedSection) setSharedSection(savedState.sharedSection)
    if (savedState.sharedRow) setSharedRow(savedState.sharedRow)
    if (savedState.sharedEntryInfo) setSharedEntryInfo(savedState.sharedEntryInfo)

    // Older saves kept seat1/seat2 instead of a seats list
    const savedSeats = savedState.seats?.length
      ? savedState.seats
      : savedState.seat1 && savedState.seat2
        ? [savedState.seat1, savedState.seat2]
        : DEFAULT_SEATS
    setSeats(savedSeats)

    // Always start from today's game; keep edits only if they were made today
    setDefaultGame(getDefaultGame(today))
    if (savedState.gameOverrides?.day === toDayKey(today)) setGameOverrides(savedState.gameOverrides)

    setIsLoaded(true)
  }, []) // Empty dependency array means this runs once after mount

  // Close the menu on outside click or Escape
  useEffect(() => {
    if (!menuOpen) return

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false)
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('touchstart', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('touchstart', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpen])

  const setGameOverride = (field: 'team' | 'date' | 'time', value: string) => {
    setGameOverrides((prev) => ({ ...prev, day: toDayKey(new Date()), [field]: value }))
  }

  const setSeat = (index: number, value: string) => {
    setSeats((prev) => {
      // Editing the first ticket renumbers the rest sequentially after it
      if (index === 0 && /^\d+$/.test(value)) {
        return prev.map((_, i) => String(Number(value) + i))
      }
      return prev.map((seat, i) => (i === index ? value : seat))
    })
  }

  const addTicket = () => {
    setSeats((prev) => [...prev, nextSeat(prev[prev.length - 1])])
    setCurrentIndex(seats.length) // jump to the new ticket
    setMenuOpen(false)
  }

  const resetTickets = () => {
    setSeats(DEFAULT_SEATS)
    setSharedSection(DEFAULT_SECTION)
    setSharedRow(DEFAULT_ROW)
    setSharedEntryInfo(DEFAULT_ENTRY_INFO)
    setGameOverrides({})
    setDefaultGame(getDefaultGame())
    setCurrentIndex(0)
    setMenuOpen(false)
  }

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
    } else if (diff < -threshold && currentIndex < seats.length - 1) {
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
    } else if (diff < -threshold && currentIndex < seats.length - 1) {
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
    if (!isLoaded) return

    saveStateToStorage({
      sharedSection,
      sharedRow,
      sharedEntryInfo,
      seats,
      gameOverrides
    })
  }, [isLoaded, sharedSection, sharedRow, sharedEntryInfo, seats, gameOverrides])

  // Show loading screen until localStorage data is loaded
  if (!isLoaded) {
    return (
      <div className="flex flex-col h-screen bg-black text-white font-sans items-center justify-center">
        <div className="text-white text-lg">Loading...</div>
      </div>
    )
  }

  return (
    // min-h-dvh (not h-screen/100vh): 100vh is taller than the visible area in iOS Safari
    <div className="flex flex-col min-h-screen min-h-dvh bg-black text-white font-sans">
      {/* Navigation Bar */}
      <div className="flex justify-between items-center p-4">
        <button className="text-white font-bold">
          Done
        </button>
        <div ref={menuRef} className="relative">
          <button
            className="text-white border-[1px] border-white rounded-full"
            aria-label="Menu"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <MoreHorizontal size={18} className="w-[1.125rem] h-[1.125rem]" />
          </button>
          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 top-full mt-2 w-44 z-20 overflow-hidden rounded-xl bg-[#2c2c2e] shadow-lg"
            >
              <button
                role="menuitem"
                className="block w-full px-4 py-3 text-left text-white hover:bg-white/10"
                onClick={addTicket}
              >
                Add ticket
              </button>
              <button
                role="menuitem"
                className="block w-full border-t border-white/10 px-4 py-3 text-left text-white hover:bg-white/10"
                onClick={resetTickets}
              >
                Reset
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Swipeable Ticket Container */}
      <div className="flex-2 flex justify-center items-center p-4 overflow-hidden">
        <div 
          ref={containerRef}
          className="relative w-[25.5rem] max-w-full touch-pan-x"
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
            {seats.map((seat, index) => (
              <Ticket
                key={index}
                time={time}
                date={date}
                team={team}
                section={sharedSection}
                row={sharedRow}
                seat={seat}
                entryInfo={sharedEntryInfo}
                onTimeChange={(value) => setGameOverride('time', value)}
                onDateChange={(value) => setGameOverride('date', value)}
                onTeamChange={(value) => setGameOverride('team', value)}
                onSectionChange={setSharedSection}
                onRowChange={setSharedRow}
                onSeatChange={(value) => setSeat(index, value)}
                onEntryInfoChange={setSharedEntryInfo}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Ticket Indicator Dots */}
      <div className="flex justify-center space-x-2 pb-4">
        {seats.map((_, index) => (
          <div
            key={index}
            className={`w-2 h-2 rounded-full transition-colors ${
              currentIndex === index ? 'bg-white' : 'bg-gray-500'
            }`}
          />
        ))}
      </div>

      {/* Bottom Bar - Hold Near Reader */}
      <div className="flex flex-col items-center p-4 space-y-3">
        <HoldNearReader size={200} />
      </div>
    </div>
  )
}