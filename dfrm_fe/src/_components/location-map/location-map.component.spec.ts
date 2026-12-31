import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import MapBrowserEvent from 'ol/MapBrowserEvent';

import { LocationMapComponent } from 'src/_components/location-map/location-map.component';
import type { LocationFeature } from 'src/_models/interfaces';

describe('LocationMapComponent', () => {
  let fixture: ComponentFixture<LocationMapComponent>;
  let component: LocationMapComponent;
  let el: HTMLElement;

  const weir: LocationFeature = {
    id: 1,
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [-116.5, 45.75] },
    properties: { name: 'Lower Weir', description: 'Adult trapping site' },
  };
  const watershed: LocationFeature = {
    id: 2,
    type: 'Feature',
    geometry: {
      type: 'Polygon',
      coordinates: [[[-117, 45], [-116, 45], [-116, 46], [-117, 46], [-117, 45]]],
    },
    properties: { name: 'Lostine Watershed', description: null },
  };

  beforeEach(() => {
    // jsdom does not implement the resize observer OpenLayers uses to track the map container.
    vi.stubGlobal('ResizeObserver', class {
      observe() {}
      unobserve() {}
      disconnect() {}
    });

    TestBed.configureTestingModule({
      imports: [LocationMapComponent],
    });

    fixture = TestBed.createComponent(LocationMapComponent);
    component = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('locations', [watershed, weir]);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  function getListButtons(): HTMLButtonElement[] {
    return Array.from(el.querySelectorAll<HTMLButtonElement>('.location-map__item'));
  }

  function getPopupText(): string {
    return el.querySelector('.location-map__popup')?.textContent ?? '';
  }

  // jsdom does not draw the map, so the features under the cursor are provided directly.
  function triggerMapEvent(type: 'pointermove' | 'singleclick', locationsAtPixel: LocationFeature[]): void {
    const map = component['map'];
    const features = locationsAtPixel.map(
      (location) => component['source'].getFeatureById(location.id)!,
    );
    vi.spyOn(map, 'getFeaturesAtPixel').mockReturnValue(features);

    const event = new MapBrowserEvent(type, map, new MouseEvent(type));
    event.pixel = [10, 10];
    event.coordinate = [0, 0];
    map.dispatchEvent(event);
    fixture.detectChanges();
  }

  it('should list and draw every location', () => {
    expect(el.querySelector('.location-map__count')?.textContent?.trim()).toBe('2 Locations');
    expect(getListButtons().map((button) => button.textContent?.trim())).toEqual([
      'Lostine Watershed',
      'Lower Weir',
    ]);
    expect(component['source'].getFeatures()).toHaveLength(2);
  });

  it('should open the location details from the list and clear them on close', () => {
    const weirButton = getListButtons()[1];

    weirButton.click();
    fixture.detectChanges();

    expect(getPopupText()).toContain('Lower Weir');
    expect(getPopupText()).toContain('Adult trapping site');
    expect(weirButton.getAttribute('aria-pressed')).toBe('true');

    el.querySelector<HTMLButtonElement>('.location-map__popup .btn-close')?.click();
    fixture.detectChanges();

    expect(component.selectedLocation()).toBeNull();
    expect(getPopupText().trim()).toBe('');
    expect(weirButton.getAttribute('aria-pressed')).toBe('false');
  });

  it('should show the names of all locations under the cursor', () => {
    triggerMapEvent('pointermove', [weir, watershed]);

    const names = Array.from(el.querySelectorAll('.location-map__tooltip div'));
    expect(names.map((name) => name.textContent)).toEqual(['Lower Weir', 'Lostine Watershed']);

    triggerMapEvent('pointermove', []);

    expect(el.querySelectorAll('.location-map__tooltip div')).toHaveLength(0);
  });

  it('should select the topmost location when overlapping locations are clicked', () => {
    triggerMapEvent('singleclick', [weir, watershed]);

    expect(component.selectedLocation()).toEqual(weir);
  });

  it('should close the popup when an empty area of the map is clicked', () => {
    triggerMapEvent('singleclick', [weir]);
    triggerMapEvent('singleclick', []);

    expect(component.selectedLocation()).toBeNull();
  });
});
