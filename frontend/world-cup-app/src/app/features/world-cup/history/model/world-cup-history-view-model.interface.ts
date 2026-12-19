// Modela un jugador en los rankings, usado tanto para goleador como asistente
export interface PlayerStatViewModel {
  playerName: string;
  teamName: string;
  goals: number;
  assists: number;
}

// Modela un equipo en el ranking de fair play
export interface TeamFairPlayViewModel {
  teamName: string;
  cards: number;
}

// Modela cada mundial que se muestra en la pantalla
// Es la versión lista para renderizar, sin nulls ni datos crudos de la API
export interface WorldCupHistoryItemViewModel {
  worldCupId: string;
  edition: number;
  finalDate: string;
  champion: string;
  runnerUp: string;
  thirdPlace: string;
  fourthPlace: string;
  totalMatches: number;
  totalGoals: number;
  // Es string porque ya viene formateado con toFixed(2) desde el service
  // por ejemplo "2.83" en vez de 2.8333333
  averageGoalsPerMatch: string;
  yellowCards: number;
  redCards: number;
  topScorer: PlayerStatViewModel;
  topAssist: PlayerStatViewModel;
  bestFairPlay: TeamFairPlayViewModel;
  worstFairPlay: TeamFairPlayViewModel;
}

// Modela el estado completo de la pantalla de historial
// El componente lee este objeto para saber qué mostrar en cada momento
export interface WorldCupHistoryViewModel {
  // true mientras se espera la respuesta del backend
  loading: boolean;
  // mensaje a mostrar si algo salió mal
  errorMessage: string;
  // true cuando no hay mundiales completados todavía
  showNoHistoryState: boolean;
  // lista de mundiales listos para renderizar
  items: WorldCupHistoryItemViewModel[];
}
