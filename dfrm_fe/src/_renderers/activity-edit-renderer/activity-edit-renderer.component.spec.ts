import { beforeEach, describe, expect, it } from "vitest";
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActivityEditRendererComponent } from './activity-edit-renderer.component';

describe('ActivityEditRendererComponent', () => {
    let component: ActivityEditRendererComponent;
    let fixture: ComponentFixture<ActivityEditRendererComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [ActivityEditRendererComponent]
        })
            .compileComponents();

        fixture = TestBed.createComponent(ActivityEditRendererComponent);
        component = fixture.componentInstance;
        component.agInit({
            value: 1,
            data: { activity_id: 1, task: { id: 2 } },
        });
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
