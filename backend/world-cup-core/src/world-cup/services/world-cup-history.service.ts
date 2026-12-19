// Importaciones para manejo de errores HTTP y decorador de servicio de NestJS
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';

// Servicio de administración que provee el teamId y lang del .env
import { AdminService } from '../../admin/admin.service';

// Clase base del proyecto que provee métodos comunes como resolveLang()
import { AbstractBaseService } from '../../basic/abstract-base.service';

// Utilidades para mapear errores de la WorldCupAPI a respuestas estandarizadas
import { ApiErrorStatusMap, ErrorUtils } from '../../basic/error/error.utils';

// Enum con los códigos de error propios de la aplicación
import { WorldCupCoreErrorCode } from '../../basic/model/world-cup-core-error-code.enum';

// Servicio que encapsula todas las llamadas HTTP a la WorldCupAPI
import { WorldCupFeatureApiService } from '../../basic/world-cup-feature-api.service';

// Interfaces que definen la forma de los datos que vienen de la API y los que devolvemos
import {
  WorldCupHistoryApiResponse,
  WorldCupStatsApiResponse,
  WorldCupHistoryItemViewModel,
  WorldCupHistoryScreenResponse,
} from './model/world-cup-history-service.interface';

// Mensaje reutilizable para cuando no hay mundiales completados
const HISTORY_UNAVAILABLE_MESSAGE =
  'No completed world cups found. Play and finish a final first.';

// Mapa de errores: si la WorldCupAPI devuelve 404 o 409
// lo convertimos en un 409 nuestro con un código claro para el frontend
const HISTORY_API_ERROR_STATUS_MAP: ApiErrorStatusMap = {
  [HttpStatus.NOT_FOUND]: {
    messageCode: WorldCupCoreErrorCode.WC_SIMULATION_UNAVAILABLE,
    message: HISTORY_UNAVAILABLE_MESSAGE,
    statusCode: HttpStatus.CONFLICT,
  },
  [HttpStatus.CONFLICT]: {
    messageCode: WorldCupCoreErrorCode.WC_SIMULATION_UNAVAILABLE,
    message: HISTORY_UNAVAILABLE_MESSAGE,
    statusCode: HttpStatus.CONFLICT,
  },
};

// Marca la clase como inyectable para el sistema de dependencias de NestJS
@Injectable()
export class WorldCupHistoryService extends AbstractBaseService {

  // Inyectamos el servicio de la API y el de administración
  constructor(
    private readonly worldCupFeatureApiService: WorldCupFeatureApiService,
    adminService: AdminService,
  ) {
    super(adminService);
  }

  // Método principal: obtiene y construye el historial de mundiales completados
  public async getHistory(lang?: string): Promise<WorldCupHistoryScreenResponse> {
    // Resuelve el idioma: usa el parámetro si viene, sino lee el APP_LANG del .env
    const resolvedLang = this.resolveLang(lang);
    try {
      // Paso 1: pedimos la lista de IDs de todos los mundiales simulados
      const ids: string[] = await this.worldCupFeatureApiService.getWorldCupHistory();

      // Si no hay mundiales, devolvemos lista vacía sin tirar error
      if (!Array.isArray(ids) || ids.length === 0) {
        return { items: [] };
      }

      const items: WorldCupHistoryItemViewModel[] = [];

      // Paso 2: por cada ID pedimos los metadatos y las estadísticas
      for (const worldCupId of ids) {
        const meta: WorldCupHistoryApiResponse =
          await this.worldCupFeatureApiService.getWorldCupById(worldCupId, resolvedLang);

        // Solo incluimos mundiales cuya final ya fue jugada (status ENDED)
        // los que están en READY_FOR_FINAL o similares los salteamos
        if ((meta?.status ?? '').toUpperCase() !== 'ENDED') {
          continue;
        }

        // Paso 3: pedimos las estadísticas del mundial (goles, tarjetas, podio, etc.)
        const stats: WorldCupStatsApiResponse =
          await this.worldCupFeatureApiService.getWorldCupStats(worldCupId, resolvedLang) as WorldCupStatsApiResponse;

        // Tomamos solo el primero de cada ranking (el líder)
        const topScorer = stats?.topScorers?.[0] ?? {};
        const topAssist = stats?.topAssists?.[0] ?? {};

        // Paso 4: construimos el objeto con todos los datos aplanados
        // usando ?? para garantizar que ningún campo quede null o undefined
        items.push({
          worldCupId,
          edition: meta.edition ?? 0,
          // La API no tiene un campo finalDate, usamos createdAt como aproximación
          finalDate: meta.createdAt ?? '',
          // Priorizamos el campeón de stats porque es más confiable que el de meta
          champion: stats?.champion?.teamName ?? meta.champion?.teamName ?? '',
          runnerUp: stats?.runnerUp?.teamName ?? meta.runnerUp?.teamName ?? '',
          thirdPlace: stats?.thirdPlace?.teamName ?? meta.thirdPlace?.teamName ?? '',
          fourthPlace: stats?.fourthPlace?.teamName ?? meta.fourthPlace?.teamName ?? '',
          totalMatches: stats?.totalMatches ?? 0,
          totalGoals: stats?.totalGoals ?? 0,
          // La API usa avgGoalsPerMatch, no averageGoalsPerMatch
          averageGoalsPerMatch: stats?.avgGoalsPerMatch ?? 0,
          // Las tarjetas vienen anidadas dentro del objeto cards
          yellowCards: stats?.cards?.totalYellowCards ?? 0,
          redCards: stats?.cards?.totalRedCards ?? 0,
          topScorer: {
            playerName: topScorer.playerName ?? '',
            teamName: topScorer.teamName ?? '',
            // La API usa value para goles/asistencias según el contexto
            goals: topScorer.value ?? 0,
          },
          topAssist: {
            playerName: topAssist.playerName ?? '',
            teamName: topAssist.teamName ?? '',
            assists: topAssist.value ?? 0,
          },
          // Fair play no está disponible en la API, se deja vacío por ahora
          bestFairPlay: { teamName: '', cards: 0 },
          worstFairPlay: { teamName: '', cards: 0 },
        });
      }

      return { items };
    } catch (error) {
      // Si el error ya fue procesado por nosotros, lo relanzamos tal cual
      if (error instanceof HttpException) {
        throw error;
      }
      // Si es un error crudo de la WorldCupAPI, lo convertimos a una respuesta clara
      ErrorUtils.mapWorldCupApiError(
        error,
        HISTORY_API_ERROR_STATUS_MAP,
        {
          messageCode: WorldCupCoreErrorCode.WC_SIMULATION_FETCH_FAILED,
          message: 'Unable to load world cup history from World Cup API.',
          statusCode: HttpStatus.BAD_GATEWAY,
        },
      );
    }
  }
}
