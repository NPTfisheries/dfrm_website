import { beforeEach, describe, expect, it } from "vitest";
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup } from '@angular/forms';

import { InputText } from 'src/_inputs/input-text';
import { AppModule } from '../../app.module';
import { DynamicFormInputComponent } from './dynamic-form-input.component';

describe('DynamicFormInputComponent', () => {
    let component: DynamicFormInputComponent;
    let fixture: ComponentFixture<DynamicFormInputComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [AppModule],
        }).compileComponents();

        fixture = TestBed.createComponent(DynamicFormInputComponent);
        fixture.componentRef.setInput('input', new InputText({ key: 'name', label: 'Name' }));
        fixture.componentRef.setInput('form', new FormGroup({ name: new FormControl('') }));
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
