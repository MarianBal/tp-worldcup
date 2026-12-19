import { LanguageEnum } from '../../../basic/model/language.enum';

export interface LiveEventsApiTeam {
  id: string;
  name: string;
  strategy: string | null;
  formation: string | null;
  coachName: string | null;
  coachProfile: string | null;
}

export interface LiveEventsApiSummary {
  teamGoals: number;
  opponentGoals: number;
  teamYellowCards: number;
  teamRedCards: number;
  opponentYellowCards: number;
  opponentRedCards: number;
}

export interface LiveEventsApiEvent {
  statId: number;
  minute: number;
  turn: number;
  eventType: string;
  zone?: string | null;
  action?: string | null;
  teamId: string | null;
  teamName: string | null;
  playerName?: string | null;
  playerPosition?: string | null;
  cardType?: string | null;
  isGoal: boolean;
  message: string;
  creationDate: string;
}

export interface LiveEventsApiResponse {
  matchId: string;
  isActive: boolean;
  isFinished: boolean;
  minute: number;
  turn: number;
  score: string;
  team: LiveEventsApiTeam;
  opponent: LiveEventsApiTeam;
  summary: LiveEventsApiSummary;
  events: LiveEventsApiEvent[];
}

export type LiveEventStyle = 'goal' | 'yellow' | 'red' | 'sub' | 'info';
export type MatchStatus = 'FINISHED' | 'LIVE' | 'PENDING';

export interface LiveEventsTeamModel {
  id: string;
  name: string;
  strategy: string;
  strategyLabel: string;
  formation: string;
  coachName: string;
  coachProfile: string;
}

export interface LiveEventsSummaryModel extends LiveEventsApiSummary {
  totalGoals: number;
  totalCards: number;
}

export interface LiveEventsFeedItemModel {
  statId: number;
  minute: number;
  minuteLabel: string;
  turn: number;
  type: string;
  style: LiveEventStyle;
  zone: string | null;
  action: string | null;
  teamId: string | null;
  teamName: string | null;
  playerName: string | null;
  playerPosition: string | null;
  cardType: string | null;
  isGoal: boolean;
  text: string;
  creationDate: string;
}

export interface LiveEventsModel {
  teamId: string;
  lang: LanguageEnum;
  matchId: string;
  isActive: boolean;
  isFinished: boolean;
  status: MatchStatus;
  statusLabel: string;
  minute: number;
  minuteLabel: string;
  turn: number;
  zone: string | null;
  zoneLabel: string;
  score: string;
  team: LiveEventsTeamModel;
  opponent: LiveEventsTeamModel;
  summary: LiveEventsSummaryModel;
  events: LiveEventsFeedItemModel[];
  eventCount: number;
}
