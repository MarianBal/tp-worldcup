import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BaseApiService } from 'src/app/core/services/base-api.service';
import { JourneyViewModel } from '../model/journey-view-model.interface';
import { 
    combineLatest, 
    Observable, 
    switchMap,
    tap, 
    map,
    of,
    catchError,
    finalize,
} from 'rxjs';
import { JourneyApiResponse } from '../model/journey-api.interface';

@Injectable({ providedIn: "root" })
export class JourneyService extends BaseApiService {
  private readonly pageState: JourneyViewModel = {
    lang: "es",
    loading: false,
    errorMessage: "",
    showNoSimulationState: false,
    selectedTeamLabel: "",
    journey: null,
  };
  private hasInitialized: boolean = false;

  getViewModel(): JourneyViewModel {
    return this.pageState;
  }
  initialize(): void {
    if (this.hasInitialized) {
      this.loadJourney().subscribe();
      return;
    }

    this.hasInitialized = true;
    this.pageState.lang = this.getCurrentLang();

    combineLatest([
      this.appContextService.currentTeamId$,
      this.appContextService.lang$,
      this.appContextService.finalMatchRefresh$,
    ])
      .pipe(
        tap(([, lang]) => (this.pageState.lang = lang === "en" ? "en" : "es")),
        switchMap(() => this.loadJourney()),
      )
      .subscribe();
  }
  private loadJourney(): Observable<void> {
    const lang = this.getCurrentLang();
    this.pageState.lang = lang;
    this.pageState.loading = true;
    this.pageState.errorMessage = "";

    return this.get<JourneyApiResponse>("/world-cup/team-journey", {
      lang,
    }).pipe(
      map((response) => response.data),
      tap((data) => {
        this.pageState.journey = data;
        this.pageState.selectedTeamLabel = data?.teamName ?? "";
      }),
      tap(() => (this.pageState.showNoSimulationState = false)),
      map(() => undefined),
      catchError((error: HttpErrorResponse) => {
        if (this.isJourneyUnavailableError(error)) {
          this.pageState.journey = null;
          this.pageState.showNoSimulationState = true;
          this.pageState.errorMessage = "";
          return of(undefined);
        }

        this.pageState.journey = null;
        this.pageState.showNoSimulationState = false;
        this.pageState.errorMessage = "No se pudo cargar el camino del equipo.";
        return of(undefined);
      }),
      finalize(() => (this.pageState.loading = false)),
    );
  }
  private isJourneyUnavailableError(error: HttpErrorResponse): boolean {
    const messageCode = (
      error?.error as { responseMessage?: { messageCode?: string } } | undefined
    )?.responseMessage?.messageCode;

    return messageCode === "WC_JOURNEY_UNAVAILABLE";
  }
} 
