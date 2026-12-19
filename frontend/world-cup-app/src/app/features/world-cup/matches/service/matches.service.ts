import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ResponseObject<T> {
  serverTime: string;
  success: boolean;
  responseMessage: {
    messageCode: string;
    message: string;
  };
  data: T;
}

export interface MatchesData {
  totalMatches: number;
  playedMatches: number;
  pendingMatches: number;
  matches: MatchItem[];
}

export interface MatchItem {
  stage: string;
  groupName: string;
  matchCode: string;

  homeTeamId: string;
  homeTeamName: string;
  awayTeamId: string;
  awayTeamName: string;

  homeGoals: number;
  awayGoals: number;

  homePenaltyGoals: number | null;
  awayPenaltyGoals: number | null;

  winnerTeamId: string | null;
  winnerTeamName: string | null;

  resolution: string;
  isPending: boolean;

  playerOfMatch: PlayerOfMatch;

  scoreText: string;
  penaltyScoreText: string | null;

  timeline: MatchTimeline;
}

export interface PlayerOfMatch {
  playerName: string;
  teamId: string;
  teamName: string;
}

export interface MatchTimeline { // Organiza los eventos del partido en una línea de tiempo dividida por períodos (primer tiempo, segundo tiempo, tiempo extra y penales), donde cada período contiene una lista de eventos que ocurrieron durante ese período.
  FIRST_HALF: MatchTimelineEvent[];
  SECOND_HALF: MatchTimelineEvent[];
  EXTRA_TIME: MatchTimelineEvent[];
  PENALTIES: MatchTimelineEvent[];
}

export interface MatchTimelineEvent { 
  type: 'GOAL' | 'CARD' | 'INJURY' | 'SUBSTITUTION' | 'PENALTY';
  teamId: string | null;
  teamName: string | null;
  text: string;
  minute: number | null;
}

@Injectable({ providedIn: 'root' })
export class MatchesService {
  private readonly apiUrl =
    'http://localhost:4101/worldCupCore/world-cup/matches';

  constructor(private readonly http: HttpClient) {}

  public getMatches(): Observable<ResponseObject<MatchesData>> {
    return this.http.get<ResponseObject<MatchesData>>(this.apiUrl);
  }
}