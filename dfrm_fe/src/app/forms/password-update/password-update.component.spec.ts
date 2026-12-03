import { beforeEach, describe, expect, it } from "vitest";
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

import { AppModule } from '../../app.module';
import { PasswordUpdateComponent } from './password-update.component';

describe('PasswordUpdateComponent', () => {
    let component: PasswordUpdateComponent;
    let fixture: ComponentFixture<PasswordUpdateComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [AppModule],
            providers: [NgbActiveModal],
        }).compileComponents();

        fixture = TestBed.createComponent(PasswordUpdateComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
