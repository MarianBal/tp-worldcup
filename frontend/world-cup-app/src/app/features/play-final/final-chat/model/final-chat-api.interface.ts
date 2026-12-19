export interface FinalChatOptionApiItem {
  index: number;
  action: string;
  label: string;
};

export interface FinalChatMessageApiItem {
  type: string;
  text: string;
  minute: number;
  turn: number;
  teamId: string | null;
  teamName: string | null;
  playerName: string | null;
};

export interface FinalChatStrategyCatalogApiItem {
  strategy: string;
  strategyLabel: string;
  description: string;
};

export interface FinalChatFormationCatalogApiItem {
  formation: string;
  description: string;
};

export interface FinalChatApiResponse {
  matchId: string;
  teamId: string;
  teamName: string;
  opponentId: string;
  opponentName: string;
  score: string;
  minute: number;
  turn: number;
  zone: string | null;
  possession: string;
  ballCarrier: string;
  eventType: string;
  teamStrategy: string;
  teamFormation: string;
  teamCoachName: string;
  teamCoachProfile: string;
  opponentStrategy: string;
  opponentFormation: string;
  opponentCoachName: string;
  opponentCoachProfile: string;
  options: FinalChatOptionApiItem[];
  messageItems: FinalChatMessageApiItem[];
  isFinished: boolean;
  result: string | null;
};

export interface FinalChatTeamsPreviewApiResponse {
  teamId: string;
  opponentId: string;
  teamName: string;
  teamFlag: string;
  opponentName: string;
  opponentFlag: string;
  worldCupStatus: string;
};