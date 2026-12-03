import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, UrlSegment } from '@angular/router';

import { AppModule } from '../app.module';
import { CardPageComponent } from './card-page.component';

describe('CardPageComponent', () => {
    let component: CardPageComponent;
    let fixture: ComponentFixture<CardPageComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [AppModule],
            providers: [
                {
                    provide: ActivatedRoute,
                    useValue: { snapshot: { url: [new UrlSegment('projects', {})] } },
                },
                provideHttpClientTesting(),
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(CardPageComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const http = TestBed.inject(HttpTestingController);
        http.expectOne('/api/v1/projects').flush([]);
        fixture.detectChanges();
    });

    afterEach(() => {
        TestBed.inject(HttpTestingController).verify();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
