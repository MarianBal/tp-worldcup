import { Component, OnInit } from '@angular/core';
import { FinalChatService } from './service/final-chat.service';
import { FinalChatViewModel } from './model/final-chat-view-model.interface';
import { EventTypeLabel, FinalChatOptionAction, ZoneLabel } from './model/final-chat.enum';

@Component({
  selector: 'app-final-chat-page',
  standalone: false,
  templateUrl: './final-chat.component.html',
  styleUrls: ['./final-chat.component.css'],
})

export class FinalChatPageComponent implements OnInit {
  
  readonly QUIT_MATCH = FinalChatOptionAction.QUIT_MATCH;

  constructor(private readonly pageService: FinalChatService) {}

  get pageState(): FinalChatViewModel {
    return this.pageService.getViewModel();
  };
  
  ngOnInit(): void {
    this.pageService.initialize();
  };

  get teamName(): string {
    return this.pageState.data?.teamName ?? this.pageService.getCurrentTeamId();
  };

  onStartFinal(): void {
    this.pageService.startFinal();
  };

  onPlay(optionIndex: number): void {
    this.pageService.play(optionIndex);
  };

  zoneLabel(zone: string | null): string {
    if (!zone) return '';
    return ZoneLabel[zone as keyof typeof ZoneLabel] ?? zone;
  };

  eventTypeLabel(eventType: string): string {
    return EventTypeLabel[eventType as keyof typeof EventTypeLabel] ?? eventType;
  };
};