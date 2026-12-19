import { HttpStatus, Injectable } from '@nestjs/common';
import { WorldCupFeatureApiService } from '../../basic/world-cup-feature-api.service';
import { ErrorUtils } from '../../basic/error/error.utils';
import { WorldCupCoreErrorCode } from '../../basic/model/world-cup-core-error-code.enum';


type TimelinePeriod = 'FIRST_HALF' | 'SECOND_HALF' | 'EXTRA_TIME' | 'PENALTIES'; // Define los posibles períodos de tiempo en un partido de fútbol, que se utilizan para organizar los eventos del partido en una línea de tiempo.

type MatchEventType = 'GOAL' | 'CARD' | 'INJURY' | 'SUBSTITUTION' | 'PENALTY'; // Define los tipos de eventos que pueden ocurrir durante un partido de fútbol, como goles, tarjetas, lesiones, sustituciones y penales. 

type CardType = 'YELLOW' | 'RED'; // Define el motodo de las penalizaciones. 

interface PlayerOfMatch {  // Información sobre el jugador destacado del partido, incluyendo su nombre, el ID de su equipo y el nombre de su equipo.
  playerName: string;
  teamId: string;
  teamName: string;
}

interface GoalDetail { // Detalles de un gol anotado en el partido, que incluyen el nombre del jugador que anotó y el minuto en que se anotó el gol.
  playerName: string;
  minute: number;
}

interface CardDetail { // Detalles de una tarjeta recibida en el partido, que incluyen el nombre del jugador que recibió la tarjeta, el minuto en que se recibió y el tipo de tarjeta (amarilla o roja).
  playerName: string;
  minute: number;
  cardType: CardType;
}

interface InjuryDetail { // Detalles de una lesión ocurrida en el partido, que incluyen el nombre del jugador lesionado y el minuto en que ocurrió la lesión.
  playerName: string;
  minute: number;
}

interface SubstitutionDetail { // Detalles de una sustitución realizada en el partido, que incluyen el nombre del jugador que entró, el nombre del jugador que salió y el minuto en que se realizó la sustitución.
  playerInName: string;
  playerOutName: string;
  minute: number;
}

interface MatchApiItem { // Muestra la estructura de datos de un partido tal como se recibe de la API, incluyendo información sobre los equipos, el resultado, los eventos del partido etc.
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

  homeTeamTotalYellowCards: number;
  homeTeamTotalRedCards: number;
  awayTeamTotalYellowCards: number;
  awayTeamTotalRedCards: number;

  homeTeamGoalsDetails: GoalDetail[];
  awayTeamGoalsDetails: GoalDetail[];

  homeTeamCardsDetails: CardDetail[];
  awayTeamCardsDetails: CardDetail[];

  homeTeamInjuriesDetails: InjuryDetail[];
  awayTeamInjuriesDetails: InjuryDetail[];

  homeTeamSubstitutionsDetails: SubstitutionDetail[];
  awayTeamSubstitutionsDetails: SubstitutionDetail[];
}

interface MatchTimelineEvent { // Crea una linea de tiempo con los eventos del partido, cada evento tiene un minuto (que puede ser null para eventos sin minuto específico como penales), un tipo (gol, tarjeta, lesión, sustitución o penal), el ID y nombre del equipo involucrado (si aplica) y un texto descriptivo del evento.
  minute: number | null;
  type: MatchEventType;
  teamId: string | null;
  teamName: string | null;
  text: string;
}

interface MatchDetail extends MatchApiItem { // Extiende la estructura de MatchApiItem para incluir campos adicionales que se utilizan para mostrar los detalles del partido en la interfaz de usuario, como el texto del marcador (Ej: P1 1 - 0 P2), el marcador de penales y una línea de tiempo organizada por períodos del partido.
  scoreText: string;
  penaltyScoreText: string | null;
  timeline: Record<TimelinePeriod, MatchTimelineEvent[]>;
}

interface MatchesResponse { // Define la estructura de la respuesta que se devuelve al solicitar los partidos, que incluye el número total de partidos, el número de partidos jugados, el número de partidos pendientes y una lista de detalles de cada partido.
  totalMatches: number;
  playedMatches: number;
  pendingMatches: number;
  matches: MatchDetail[];
}

@Injectable()
export class MatchesService {
  constructor(
    private readonly worldCupFeatureApiService: WorldCupFeatureApiService,
  ) {}

 public async getMatches(stage?: string): Promise<MatchesResponse> {
  try {
    const matches = await this.worldCupFeatureApiService.getCurrentMatches<MatchApiItem>(stage); // Obtiene todos los partidos del mundial actual, opcionalmente filtrados por etapa (stage). Luego se filtrarán para obtener solo los partidos del equipo actual.

    const teamId = this.worldCupFeatureApiService.getCurrentTeamId(); // Obtiene el ID del equipo actual para filtrar los partidos que involucran a ese equipo.

    const teamMatches = matches.filter(
      (match) => match.homeTeamId === teamId || match.awayTeamId === teamId,
    );

    return {
      totalMatches: teamMatches.length,
      playedMatches: teamMatches.filter((match) => !match.isPending).length,
      pendingMatches: teamMatches.filter((match) => match.isPending).length,
      matches: teamMatches.map((match) => this.toMatchDetail(match)),
    };
  } catch (error) {
     ErrorUtils.mapWorldCupApiError(
    error,
    {
      [HttpStatus.NOT_FOUND]: {
        messageCode: WorldCupCoreErrorCode.WC_SIMULATION_UNAVAILABLE,
        message: 'ERROR!. Primero simulá un mundial para ver los partidos.',
      },
      [HttpStatus.CONFLICT]: {
        messageCode: WorldCupCoreErrorCode.WC_SIMULATION_UNAVAILABLE,
        message: 'ERROR!. Primero simulá un mundial para ver los partidos.',
      },
    },
    {
      messageCode: WorldCupCoreErrorCode.WC_SIMULATION_UNAVAILABLE,
      message: 'No se pudieron obtener los partidos del mundial.',
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
    },
  );
  }
};


