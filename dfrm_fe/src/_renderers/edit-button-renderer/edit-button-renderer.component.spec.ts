import { beforeEach, describe, expect, it } from "vitest";
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditButtonRendererComponent } from './edit-button-renderer.component';

describe('EditButtonRendererComponent', () => {
    let component: EditButtonRendererComponent;
    let fixture: ComponentFixture<EditButtonRendererComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [EditButtonRendererComponent]
        })
            .compileComponents();

        fixture = TestBed.createComponent(EditButtonRendererComponent);
        component = fixture.componentInstance;
        component.agInit({
            routeType: 'projects',
            value: 'test-project',
            data: { id: 1, slug: 'test-project' },
        });
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
