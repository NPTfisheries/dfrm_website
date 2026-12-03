import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, UrlSegment } from '@angular/router';

import { AppModule } from '../app.module';
import { DetailPageComponent } from './detail-page.component';

describe('DetailPageComponent', () => {
    let component: DetailPageComponent;
    let fixture: ComponentFixture<DetailPageComponent>;

    beforeEach(async () => {
        vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

        await TestBed.configureTestingModule({
            imports: [AppModule],
            providers: [
                {
                    provide: ActivatedRoute,
                    useValue: { snapshot: { url: [new UrlSegment('projects', {}), new UrlSegment('test-project', {})] } },
                },
                provideHttpClientTesting(),
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(DetailPageComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const http = TestBed.inject(HttpTestingController);
        http.expectOne('/api/v1/projects').flush([{ id: 1, slug: 'test-project', name: 'Test Project' }]);
        http.expectOne('/api/v1/tasks').flush([]);
        fixture.detectChanges();
    });

    afterEach(() => {
        TestBed.inject(HttpTestingController).verify();
        vi.restoreAllMocks();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
