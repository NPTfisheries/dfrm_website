import { beforeEach, describe, expect, it } from "vitest";
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';

import { FilterComponent } from './filter.component';

describe('FilterComponent', () => {
    let component: FilterComponent;
    let fixture: ComponentFixture<FilterComponent>;

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [FilterComponent],
            imports: [FormsModule, NgSelectModule],
        });

        fixture = TestBed.createComponent(FilterComponent);
        fixture.componentRef.setInput('filterOptions', {
            argName: 'status',
            placeholder: 'Status',
            options: [{ label: 'Active', value: 'active' }],
        });
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
