import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Department } from 'src/_models/interfaces';

@Component({
    selector: 'app-home',
    templateUrl: './home.component.html',
    styleUrls: ['./home.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class HomeComponent implements OnInit {

  token: any | null = null;
  data: Department | undefined;
  bannerImage: string = "./assets/images/Clearwater_River_Home_Page.jpg";

  constructor() {}

  ngOnInit(): void {
  }

}
