// Importación de decoradores y módulos de Nest, además de otros servicios
import { Injectable } from '@nestjs/common';
import { AdminService } from '../admin/admin.service';
import { AbstractBaseService } from './abstract-base.service';
import { LanguageEnum } from './model/language.enum';
import { WorldCupApiService } from './world-cup-api.service';

// Import del compañero para los eventos en vivo
import type { LiveEventsApiResponse } from '../match/services/model/live-events-service.interface';

// Importación de tipos para los modelos de respuesta de equipos y diccionario
import type { GameDictionaryApiResponse, SquadPlayerApiItem } from '../teams/services/model/squad-service.interface';
import type { TeamHistoryApiResponse } from '../teams/services/model/team-history-service.interface';

// Importación de tipos para los modelos de respuesta del mundial
import type {
  CurrentWorldCupApiResponse,
  WorldCupGroupApiResponse,
  TeamCatalogApiItem,
  TeamStatsApiResponse,
} from '../world-cup/services/model/simulation-service.interface';
import {
  CoachApiItem,
  CoachProfileApiItem,
  TeamStrategyApiResponse,
  TeamFormationApiResponse,
  MatchStrategyApiItem,
  MatchFormationApiItem,
  ResetTeamTacticsApiResponse,
} from '../teams/services/model/coaching-service.interface';

import type { JourneyApiResponse } from 'src/world-cup/services/model/journey-api.interface'; 

@Injectable()
export class WorldCupFeatureApiService extends AbstractBaseService {

  constructor(
    worldCupApiService: WorldCupApiService,
    adminService: AdminService,
  ) {
    super(adminService, worldCupApiService);
  }

  public getCurrentTeamId(): string {
    return super.getCurrentTeamId();
  }

  public getCurrentLang(): LanguageEnum {
    return super.getCurrentLang();
  }

  public async getTeamPlayers(teamId: string, lang?: string): Promise<SquadPlayerApiItem[]> {
    return this.getEndpointData<SquadPlayerApiItem[]>(`/teams/${teamId}/players`, {
      lang: this.resolveLang(lang),
    });
  }

  public async getGameDictionary(lang?: string): Promise<GameDictionaryApiResponse> {
    return this.getEndpointData<GameDictionaryApiResponse>('/reference/game-dictionary', {
      lang: this.resolveLang(lang),
    });
  }

  public async getTeamHistory(teamId: string, lang?: string): Promise<TeamHistoryApiResponse> {
    return this.getEndpointData<TeamHistoryApiResponse>(`/teams/${teamId}/history`, {
      lang: this.resolveLang(lang),
    });
  }

  public async listTeams(teamId?: string, name?: string): Promise<TeamCatalogApiItem[]> {
    return this.getEndpointData<TeamCatalogApiItem[]>('/teams', {
      teamId: teamId?.trim().toLowerCase(),
      name: name?.trim(),
    });
  }

  public async getTeamStats(teamId: string, lang?: string): Promise<TeamStatsApiResponse> {
    return this.getEndpointData<TeamStatsApiResponse>(`/teams/${teamId}/stats`, {
      lang: this.resolveLang(lang),
    });
  }

  public async getCurrentWorldCup(lang?: string): Promise<CurrentWorldCupApiResponse> {
    return this.getEndpointData<CurrentWorldCupApiResponse>('/world-cup/current', {
      lang: this.resolveLang(lang),
    });
  }

  public async getCurrentGroups(lang?: string): Promise<WorldCupGroupApiResponse[]> {
    return this.getEndpointData<WorldCupGroupApiResponse[]>('/world-cup/current/groups', {
      lang: this.resolveLang(lang),
    });
  }

  public async simulateWorldCup(teamId: string, lang?: string): Promise<CurrentWorldCupApiResponse> {
    return this.postEndpointData<CurrentWorldCupApiResponse>('/world-cup/simulate', {
      teamId,
      lang: this.resolveLang(lang),
    });
  }

  public async getTeamCoaches(teamId: string): Promise<CoachApiItem[]> {
    return this.getEndpointData<CoachApiItem[]>('/teams/coaches', {
      teamId: teamId?.trim(),
    });
  }

  /** GET /reference/coach-profiles */
  public async getCoachProfiles(lang?: string): Promise<{ lang: string; coachProfiles: CoachProfileApiItem[] }> {
    return this.getEndpointData('/reference/coach-profiles', {
      lang: this.resolveLang(lang) ?? 'es',
    });
  }

