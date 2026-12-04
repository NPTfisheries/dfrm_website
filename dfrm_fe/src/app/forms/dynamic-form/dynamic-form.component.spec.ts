import { beforeEach, describe, expect, it } from "vitest";
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InputText } from 'src/_inputs/input-text';
import { AppModule } from '../../app.module';
import { DynamicFormComponent } from './dynamic-form.component';

describe('DynamicFormComponent', () => {
    let component: DynamicFormComponent;
    let fixture: ComponentFixture<DynamicFormComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [AppModule],
        }).compileComponents();

        fixture = TestBed.createComponent(DynamicFormComponent);
        fixture.componentRef.setInput('inputs', [new InputText({ key: 'name', label: 'Name' })]);
        fixture.componentRef.setInput('routeType', 'instruments');
        fixture.componentRef.setInput('addOrEdit', 'add');
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
