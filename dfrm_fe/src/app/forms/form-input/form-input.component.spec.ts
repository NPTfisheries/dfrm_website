import { beforeEach, describe, expect, it } from "vitest";
import { NgClass } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

import { FormInputComponent } from './form-input.component';

describe('FormInputComponent', () => {
    let component: FormInputComponent;
    let fixture: ComponentFixture<FormInputComponent>;

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [FormInputComponent],
            imports: [NgClass, ReactiveFormsModule],
        });

        fixture = TestBed.createComponent(FormInputComponent);
        fixture.componentRef.setInput('form', new FormGroup({ name: new FormControl('') }));
        fixture.componentRef.setInput('controlName', 'name');
        fixture.componentRef.setInput('label', 'Name');
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
