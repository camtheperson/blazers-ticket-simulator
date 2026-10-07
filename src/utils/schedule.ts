import scheduleData from '@/data/schedule.json'

interface ScheduleGame {
  opponent: string
  date: string // YYYY-MM-DD
  time: string
}

export interface GameDefaults {
  team: string
  date: string
  time: string
}

const schedule: ScheduleGame[] = scheduleData

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** Local-time YYYY-MM-DD for a Date. */
export function toDayKey(d: Date): string {
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

/** "2026-10-07" -> "Oct 7, 2026" */
function formatDate(dayKey: string): string {
  const [year, month, day] = dayKey.split('-').map(Number)
  return `${MONTHS[month - 1]} ${day}, ${year}`
}

/**
 * The game to show by default: today's game if there is one, otherwise the next
 * upcoming game, otherwise the final game of the schedule.
 */
export function getDefaultGame(today: Date = new Date()): GameDefaults {
  const todayKey = toDayKey(today)
  const game = schedule.find((g) => g.date >= todayKey) ?? schedule[schedule.length - 1]
  return { team: game.opponent, date: formatDate(game.date), time: game.time }
}
