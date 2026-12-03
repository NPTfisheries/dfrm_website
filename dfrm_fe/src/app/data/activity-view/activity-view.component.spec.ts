import { beforeEach, describe, expect, it } from "vitest";
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActivityViewComponent } from './activity-view.component';

describe('ActivityViewComponent', () => {
    let component: ActivityViewComponent;
    let fixture: ComponentFixture<ActivityViewComponent>;

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [ActivityViewComponent]
        });
        fixture = TestBed.createComponent(ActivityViewComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
