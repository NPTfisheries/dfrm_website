import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, UrlSegment } from '@angular/router';

import { AppModule } from '../app.module';
import { DetailPageComponent } from './detail-page.component';
import { environment } from 'src/environments/environment';

describe('DetailPageComponent', () => {
    let component: DetailPageComponent;
    let fixture: ComponentFixture<DetailPageComponent>;
    let http: HttpTestingController;

    async function setupWithProject(project: Record<string, unknown>) {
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
        http = TestBed.inject(HttpTestingController);
        fixture.detectChanges();

        http.expectOne('/api/v1/projects').flush([project]);
        http.expectOne('/api/v1/tasks').flush([]);
        fixture.detectChanges();
    }

    afterEach(() => {
        http.verify();
        vi.restoreAllMocks();
    });

    it('should create and omit CDMS section when project has no cdms_project_id', async () => {
        await setupWithProject({ id: 1, slug: 'test-project', name: 'Test Project', cdms_project_id: null });

        expect(component).toBeTruthy();
        expect((fixture.nativeElement as HTMLElement).querySelector('app-cdms-project-data')).toBeNull();
    });

    it('should render CDMS project data section when project has cdms_project_id', async () => {
        await setupWithProject({ id: 1, slug: 'test-project', name: 'Test Project', cdms_project_id: '42' });

        http.expectOne(`${environment.cdmsApiUrl}project/getprojectdatasets/42`).flush([]);
        fixture.detectChanges();

        expect((fixture.nativeElement as HTMLElement).querySelector('app-cdms-project-data')).not.toBeNull();
    });
});
