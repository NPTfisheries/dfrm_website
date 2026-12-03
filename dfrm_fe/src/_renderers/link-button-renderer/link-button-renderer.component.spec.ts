import { beforeEach, describe, expect, it } from "vitest";
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { LinkButtonRendererComponent } from './link-button-renderer.component';

describe('LinkButtonRendererComponent', () => {
    let component: LinkButtonRendererComponent;
    let fixture: ComponentFixture<LinkButtonRendererComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [LinkButtonRendererComponent],
            providers: [provideRouter([])],
        })
            .compileComponents();

        fixture = TestBed.createComponent(LinkButtonRendererComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
