import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { buildImageUrl } from 'src/_utilities/buildImageUrl';

@Component({
    selector: 'app-staff-card',
    templateUrl: './staff-card.component.html',
    styleUrls: ['./staff-card.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class StaffCardComponent {

  @Input() data: any | undefined;
  imageUrl!: any | null;

  constructor(
    private router: Router,
  ) { }

  navigateToUserProfile() {
    // console.log('Staff Card Clicked!');
    this.router.navigateByUrl('users/' + this.data.id);
  };

  ngOnChanges() {
    if (this.data) {
      this.imageUrl = buildImageUrl(this.data.profile.photo);
    }
  }
  
}
