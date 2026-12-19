import { HttpStatus, Injectable } from '@nestjs/common';
import { ApiErrorMappingRule, ApiErrorStatusMap, ErrorUtils } from '../../basic/error/error.utils';
import { normalizeLanguage, normalizeNonNegativeNumber } from '../../basic/helpers/normalize.helper';
import { LanguageEnum } from '../../basic/model/language.enum';
import { WorldCupCoreErrorCode } from '../../basic/model/world-cup-core-error-code.enum';
import { WorldCupFeatureApiService } from '../../basic/world-cup-feature-api.service';
import {
  LiveEventsApiEvent,
  LiveEventsApiResponse,
  LiveEventsApiSummary,
  LiveEventsApiTeam,
  LiveEventStyle,
  LiveEventsFeedItemModel,
  LiveEventsModel,
  LiveEventsSummaryModel,
  LiveEventsTeamModel,
  MatchStatus,
} from './model/live-events-service.interface';

const LIVE_EVENTS_ERROR_MAP: ApiErrorStatusMap = {
  [HttpStatus.NOT_FOUND]: {
    messageCode: WorldCupCoreErrorCode.WC_LIVE_EVENTS_UNAVAILABLE,
    message: "Current match live events not found",
  },
  [HttpStatus.CONFLICT]: {
    messageCode: WorldCupCoreErrorCode.WC_LIVE_EVENTS_UNAVAILABLE,
    message: "Live events are unavailable. Final match is not in progress",
  },
};

const LIVE_EVENTS_ERROR_FALLBACK: ApiErrorMappingRule = {
  messageCode: WorldCupCoreErrorCode.WC_LIVE_EVENTS_UNAVAILABLE,
  message: "Could not load live events",
  statusCode: HttpStatus.BAD_GATEWAY,
};

const MATCH_STATUS_LABELS: Record<LanguageEnum, Record<MatchStatus, string>> = {
  [LanguageEnum.EN]: {
    FINISHED: 'Finished',
    LIVE: 'Live',
    PENDING: 'Pending',
  },
  [LanguageEnum.ES]: {
    FINISHED: 'Finalizada',
    LIVE: 'En vivo',
    PENDING: 'Pendiente',
  },
};

@Injectable()
export class LiveEventsService {
  constructor(private readonly worldCupFeatureApiService: WorldCupFeatureApiService) {}

  public async getLiveEvents(lang?: string): Promise<LiveEventsModel> {
    const resolvedLang = this.resolveLang(lang);

    try {
      const liveEventsResponse = await this.worldCupFeatureApiService.getCurrentMatchStats(resolvedLang);
      return this.buildLiveEventsModel(liveEventsResponse, resolvedLang);
    } catch (error) {
      ErrorUtils.mapWorldCupApiError(
        error,
        LIVE_EVENTS_ERROR_MAP,
        LIVE_EVENTS_ERROR_FALLBACK,
      );
    }
  }

  private buildLiveEventsModel(
    liveEventsResponse: LiveEventsApiResponse,
    lang: LanguageEnum,
  ): LiveEventsModel {
    const minute = normalizeNonNegativeNumber(liveEventsResponse?.minute);
    const events = this.mapEvents(liveEventsResponse?.events);
    const zone = this.resolveCurrentZone(events);

    return {
      teamId: this.worldCupFeatureApiService.getCurrentTeamId(),
      lang,
      matchId: (liveEventsResponse?.matchId ?? '').trim(),
      isActive: Boolean(liveEventsResponse?.isActive),
      isFinished: Boolean(liveEventsResponse?.isFinished),
      status: this.resolveMatchStatus(liveEventsResponse),
      statusLabel: this.resolveMatchStatusLabel(liveEventsResponse, lang),
      minute,
      minuteLabel: `${minute}'`,
      turn: normalizeNonNegativeNumber(liveEventsResponse?.turn),
      zone,
      zoneLabel: this.buildLabel(zone),
      score: (liveEventsResponse?.score ?? '').trim(),
      team: this.mapTeam(liveEventsResponse?.team, lang),
      opponent: this.mapTeam(liveEventsResponse?.opponent, lang),
      summary: this.mapSummary(liveEventsResponse?.summary),
      events,
      eventCount: events.length,
    };
  }

