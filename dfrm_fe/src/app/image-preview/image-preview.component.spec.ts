import { beforeEach, describe, expect, it } from "vitest";
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

import { ImagePreviewComponent } from './image-preview.component';

describe('ImagePreviewComponent', () => {
    let component: ImagePreviewComponent;
    let fixture: ComponentFixture<ImagePreviewComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [ImagePreviewComponent],
            providers: [NgbActiveModal],
        }).compileComponents();

        fixture = TestBed.createComponent(ImagePreviewComponent);
        fixture.componentRef.setInput('imageUrl', '/assets/images/DFRM.png');
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
