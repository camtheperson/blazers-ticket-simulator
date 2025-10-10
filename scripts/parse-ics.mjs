import fs from 'fs';

function parseICSFile(filePath) {
  const icsContent = fs.readFileSync(filePath, 'utf8');
  const games = [];
  
  // Split the content into individual events
  const events = icsContent.split('BEGIN:VEVENT').slice(1); // Remove the first empty split
  
  events.forEach((event, index) => {
    try {
      const lines = event.split('\n');
      let summary = '';
      let dtstart = '';
      let location = '';
      
      // Extract relevant fields
      lines.forEach(line => {
        if (line.startsWith('SUMMARY:')) {
          summary = line.substring(8).trim();
        } else if (line.startsWith('DTSTART:')) {
          dtstart = line.substring(8).trim();
        } else if (line.startsWith('LOCATION:')) {
          location = line.substring(9).trim();
        }
      });
      
      // Skip if missing essential data
      if (!summary || !dtstart) return;
      
      // Parse the date/time (format: 20251023T020000Z)
      const year = parseInt(dtstart.substring(0, 4));
      const month = parseInt(dtstart.substring(4, 6)) - 1; // JS months are 0-indexed
      const day = parseInt(dtstart.substring(6, 8));
      const hour = parseInt(dtstart.substring(9, 11));
      const minute = parseInt(dtstart.substring(11, 13));
      
      const gameDate = new Date(year, month, day, hour, minute);
      
      // Convert UTC to Pacific Time (approximate - doesn't account for DST changes)
      gameDate.setHours(gameDate.getHours() - 8);
      
      // Format display date
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const displayDate = `${months[gameDate.getMonth()]} ${gameDate.getDate()}, ${gameDate.getFullYear()}`;
      
      // Format time
      let displayHour = gameDate.getHours();
      const displayMinute = gameDate.getMinutes().toString().padStart(2, '0');
      const ampm = displayHour >= 12 ? 'PM' : 'AM';
      if (displayHour > 12) displayHour -= 12;
      if (displayHour === 0) displayHour = 12;
      const displayTime = `${displayHour}:${displayMinute} ${ampm}`;
      
      // Parse teams from summary 
      // Format is usually "Team A @ Team B" where Team A is away, Team B is home
      let homeTeam, awayTeam, isHomeGame;
      
      const teams = summary.split(' @ ');
      if (teams.length === 2) {
        awayTeam = teams[0].trim();
        homeTeam = teams[1].trim();
        
        // Determine if this is a Blazers home game
        isHomeGame = homeTeam === 'Portland Trail Blazers';
      } else {
        // Fallback: determine based on location
        if (location.includes('Portland') || location.includes('Moda Center')) {
          isHomeGame = true;
          homeTeam = 'Portland Trail Blazers';
          // Extract opponent from summary
          awayTeam = summary.replace('Portland Trail Blazers', '').replace(' @ ', '').trim();
        } else {
          isHomeGame = false;
          awayTeam = 'Portland Trail Blazers';
          homeTeam = summary.replace('Portland Trail Blazers', '').replace(' @ ', '').trim();
        }
      }
      
      // Standardize team names
      homeTeam = standardizeTeamName(homeTeam);
      awayTeam = standardizeTeamName(awayTeam);
      
      // Skip preseason games (usually in July/early October or at neutral venues like Las Vegas)
      if (gameDate.getMonth() === 6 || // July
          (gameDate.getMonth() === 9 && gameDate.getDate() < 15) || // Early October
          location.includes('Las Vegas')) {
        return; // Skip preseason games
      }
      
      games.push({
        time: displayTime,
        date: displayDate,
        isHomeGame: isHomeGame && homeTeam === 'Blazers',
        homeTeam: homeTeam === 'Portland Trail Blazers' ? 'Blazers' : homeTeam,
        awayTeam: awayTeam === 'Portland Trail Blazers' ? 'Blazers' : awayTeam,
        location: location,
        rawDate: gameDate.toISOString()
      });
      
    } catch (error) {
      console.error(`Error parsing event ${index}:`, error);
    }
  });
  
  // Sort games by date
  games.sort((a, b) => new Date(a.rawDate) - new Date(b.rawDate));
  
  return games;
}

