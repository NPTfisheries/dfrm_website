import { beforeEach, describe, expect, it } from "vitest";
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CardComponent } from './card.component';

describe('CardComponent', () => {
    let component: CardComponent;
    let fixture: ComponentFixture<CardComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [CardComponent]
        })
            .compileComponents();

        fixture = TestBed.createComponent(CardComponent);
        fixture.componentRef.setInput('routeType', 'projects');
        fixture.componentRef.setInput('data', {
            slug: 'test-project',
            name: 'Test Project',
            img_card: { image: '/media/images/default.jpg' },
            project_leader: [],
        });
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
