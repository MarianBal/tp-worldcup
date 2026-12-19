import { Injectable, inject } from '@angular/core';
import { Observable, catchError, finalize, map, of, tap, switchMap } from 'rxjs';
import { BaseApiService } from '../../../../core/services/base-api.service';
import { AdminService } from '../../../../shared/admin/service/admin.service';

import {
  CoachingOverviewData,
  CoachingTeamStrategy,
  CoachingTeamFormation,
} from '../model/coaching-api.interface';

import { CoachingViewModel } from '../model/coaching-view-model.interface';

@Injectable({ providedIn: 'root' })
export class CoachingService extends BaseApiService {
  private readonly adminService = inject(AdminService);

  private readonly pageState: CoachingViewModel = {
    lang: 'es',
    loading: false,
    savingStrategy: false,
    savingFormation: false,
    savingResetDefault: false,
    errorMessage: '',
    selectedTeamLabel: '',
    coach: null,
    strategy: null,
    formation: null,
    stats: null,
    strategies: [],
    formations: [],
    selectedStrategy: '',
    selectedFormation: '',
    selectedStrategyDescription: '',
    compatibleFormations: [],
    compatibleStrategies: [],
    baseRatings: [],
    effectiveRatings: [],
    ratingDeltas: [],
    strategyPenalty: 0,
    isSelectedFormationCompatible: true,
    tacticalStatusTone: 'original',
    tacticalStatusLabelKey: '',
  };

  private hasInitialized = false;

  getViewModel(): CoachingViewModel {
    return this.pageState;
  }

  initialize(): void {
    if (this.hasInitialized) {
      this.loadCoaching().subscribe();
      return;
    }

    this.hasInitialized = true;

    this.pageState.lang = this.getCurrentLang();
    this.pageState.selectedTeamLabel = this.adminService.getCurrentTeam()?.name ?? 'ARG';

    this.adminService.currentTeam$.subscribe((team) => {
      this.pageState.selectedTeamLabel = team?.name ?? 'ARG';
    });

    this.loadCoaching().subscribe();
  }

  private loadCoaching(): Observable<void> {
    this.pageState.loading = true;
  this.pageState.errorMessage = '';

  return this.get<CoachingOverviewData >('/my-team/coaching').pipe(
    map((res) => res.data as CoachingOverviewData ),
    tap((data) => this.applyPayload(data)),
    map(() => undefined),
    catchError(() => {
      this.pageState.errorMessage = 'No se pudo cargar Coaching.';
      return of(undefined);
    }),
    finalize(() => (this.pageState.loading = false)),
  );
  }

  private applyPayload(data: CoachingOverviewData): void {
    // COACH
    this.pageState.coach = {
      ...data.coach.coach,
      profileLabel: data.coach.profile.label,
      profileDescription: data.coach.profile.description
    };

    // TÁCTICAS
    this.pageState.strategy = data.tactics.strategy;
    this.pageState.formation = data.tactics.formation;

    this.pageState.selectedStrategy = data.tactics.strategy.strategy;
    this.pageState.selectedFormation = data.tactics.formation.formation;

    // STATS
    this.pageState.stats = data.stats;

    // CATÁLOGOS
    this.pageState.strategies = data.catalogs.strategies;
    this.pageState.formations = data.catalogs.formations;

    // COMPATIBILIDAD
    this.pageState.compatibleFormations = data.compatibility.compatibleFormations;
    this.pageState.compatibleStrategies = data.compatibility.compatibleStrategies;
    this.pageState.isSelectedFormationCompatible = data.compatibility.isCompatible;

    //RATINGS
    this.pageState.baseRatings = data.baseRatings;
    this.pageState.effectiveRatings = data.effectiveRatings;
    this.pageState.ratingDeltas = data.ratingDeltas;
    this.pageState.strategyPenalty = data.strategyPenalty;

    this.updateCompatibilityStatus();
  }

  updateStrategy(strategy: string): void {
    this.pageState.savingStrategy = true;

    this.post<CoachingTeamStrategy>('/my-team/coaching/strategy', { strategy })
      .pipe(
        map(res => res.data),
        tap(updated => {
          this.pageState.strategy = updated;
          this.pageState.selectedStrategy = updated.strategy;
        }),
        // Después de postear, SIEMPRE recargar TODO
        switchMap(() => this.get<CoachingOverviewData >('/my-team/coaching')),
        map(r => r.data),
        tap(data => this.applyPayload(data)),
        catchError(() => {
          this.pageState.errorMessage = 'No se pudo actualizar la estrategia.';
          return of(undefined);
        }),
        finalize(() => (this.pageState.savingStrategy = false)),
      )
      .subscribe();
  }

  updateFormation(formation: string): void {
    this.pageState.savingFormation = true;

    this.post<CoachingTeamFormation>('/my-team/coaching/formation', { formation })
      .pipe(
        map(res => res.data),
        tap(updated => {
          this.pageState.formation = updated;
          this.pageState.selectedFormation = updated.formation;
        }),
        // Después de postear, SIEMPRE recargar TODO
        switchMap(() => this.get<CoachingOverviewData >('/my-team/coaching')),
        map(r => r.data),
        tap(data => this.applyPayload(data)),
        catchError(() => {
          this.pageState.errorMessage = 'No se pudo actualizar la formación.';
          return of(undefined);
        }),
        finalize(() => (this.pageState.savingFormation = false)),
      )
      .subscribe();
  }


  private updateCompatibilityStatus(): void {
    this.pageState.isSelectedFormationCompatible = this.pageState.isSelectedFormationCompatible;

    this.pageState.tacticalStatusTone = this.pageState.isSelectedFormationCompatible
      ? 'compatible'
      : 'incompatible';

    this.pageState.tacticalStatusLabelKey = this.pageState.isSelectedFormationCompatible
      ? 'Estrategia y formación compatibles'
      : 'Estrategia y formación no compatibles';
  }

  restoreDefaultTactics(): void {
    this.pageState.savingResetDefault = true;

    this.post('/match/reset-team-tactics', {})
      .pipe(
        switchMap(() => this.loadCoaching()),
        finalize(() => (this.pageState.savingResetDefault = false)),
        catchError(() => {
          this.pageState.errorMessage = 'No se pudo restaurar la táctica por defecto.';
          return of(undefined);
        })
      )
      .subscribe();
  }  

}