function standardizeTeamName(teamName) {
  // Handle common team name variations
  const teamMap = {
    'Portland Trail Blazers': 'Blazers',
    'Golden State Warriors': 'Golden State Warriors',
    'Los Angeles Lakers': 'Los Angeles Lakers',
    'LA Clippers': 'LA Clippers',
    'Sacramento Kings': 'Sacramento Kings',
    'Phoenix Suns': 'Phoenix Suns',
    'Utah Jazz': 'Utah Jazz',
    'Denver Nuggets': 'Denver Nuggets',
    'Minnesota Timberwolves': 'Minnesota Timberwolves',
    'Oklahoma City Thunder': 'Oklahoma City Thunder',
    'Memphis Grizzlies': 'Memphis Grizzlies',
    'New Orleans Pelicans': 'New Orleans Pelicans',
    'San Antonio Spurs': 'San Antonio Spurs',
    'Dallas Mavericks': 'Dallas Mavericks',
    'Houston Rockets': 'Houston Rockets',
    // Eastern Conference
    'Boston Celtics': 'Boston Celtics',
    'New York Knicks': 'New York Knicks',
    'Brooklyn Nets': 'Brooklyn Nets',
    'Philadelphia 76ers': 'Philadelphia 76ers',
    'Toronto Raptors': 'Toronto Raptors',
    'Chicago Bulls': 'Chicago Bulls',
    'Cleveland Cavaliers': 'Cleveland Cavaliers',
    'Detroit Pistons': 'Detroit Pistons',
    'Indiana Pacers': 'Indiana Pacers',
    'Milwaukee Bucks': 'Milwaukee Bucks',
    'Atlanta Hawks': 'Atlanta Hawks',
    'Charlotte Hornets': 'Charlotte Hornets',
    'Miami Heat': 'Miami Heat',
    'Orlando Magic': 'Orlando Magic',
    'Washington Wizards': 'Washington Wizards'
  };
  
  return teamMap[teamName] || teamName;
}

// Parse the ICS file and create the JSON schedule
console.log('Parsing Blazers ICS file...');
const games = parseICSFile('/Users/cameron.hermens/Sites/blazers-ticket-simulator/public/blazers.ics');

console.log(`Parsed ${games.length} regular season games`);

// Remove the rawDate and location fields for the final JSON (keep only what was requested)
const cleanGames = games.map(game => ({
  time: game.time,
  date: game.date,
  isHomeGame: game.isHomeGame,
  homeTeam: game.homeTeam,
  awayTeam: game.awayTeam
}));

// Save to JSON file
const outputPath = '/Users/cameron.hermens/Sites/blazers-ticket-simulator/public/schedule.json';
fs.writeFileSync(outputPath, JSON.stringify(cleanGames, null, 2));

console.log(`Successfully created schedule.json with ${cleanGames.length} games!`);
console.log('\nFirst 10 games:');
cleanGames.slice(0, 10).forEach((game, index) => {
  const gameType = game.isHomeGame ? 'vs' : '@';
  const opponent = game.isHomeGame ? game.awayTeam : game.homeTeam;
  console.log(`${index + 1}. ${game.date} ${game.time} - Blazers ${gameType} ${opponent}`);
});

console.log('\nSample games around today (October 10, 2025):');
const today = new Date('2025-10-10');
const nearbyGames = games.filter(game => {
  const gameDate = new Date(game.rawDate);
  const diffDays = Math.abs((gameDate - today) / (1000 * 60 * 60 * 24));
  return diffDays <= 7; // Within a week of today
});

nearbyGames.forEach(game => {
  const gameType = game.isHomeGame ? 'vs' : '@';
  const opponent = game.isHomeGame ? game.awayTeam : game.homeTeam;
  console.log(`  ${game.date} ${game.time} - Blazers ${gameType} ${opponent}`);
});