import { useState, useEffect } from 'react'

export interface ScheduleGame {
  time: string;
  date: string;
  isHomeGame: boolean;
  homeTeam: string;
  awayTeam: string;
}

export interface GameDefaults {
  time: string;
  date: string;
  team: string;
}

export function useSchedule(): GameDefaults {
  const [gameDefaults, setGameDefaults] = useState<GameDefaults>({
    time: '7:00 PM',
    date: 'Oct 10, 2025',
    team: 'Sacramento Kings'
  })

  useEffect(() => {
    const loadScheduleData = async () => {
      try {
        const response = await fetch('/schedule.json')
        const schedule: ScheduleGame[] = await response.json()
        
        // Get current date
        const currentDate = new Date()
        
        // Find the game closest to today's date
        let closestGame = schedule[0]
        let closestDiff = Math.abs(new Date(schedule[0].date).getTime() - currentDate.getTime())
        
        for (const game of schedule) {
          const gameDate = new Date(game.date)
          const diff = Math.abs(gameDate.getTime() - currentDate.getTime())
          
          if (diff < closestDiff) {
            closestDiff = diff
            closestGame = game
          }
        }
        
        // Set the default values based on the closest game
        setGameDefaults({
          time: closestGame.time,
          date: closestGame.date,
          // Show the opponent team name for home games, or show the home team for away games
          team: closestGame.isHomeGame ? closestGame.awayTeam : closestGame.homeTeam
        })
      } catch (error) {
        console.error('Failed to load schedule:', error)
        // Keep default values if loading fails
      }
    }
    
    loadScheduleData()
  }, [])

  return {
    time: gameDefaults.time,
    date: gameDefaults.date,
    team: gameDefaults.team
  }
}