  private mapTeam(
    team: LiveEventsApiTeam,
    lang: LanguageEnum,
  ): LiveEventsTeamModel {
    const strategy = team?.strategy?.trim() || 'N/A';
    const fallbackName = lang === LanguageEnum.EN ? 'Team' : 'Equipo';

    return {
      id: team?.id?.trim() || '',
      name: team?.name?.trim() || fallbackName,
      strategy,
      strategyLabel: this.buildLabel(strategy),
      formation: team?.formation?.trim() || 'N/A',
      coachName: team?.coachName?.trim() || 'N/A',
      coachProfile: team?.coachProfile?.trim() || 'N/A',
    };
  }

  private mapSummary(summary: LiveEventsApiSummary): LiveEventsSummaryModel {
    const teamGoals = normalizeNonNegativeNumber(summary?.teamGoals);
    const opponentGoals = normalizeNonNegativeNumber(summary?.opponentGoals);
    const teamYellowCards = normalizeNonNegativeNumber(summary?.teamYellowCards);
    const teamRedCards = normalizeNonNegativeNumber(summary?.teamRedCards);
    const opponentYellowCards = normalizeNonNegativeNumber(summary?.opponentYellowCards);
    const opponentRedCards = normalizeNonNegativeNumber(summary?.opponentRedCards);

    return {
      teamGoals,
      opponentGoals,
      teamYellowCards,
      teamRedCards,
      opponentYellowCards,
      opponentRedCards,
      totalGoals: teamGoals + opponentGoals,
      totalCards: teamYellowCards + teamRedCards + opponentYellowCards + opponentRedCards,
    };
  }

  private mapEvents(events?: LiveEventsApiEvent[]): LiveEventsFeedItemModel[] {
    return (Array.isArray(events) ? events : []).map(
      (event) => {
        const minute = normalizeNonNegativeNumber(event?.minute);

        return {
          statId: normalizeNonNegativeNumber(event?.statId),
          minute,
          minuteLabel: `${minute}'`,
          turn: normalizeNonNegativeNumber(event?.turn),
          type: event?.eventType?.trim() || 'UNKNOWN_EVENT',
          style: this.resolveEventStyle(event),
          zone: event?.zone?.trim() || null,
          action: event?.action?.trim() || null,
          teamId: event?.teamId?.trim() || null,
          teamName: event?.teamName?.trim() || null,
          playerName: event?.playerName?.trim() || null,
          playerPosition: event?.playerPosition?.trim() || null,
          cardType: event?.cardType?.trim() || null,
          isGoal: Boolean(event?.isGoal),
          text: event?.message?.trim() || '',
          creationDate: event?.creationDate?.trim() || '',
        };
      },
    );
  }

  private resolveEventStyle(event: LiveEventsApiEvent): LiveEventStyle {
    const cardType = event?.cardType?.trim().toUpperCase() || '';
    const eventType = event?.eventType?.trim().toUpperCase() || '';

    if (event?.isGoal) {
      return 'goal';
    }

    if (cardType === 'RED') {
      return 'red';
    }

    if (cardType === 'YELLOW') {
      return 'yellow';
    }

    if (eventType.includes('SUBSTITUTION')) {
      return 'sub';
    }

    return 'info';
  }

  private resolveCurrentZone(events: LiveEventsFeedItemModel[]): string | null {
    for (let index = events.length - 1; index >= 0; index -= 1) {
      const zone = events[index]?.zone;
      if (zone) {
        return zone;
      }
    }

    return null;
  }

  private resolveLang(lang?: string): LanguageEnum {
    return normalizeLanguage(lang, this.worldCupFeatureApiService.getCurrentLang());
  }

  private resolveMatchStatus(liveEventsResponse: LiveEventsApiResponse): MatchStatus {
    if (liveEventsResponse?.isFinished) {
      return 'FINISHED';
    }

    if (liveEventsResponse?.isActive) {
      return 'LIVE';
    }

    return 'PENDING';
  }

  private resolveMatchStatusLabel(
    liveEventsResponse: LiveEventsApiResponse,
    lang: LanguageEnum,
  ): string {
    const status = this.resolveMatchStatus(liveEventsResponse);

    return MATCH_STATUS_LABELS[lang]?.[status] ?? MATCH_STATUS_LABELS[LanguageEnum.ES][status];
  }

  private buildLabel(value?: string | null): string {
    if (!value?.trim()) {
      return 'N/A';
    }

    return value.trim().replace(/_/g, ' ');
  }
}
