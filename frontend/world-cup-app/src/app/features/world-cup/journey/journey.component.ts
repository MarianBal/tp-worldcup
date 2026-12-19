import { Component, OnInit } from '@angular/core';
import { JourneyService } from './service/journey.service';
import { UiVisualsService } from 'src/app/core/services/ui-visuals.service';
import { JourneyViewModel } from './model/journey-view-model.interface';
@Component({
  selector: 'app-journey-page',
  standalone: false,
  templateUrl: './journey.component.html',
  styleUrls: ['./journey.component.css'],
})
export class JourneyPageComponent implements OnInit {
  constructor(private readonly journeyService: JourneyService,
              private readonly uiVisualsService: UiVisualsService
  ){}

  ngOnInit(): void {
    this.journeyService.initialize();
  }

    get viewModel(): JourneyViewModel {
    return this.journeyService.getViewModel();
  }

  getFlag(teamId: string): string {
    return this.uiVisualsService.getTeamFlag(teamId);
  }
}
