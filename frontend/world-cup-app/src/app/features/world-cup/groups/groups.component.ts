import { Component, OnInit } from '@angular/core';
import { GroupsViewModel } from './model/groups-view-model.interface';
import { QualificationBadge } from './model/groups-api.interface';
import { GroupsService } from './service/groups.service';

@Component({
  selector: 'app-groups-page',
  standalone: false,
  templateUrl: './groups.component.html',
  styleUrls: ['./groups.component.css'],
})
export class GroupsPageComponent implements OnInit {
  constructor(private readonly pageService: GroupsService) {}

  get pageState(): GroupsViewModel {
    return this.pageService.getViewModel();
  }

  ngOnInit(): void {
    this.pageService.initialize();
  }

  onSelectGroup(group: string): void {
    this.pageService.selectGroup(group);
  }

  getGroupLabel(group: string): string {
    return `Grupo ${group}`;
  }

  getQualificationLabel(badge: QualificationBadge): string {
    switch (badge) {
      case 'QUALIFIED':
        return 'Si';
      case 'BEST_THIRD':
        return '3ro';
      default:
        return '-';
    }
  }
}
