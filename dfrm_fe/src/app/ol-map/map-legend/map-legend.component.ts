import { Component, Input } from '@angular/core';

@Component({
    selector: 'app-map-legend',
    templateUrl: './map-legend.component.html',
    styleUrls: ['./map-legend.component.css'],
    standalone: false
})
export class MapLegendComponent {
  @Input() facilityTypeColors: { [key: string]: string } = {};

  ngOnInit(): void {
    // console.log(this.facilityTypeColors);
  }

}