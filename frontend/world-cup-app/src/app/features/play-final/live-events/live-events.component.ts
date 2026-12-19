import { Component, OnInit } from '@angular/core';
import { LiveEventsService } from './service/live-events.service';
import { LiveEventsApiResponse } from './model/live-events-api.interface';

@Component({
  selector: 'app-live-events-page',
  standalone: false,
  templateUrl: './live-events.component.html',
  styleUrls: ['./live-events.component.css'],
})
export class LiveEventsPageComponent implements OnInit {
  public isLoading = true;
  public errorMessage = '';
  public liveEventsData: LiveEventsApiResponse | null = null;

  constructor(private readonly liveEventsService: LiveEventsService) {}

  ngOnInit(): void {
    this.loadLiveEvents();
  }

  private loadLiveEvents(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.liveEventsService.getLiveEvents().subscribe({
      next: (response) => {
        this.liveEventsData = response.data ?? null;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'No se pudieron cargar los eventos en vivo.';
        this.isLoading = false;
      },
    });
  }
}
