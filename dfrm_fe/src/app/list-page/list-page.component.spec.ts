import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, UrlSegment } from '@angular/router';

import { AppModule } from '../app.module';
import { ListPageComponent } from './list-page.component';

describe('ListPageComponent', () => {
    let component: ListPageComponent;
    let fixture: ComponentFixture<ListPageComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [AppModule],
            providers: [
                {
                    provide: ActivatedRoute,
                    useValue: { snapshot: { url: [new UrlSegment('division-list', {})] } },
                },
                provideHttpClientTesting(),
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(ListPageComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        await fixture.whenStable();

        const http = TestBed.inject(HttpTestingController);
        http.expectOne('/api/v1/divisions').flush([]);
        fixture.detectChanges();
    });

    afterEach(() => {
        TestBed.inject(HttpTestingController).verify();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
