import { Component, OnInit } from '@angular/core';
import { CoachingService } from './service/coaching.service';
import { CoachingViewModel } from './model/coaching-view-model.interface';

@Component({
  selector: 'app-coaching-page',
  standalone: false,
  templateUrl: './coaching.component.html',
  styleUrls: ['./coaching.component.css'],
})
export class CoachingPageComponent implements OnInit {

  constructor(private readonly coachingService: CoachingService) { }

  get pageState(): CoachingViewModel {
    return this.coachingService.getViewModel();
  }

  ngOnInit(): void {
    this.coachingService.initialize();
  }

  onStrategyChange(strategy: string): void {
    this.coachingService.updateStrategy(strategy);
  }

  onFormationChange(formation: string): void {
    this.coachingService.updateFormation(formation);
  }

  onRestoreDefault(): void {
    this.coachingService.restoreDefaultTactics();
  }

  get coachMetrics() {
    return [
      { label: 'Apetito de riesgo', value: this.pageState.coach?.riskAppetite },
      { label: 'Gestión del juego', value: this.pageState.coach?.gameManagement },
      { label: 'Adaptabilidad', value: this.pageState.coach?.adaptability },
      { label: 'Sesgo de presión', value: this.pageState.coach?.pressingBias },
      { label: 'Sesgo de posesión', value: this.pageState.coach?.possessionBias },
      { label: 'Sesgo defensivo', value: this.pageState.coach?.defenseBias },
    ];
  }


  get teamRatings() {
    const base = this.pageState.baseRatings;
    const eff = this.pageState.effectiveRatings;
    const deltas = this.pageState.ratingDeltas;

    const metrics = ['ATTACK', 'MIDFIELD', 'DEFENSE', 'OVERALL'];

    return metrics.map(metric => ({
      label:
        metric === 'ATTACK' ? 'Ataque' :
          metric === 'MIDFIELD' ? 'Mediocampo' :
            metric === 'DEFENSE' ? 'Defensa' :
              'Global',

      base: base?.find(r => r.metric === metric)?.value ?? 0,
      eff: eff?.find(r => r.metric === metric)?.value ?? 0,
      delta: deltas?.find(r => r.metric === metric)?.totalDelta ?? 0,
      strategyDelta: deltas?.find(r => r.metric === metric)?.strategyDelta ?? 0,
      penalty: deltas?.find(r => r.metric === metric)?.compatibilityPenalty ?? 0,
    }));
  }


  get selectedStrategyDescription(): string {
    const s = this.pageState.strategies.find(
      x => x.strategy === this.pageState.selectedStrategy
    );
    return s?.description ?? '';
  }

  get selectedFormationDescription(): string {
    const f = this.pageState.formations.find(
      x => x.formation === this.pageState.selectedFormation
    );
    return f?.description ?? '';
  }

  translateStrategy(strategy: string): string {
    switch (strategy) {
      case 'ATTACK': return 'ATAQUE';
      case 'DEFENSE': return 'DEFENSA';
      case 'BALANCED': return 'EQUILIBRADA';
      case 'POSSESSION': return 'POSESIÓN';
      case 'COUNTER_ATTACK': return 'CONTRAATAQUE';
      case 'PENALTIES': return 'PENALES';
      default: return strategy;
    }
  }


}