  private toMatchDetail(match: MatchApiItem): MatchDetail {
    return {
      ...match,
      scoreText: this.getScoreText(match),
      penaltyScoreText: this.getPenaltyScoreText(match),
      timeline: this.buildTimeline(match),
    };
  }

  private getScoreText(match: MatchApiItem): string {
    if (match.isPending) {
      return 'Pendiente';
    }

    return `${match.homeGoals ?? 0} - ${match.awayGoals ?? 0}`;
  }

  private getPenaltyScoreText(match: MatchApiItem): string | null {
    if (match.homePenaltyGoals === null || match.awayPenaltyGoals === null) {
      return null;
    }

    return `${match.homePenaltyGoals} - ${match.awayPenaltyGoals}`;
  }

  private buildTimeline(match: MatchApiItem): Record<TimelinePeriod, MatchTimelineEvent[]> {
    const events: MatchTimelineEvent[] = [
      ...this.mapGoalEvents(
        match.homeTeamGoalsDetails,
        match.homeTeamId,
        match.homeTeamName,
      ),
      ...this.mapGoalEvents(
        match.awayTeamGoalsDetails,
        match.awayTeamId,
        match.awayTeamName,
      ),
      ...this.mapCardEvents(
        match.homeTeamCardsDetails,
        match.homeTeamId,
        match.homeTeamName,
      ),
      ...this.mapCardEvents(
        match.awayTeamCardsDetails,
        match.awayTeamId,
        match.awayTeamName,
      ),
      ...this.mapInjuryEvents(
        match.homeTeamInjuriesDetails,
        match.homeTeamId,
        match.homeTeamName,
      ),
      ...this.mapInjuryEvents(
        match.awayTeamInjuriesDetails,
        match.awayTeamId,
        match.awayTeamName,
      ),
      ...this.mapSubstitutionEvents(
        match.homeTeamSubstitutionsDetails,
        match.homeTeamId,
        match.homeTeamName,
      ),
      ...this.mapSubstitutionEvents(
        match.awayTeamSubstitutionsDetails,
        match.awayTeamId,
        match.awayTeamName,
      ),
      ...this.mapPenaltyEvents(match),
    ].sort((a, b) => (a.minute ?? 999) - (b.minute ?? 999));

    return {
      FIRST_HALF: events.filter(
        (event) => event.minute !== null && event.minute <= 45,
      ),
      SECOND_HALF: events.filter(
        (event) => event.minute !== null && event.minute > 45 && event.minute <= 90,
      ),
      EXTRA_TIME: events.filter(
        (event) => event.minute !== null && event.minute > 90,
      ),
      PENALTIES: events.filter(
        (event) => event.type === 'PENALTY',
      ),
    };
  }

  private mapGoalEvents(
    details: GoalDetail[] = [],
    teamId: string,
    teamName: string,
  ): MatchTimelineEvent[] {
    return details.map((detail) => ({
      minute: detail.minute,
      type: 'GOAL',
      teamId,
      teamName,
      text: `⚽ ${detail.playerName} convirtió para ${teamName}`,
    }));
  }

  private mapCardEvents(
    details: CardDetail[] = [],
    teamId: string,
    teamName: string,
  ): MatchTimelineEvent[] {
    return details.map((detail) => ({
      minute: detail.minute,
      type: 'CARD',
      teamId,
      teamName,
      text: `${detail.cardType === 'RED' ? '🟥' : '🟨'} ${detail.playerName} recibió tarjeta para ${teamName}`,
    }));
  }

  private mapInjuryEvents(
    details: InjuryDetail[] = [],
    teamId: string,
    teamName: string,
  ): MatchTimelineEvent[] {
    return details.map((detail) => ({
      minute: detail.minute,
      type: 'INJURY',
      teamId,
      teamName,
      text: `🚑 ${detail.playerName} sufrió una lesión en ${teamName}`,
    }));
  }

  private mapSubstitutionEvents(
    details: SubstitutionDetail[] = [],
    teamId: string,
    teamName: string,
  ): MatchTimelineEvent[] {
    return details.map((detail) => ({
      minute: detail.minute,
      type: 'SUBSTITUTION',
      teamId,
      teamName,
      text: `🔁 Entra ${detail.playerInName}, sale ${detail.playerOutName} (${teamName})`,
    }));
  }

  private mapPenaltyEvents(match: MatchApiItem): MatchTimelineEvent[] {
    if (match.homePenaltyGoals === null || match.awayPenaltyGoals === null) {
      return [];
    }

    return [
      {
        minute: null,
        type: 'PENALTY',
        teamId: match.winnerTeamId,
        teamName: match.winnerTeamName,
        text: `🎯 Definición por penales: ${match.homeTeamName} ${match.homePenaltyGoals} - ${match.awayPenaltyGoals} ${match.awayTeamName}`,
      },
    ];
  }

}