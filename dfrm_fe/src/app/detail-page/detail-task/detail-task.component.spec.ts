import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppModule } from '../../app.module';
import { DetailTaskComponent } from './detail-task.component';

describe('DetailTaskComponent', () => {
    let component: DetailTaskComponent;
    let fixture: ComponentFixture<DetailTaskComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [AppModule],
            providers: [provideHttpClientTesting()],
        }).compileComponents();

        fixture = TestBed.createComponent(DetailTaskComponent);
        fixture.componentRef.setInput('tasks', [{
            id: 1,
            name: 'Test Task',
            division: { id: 7 },
            supervisor: { id: 2, first_name: 'Test', last_name: 'Supervisor' },
            img_card: { image: '/media/images/default.jpg' },
        }]);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const http = TestBed.inject(HttpTestingController);
        http.expectOne('/api/v1/divisions').flush([{
            id: 7,
            name: 'Test Division',
            img_banner: { image: '/media/images/default.jpg' },
        }]);
        fixture.detectChanges();
    });

    afterEach(() => {
        TestBed.inject(HttpTestingController).verify();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
