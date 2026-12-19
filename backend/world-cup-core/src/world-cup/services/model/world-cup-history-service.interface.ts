// Modela la respuesta del endpoint GET /world-cup/:worldCupId
// Contiene los metadatos generales del mundial (no las estadísticas)
export interface WorldCupHistoryApiResponse {
  worldCupId?: string;
  edition?: number;
  // ENDED = final jugada, READY_FOR_FINAL = pendiente de jugar
  status?: string;
  finalDate?: string;
  // Fecha de creación del mundial, la usamos como fecha de la final
  createdAt?: string;
  // El campeón y demás posiciones vienen como objetos, no como strings
  champion?: { teamId?: string; teamName?: string };
  runnerUp?: { teamId?: string; teamName?: string };
  thirdPlace?: { teamId?: string; teamName?: string };
  fourthPlace?: { teamId?: string; teamName?: string };
}

// Modela la respuesta del endpoint GET /world-cup/:worldCupId/stats
// Contiene todas las estadísticas agregadas del torneo
export interface WorldCupStatsApiResponse {
  totalMatches?: number;
  totalGoals?: number;
  // Ojo: la API usa avgGoalsPerMatch, no averageGoalsPerMatch
  avgGoalsPerMatch?: number;
  // Las tarjetas vienen anidadas dentro de un objeto cards
  cards?: { totalYellowCards?: number; totalRedCards?: number };
  // Arrays con los rankings, tomamos [0] para el líder
  topScorers?: PlayerStatApiItem[];
  topAssists?: PlayerStatApiItem[];
  // El podio también viene en las stats, más confiable que en los metadatos
  champion?: { teamId?: string; teamName?: string };
  runnerUp?: { teamId?: string; teamName?: string };
  thirdPlace?: { teamId?: string; teamName?: string };
  fourthPlace?: { teamId?: string; teamName?: string };
}

// Modela un jugador dentro de los rankings de goleadores o asistentes
export interface PlayerStatApiItem {
  playerName?: string;
  teamName?: string;
  goals?: number;
  assists?: number;
  // La API usa value para representar goles o asistencias según el contexto
  value?: number;
}

// Modela un equipo en el ranking de fair play
export interface TeamFairPlayApiItem {
  teamName?: string;
  cards?: number;
}

// Modelo de datos que el service construye y entrega al controller
// Es la versión "aplanada" y procesada lista para el frontend
export interface WorldCupHistoryItemViewModel {
  worldCupId: string;
  edition: number;
  finalDate: string;
  // A diferencia de la API, acá son strings directos, no objetos
  champion: string;
  runnerUp: string;
  thirdPlace: string;
  fourthPlace: string;
  totalMatches: number;
  totalGoals: number;
  averageGoalsPerMatch: number;
  yellowCards: number;
  redCards: number;
  topScorer: PlayerStatApiItem;
  topAssist: PlayerStatApiItem;
  bestFairPlay: TeamFairPlayApiItem;
  worstFairPlay: TeamFairPlayApiItem;
}

// Respuesta final que devuelve el service al controller
// Envuelve la lista de mundiales en un objeto con la propiedad items
export interface WorldCupHistoryScreenResponse {
  items: WorldCupHistoryItemViewModel[];
}
