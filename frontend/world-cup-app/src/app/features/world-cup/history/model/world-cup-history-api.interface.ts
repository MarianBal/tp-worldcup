// Modela un jugador en los rankings de goleadores o asistentes
// que devuelve el WorldCupCore
export interface PlayerStatApi {
  playerName?: string;
  teamName?: string;
  goals?: number;
  assists?: number;
}

// Modela un equipo en el ranking de fair play
export interface TeamFairPlayApi {
  teamName?: string;
  cards?: number;
}

// Modela cada mundial dentro de la respuesta del WorldCupCore
// Los campos coinciden exactamente con el WorldCupHistoryItemViewModel del backend
export interface WorldCupHistoryItemApi {
  worldCupId: string;
  edition: number;
  // Fecha en formato ISO, se formatea en el template con el pipe date de Angular
  finalDate: string;
  // A diferencia de la WorldCupAPI, acá campeón y demás son strings directos
  champion: string;
  runnerUp: string;
  thirdPlace: string;
  fourthPlace: string;
  totalMatches: number;
  totalGoals: number;
  averageGoalsPerMatch: number;
  yellowCards: number;
  redCards: number;
  topScorer: PlayerStatApi;
  topAssist: PlayerStatApi;
  bestFairPlay: TeamFairPlayApi;
  worstFairPlay: TeamFairPlayApi;
}

// Respuesta completa del endpoint GET /worldCupCore/world-cup/history
// Envuelve la lista de mundiales en un objeto con la propiedad items
export interface WorldCupHistoryApiResponse {
  items: WorldCupHistoryItemApi[];
}
