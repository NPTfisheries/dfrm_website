import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

import { AppModule } from '../../app.module';
import { DocumentUploadComponent } from './document-upload.component';

describe('DocumentUploadComponent', () => {
    let component: DocumentUploadComponent;
    let fixture: ComponentFixture<DocumentUploadComponent>;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [AppModule],
            providers: [NgbActiveModal, provideHttpClientTesting()],
        });

        fixture = TestBed.createComponent(DocumentUploadComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const http = TestBed.inject(HttpTestingController);
        http.expectOne('/api/v1/lookups').flush([{ id: 1, name: 'Report', object_type: 'Document' }]);
        http.expectOne('/api/v1/users').flush([{ id: 1, full_name: 'Test Author' }]);
        fixture.detectChanges();
    });

    afterEach(() => {
        TestBed.inject(HttpTestingController).verify();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
