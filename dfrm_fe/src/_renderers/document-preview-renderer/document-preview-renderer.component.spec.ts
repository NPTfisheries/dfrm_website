import { beforeEach, describe, expect, it } from "vitest";
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocumentPreviewRendererComponent } from './document-preview-renderer.component';

describe('DocumentPreviewRendererComponent', () => {
    let component: DocumentPreviewRendererComponent;
    let fixture: ComponentFixture<DocumentPreviewRendererComponent>;

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [DocumentPreviewRendererComponent]
        });
        fixture = TestBed.createComponent(DocumentPreviewRendererComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
