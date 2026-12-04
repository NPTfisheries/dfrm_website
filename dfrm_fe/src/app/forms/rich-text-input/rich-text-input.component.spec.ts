import { beforeEach, describe, expect, it } from "vitest";
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NgxEditorModule } from 'ngx-editor';

import { InputRichText } from 'src/_inputs/input-richtext';
import { RichTextInputComponent } from './rich-text-input.component';

describe('RichTextInputComponent', () => {
    let component: RichTextInputComponent;
    let fixture: ComponentFixture<RichTextInputComponent>;

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [RichTextInputComponent],
            imports: [ReactiveFormsModule, NgxEditorModule],
        });

        fixture = TestBed.createComponent(RichTextInputComponent);
        fixture.componentRef.setInput('input', new InputRichText({ key: 'description', label: 'Description', value: '' }));
        fixture.componentRef.setInput('form', new FormGroup({ description: new FormControl('') }));
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