  /** GET /teams/:teamId/strategy */
  public async getTeamStrategy(teamId: string, lang?: string): Promise<TeamStrategyApiResponse> {
    return this.getEndpointData<TeamStrategyApiResponse>(`/teams/${teamId}/strategy`, {
      lang: this.resolveLang(lang),
    });
  }

  /** GET /teams/:teamId/formation */
  public async getTeamFormation(teamId: string, lang?: string): Promise<TeamFormationApiResponse> {
    return this.getEndpointData<TeamFormationApiResponse>(`/teams/${teamId}/formation`, {
      lang: this.resolveLang(lang),
    });
  }

  /** GET /match/strategies */
  public async getMatchStrategies(lang?: string): Promise<MatchStrategyApiItem[]> {
    return this.getEndpointData<MatchStrategyApiItem[]>('/match/strategies', {
      lang: this.resolveLang(lang),
    });
  }

  public async getTeamJourney(teamId?: string, lang?: string): Promise<JourneyApiResponse> {
    return this.getEndpointData<JourneyApiResponse>('/world-cup/current/teams/' + teamId + '/journey', {
      lang: this.resolveLang(lang),
    });
  }

  /** GET /match/formations */
  public async getMatchFormations(lang?: string): Promise<MatchFormationApiItem[]> {
    return this.getEndpointData<MatchFormationApiItem[]>('/match/formations', {
      lang: this.resolveLang(lang),
    });
  }

  /** POST /teams/:teamId/strategy */
  public async updateTeamStrategy(teamId: string, strategy: string): Promise<TeamStrategyApiResponse> {
    return this.postEndpointData<TeamStrategyApiResponse>('/match/select-strategy', { teamId, strategy });
  }

  /** POST /teams/:teamId/formation */
  public async updateTeamFormation(teamId: string, formation: string): Promise<TeamFormationApiResponse> {
    return this.postEndpointData<TeamFormationApiResponse>('/match/select-formation', { teamId, formation });
  }

  /** POST /match/reset-team-tactics */
  public async resetTeamTactics(teamId: string): Promise<ResetTeamTacticsApiResponse> {
    return this.postEndpointData<ResetTeamTacticsApiResponse>('/match/reset-team-tactics', { teamId });
  }

  public async getCurrentMatches<T = unknown>(stage?: string): Promise<T[]> {
    return this.getEndpointData<T[]>('/world-cup/current/matches', stage ? { stage } : undefined);
  }

  // Método para obtener estadísticas del partido activo
  // Llama a GET /match/current/stats
  public async getCurrentMatchStats(lang?: string): Promise<LiveEventsApiResponse> {
    return this.getEndpointData<LiveEventsApiResponse>('/match/current/stats', {
      lang: this.resolveLang(lang),
    });
  }

  // Obtiene la lista de IDs de todos los mundiales simulados anteriormente
  // Llama a GET /world-cup/history, retorna un array de strings con los worldCupId
  public async getWorldCupHistory(): Promise<string[]> {
    return this.getEndpointData<string[]>('/world-cup/history');
  }

  // Obtiene la info de un mundial especifico por su ID
  // Llama a GET /world-cup/:worldCupId
  public async getWorldCupById(worldCupId: string, lang?: string): Promise<CurrentWorldCupApiResponse> {
    return this.getEndpointData<CurrentWorldCupApiResponse>(`/world-cup/${worldCupId}`, {
      lang: this.resolveLang(lang),
    });
  }

  // Obtiene las estadisticas agregadas de un mundial especifico
  // Llama a GET /world-cup/:worldCupId/stats
  // Retorna goles, partidos, goleadores, asistentes, podio, tarjetas, etc.
  public async getWorldCupStats(worldCupId: string, lang?: string): Promise<unknown> {
    return this.getEndpointData<unknown>(`/world-cup/${worldCupId}/stats`, {
      lang: this.resolveLang(lang),
    });
  }

  // Obtiene los premios individuales de un mundial especifico
  // Llama a GET /world-cup/:worldCupId/awards
  // Retorna premios como Balon de Oro, Bota de Oro, Guante de Oro, etc.
  public async getWorldCupAwards(worldCupId: string, lang?: string): Promise<unknown> {
    return this.getEndpointData<unknown>(`/world-cup/${worldCupId}/awards`, {
      lang: this.resolveLang(lang),
    });
  }
}