import { beforeEach, describe, expect, it } from "vitest";
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

import { AppModule } from '../../app.module';
import { DocumentInfoComponent } from './document-info.component';

describe('DocumentInfoComponent', () => {
    let component: DocumentInfoComponent;
    let fixture: ComponentFixture<DocumentInfoComponent>;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [AppModule],
            providers: [NgbActiveModal],
        });

        fixture = TestBed.createComponent(DocumentInfoComponent);
        fixture.componentRef.setInput('document', {
            title: 'Test Document',
            employee_authors: [{ full_name: 'Test Author' }],
        });
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
