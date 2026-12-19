// Manejo de errores HTTP de Angular
import { HttpErrorResponse } from '@angular/common/http';

// Decorador para marcar la clase como servicio inyectable
import { Injectable } from '@angular/core';

// Operadores de RxJS para manejar el flujo de datos asíncrono
import { catchError, combineLatest, finalize, map, of, switchMap, tap } from 'rxjs';

// Clase base del proyecto que provee los métodos get() y post() para llamadas HTTP
// y acceso al appContextService (teamId, lang, etc.)
import { BaseApiService } from '../../../../core/services/base-api.service';

// Interfaces que modelan la respuesta del WorldCupCore
import { WorldCupHistoryApiResponse, WorldCupHistoryItemApi } from '../model/world-cup-history-api.interface';

// Interfaces que modelan el estado de la pantalla
import {
  WorldCupHistoryItemViewModel,
  WorldCupHistoryViewModel,
} from '../model/world-cup-history-view-model.interface';

// providedIn: 'root' hace que Angular cree una única instancia para toda la app
@Injectable({ providedIn: 'root' })
export class WorldCupHistoryService extends BaseApiService {

  // Estado mutable de la pantalla, el componente lo lee via getViewModel()
  // Se inicializa con valores vacíos para evitar errores antes de cargar datos
  private readonly pageState: WorldCupHistoryViewModel = {
    loading: false,
    errorMessage: '',
    showNoHistoryState: false,
    items: [],
  };

  // Flag para no registrar múltiples subscripciones si el componente
  // se destruye y se vuelve a crear
  private hasInitialized = false;

  // El componente llama a este método para acceder al estado de la pantalla
  getViewModel(): WorldCupHistoryViewModel {
    return this.pageState;
  }

  // Se llama desde ngOnInit() del componente para arrancar la carga de datos
  initialize(): void {
    // Si ya se inicializó antes, solo recargamos los datos sin re-suscribir
    if (this.hasInitialized) {
      this.loadHistory().subscribe();
      return;
    }

    this.hasInitialized = true;

    // combineLatest escucha cambios en el teamId y el idioma
    // si cualquiera cambia, vuelve a cargar el historial automáticamente
    combineLatest([
      this.appContextService.currentTeamId$,
      this.appContextService.lang$,
    ])
      // switchMap cancela la llamada anterior si llega un nuevo cambio
      // antes de que termine, evitando respuestas desordenadas
      .pipe(switchMap(() => this.loadHistory()))
      .subscribe();
  }

  // Hace la llamada HTTP al WorldCupCore y actualiza el estado de la pantalla
  private loadHistory() {
    const lang = this.getCurrentLang();
    // Activamos el spinner de carga y limpiamos errores anteriores
    this.pageState.loading = true;
    this.pageState.errorMessage = '';
    this.pageState.showNoHistoryState = false;

    // GET /worldCupCore/world-cup/history con el idioma como parámetro
    return this.get<WorldCupHistoryApiResponse>('/world-cup/history', { lang }).pipe(
      // Extraemos el campo data de la respuesta estándar del WorldCupCore
      map((response) => response.data),
      // Convertimos cada item de la API al modelo de vista
      map((data) => (data?.items ?? []).map((item) => this.toViewModel(item))),
      // Actualizamos el estado con los datos recibidos
      tap((items) => {
        this.pageState.items = items;
        // Si no hay items, mostramos el placeholder de "sin historial"
        this.pageState.showNoHistoryState = items.length === 0;
      }),
      map(() => undefined),
      catchError((error: HttpErrorResponse) => {
        const messageCode = (error?.error as any)?.responseMessage?.messageCode;
        // Si el error es que no hay simulación, mostramos el placeholder vacío
        // en vez de un mensaje de error (es un estado esperado, no un error real)
        if (messageCode === 'WC_SIMULATION_UNAVAILABLE') {
          this.pageState.items = [];
          this.pageState.showNoHistoryState = true;
          this.pageState.errorMessage = '';
        } else {
          // Para cualquier otro error mostramos el mensaje de error en pantalla
          this.pageState.errorMessage = 'No se pudo cargar el historial de mundiales.';
        }
        return of(undefined);
      }),
      // Siempre apagamos el spinner al terminar, sea éxito o error
      finalize(() => (this.pageState.loading = false)),
    );
  }

  // Convierte un item de la API al modelo de vista listo para renderizar
  // Garantiza que ningún campo sea null o undefined usando ??
  private toViewModel(item: WorldCupHistoryItemApi): WorldCupHistoryItemViewModel {
    return {
      worldCupId: item.worldCupId ?? '',
      edition: item.edition ?? 0,
      finalDate: item.finalDate ?? '',
      champion: item.champion ?? '',
      runnerUp: item.runnerUp ?? '',
      thirdPlace: item.thirdPlace ?? '',
      fourthPlace: item.fourthPlace ?? '',
      totalMatches: item.totalMatches ?? 0,
      totalGoals: item.totalGoals ?? 0,
      // Formateamos a 2 decimales para mostrar "2.83" en vez de 2.8333333
      averageGoalsPerMatch: (item.averageGoalsPerMatch ?? 0).toFixed(2),
      yellowCards: item.yellowCards ?? 0,
      redCards: item.redCards ?? 0,
      topScorer: {
        playerName: item.topScorer?.playerName ?? '',
        teamName: item.topScorer?.teamName ?? '',
        goals: item.topScorer?.goals ?? 0,
        assists: 0,
      },
      topAssist: {
        playerName: item.topAssist?.playerName ?? '',
        teamName: item.topAssist?.teamName ?? '',
        goals: 0,
        assists: item.topAssist?.assists ?? 0,
      },
      bestFairPlay: {
        teamName: item.bestFairPlay?.teamName ?? '',
        cards: item.bestFairPlay?.cards ?? 0,
      },
      worstFairPlay: {
        teamName: item.worstFairPlay?.teamName ?? '',
        cards: item.worstFairPlay?.cards ?? 0,
      },
    };
  }
}
