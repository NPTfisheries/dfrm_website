import { beforeEach, describe, expect, it } from "vitest";
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

import { AppModule } from '../../app.module';
import { FormContainerComponent } from './form-container.component';

describe('FormContainerComponent', () => {
    let component: FormContainerComponent;
    let fixture: ComponentFixture<FormContainerComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [AppModule],
            providers: [NgbActiveModal],
        }).compileComponents();

        fixture = TestBed.createComponent(FormContainerComponent);
        fixture.componentRef.setInput('routeType', 'profile');
        fixture.componentRef.setInput('addOrEdit', 'edit');
        fixture.componentRef.setInput('data', { title: 'Biologist' });
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
