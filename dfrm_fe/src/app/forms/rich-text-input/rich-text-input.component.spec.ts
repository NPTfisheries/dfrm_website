import { beforeEach, describe, expect, it } from "vitest";
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RichTextInputComponent } from './rich-text-input.component';

describe('RichTextInputComponent', () => {
    let component: RichTextInputComponent;
    let fixture: ComponentFixture<RichTextInputComponent>;

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [RichTextInputComponent]
        });
        fixture = TestBed.createComponent(RichTextInputComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
