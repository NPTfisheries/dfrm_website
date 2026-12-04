import { beforeEach, describe, expect, it } from "vitest";
import { NgClass } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

import { FileInputComponent } from './file-input.component';

describe('FileInputComponent', () => {
    let component: FileInputComponent;
    let fixture: ComponentFixture<FileInputComponent>;

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [FileInputComponent],
            imports: [NgClass, ReactiveFormsModule],
        });

        fixture = TestBed.createComponent(FileInputComponent);
        fixture.componentRef.setInput('form', new FormGroup({ document: new FormControl<File | null>(null) }));
        fixture.componentRef.setInput('controlName', 'document');
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
