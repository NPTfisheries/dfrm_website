import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  afterRenderEffect,
  input,
  signal,
  viewChild,
} from '@angular/core';
import OlMap from 'ol/Map';
import Overlay from 'ol/Overlay';
import View from 'ol/View';
import { ScaleLine, defaults as defaultControls } from 'ol/control';
import type { Coordinate } from 'ol/coordinate';
import { getCenter } from 'ol/extent';
import GeoJSON from 'ol/format/GeoJSON';
import { defaults as defaultInteractions } from 'ol/interaction';
import TileLayer from 'ol/layer/Tile';
import VectorLayer from 'ol/layer/Vector';
import type { Pixel } from 'ol/pixel';
import VectorSource from 'ol/source/Vector';
import XYZ from 'ol/source/XYZ';
import { Circle, Fill, Stroke, Style } from 'ol/style';

import type { LocationFeature } from 'src/_models/interfaces';

const MAP_PROJECTION = 'EPSG:3857';
const FIT_OPTIONS = { padding: [40, 40, 40, 40], maxZoom: 13 };
const ANIMATION_DURATION = 300;

const DEFAULT_STYLE = new Style({
  image: new Circle({
    radius: 8,
    fill: new Fill({ color: '#5492b4' }),
    stroke: new Stroke({ color: '#0d1b1f', width: 2 }),
  }),
  fill: new Fill({ color: 'rgba(84, 146, 180, 0.35)' }),
  stroke: new Stroke({ color: '#0d1b1f', width: 3 }),
});

const SELECTED_STYLE = new Style({
  image: new Circle({
    radius: 10,
    fill: new Fill({ color: '#f9f906' }),
    stroke: new Stroke({ color: '#0d1b1f', width: 3 }),
  }),
  fill: new Fill({ color: 'rgba(249, 249, 6, 0.35)' }),
  stroke: new Stroke({ color: '#f9f906', width: 5 }),
  zIndex: 1,
});

@Component({
  selector: 'app-location-map',
  standalone: true,
  templateUrl: './location-map.component.html',
  styleUrls: ['./location-map.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LocationMapComponent implements AfterViewInit, OnDestroy {
  readonly locations = input.required<LocationFeature[]>();

  readonly selectedLocation = signal<LocationFeature | null>(null);
  readonly hoveredLocations = signal<LocationFeature[]>([]);

  private readonly mapElement = viewChild.required<ElementRef<HTMLElement>>('map');
  private readonly popupElement = viewChild.required<ElementRef<HTMLElement>>('popup');
  private readonly tooltipElement = viewChild.required<ElementRef<HTMLElement>>('tooltip');

  private readonly geoJson = new GeoJSON({ featureProjection: MAP_PROJECTION });
  private readonly source = new VectorSource();
  private readonly locationLayer = new VectorLayer({
    source: this.source,
    style: (feature) =>
      feature.getId() === this.selectedLocation()?.id ? SELECTED_STYLE : DEFAULT_STYLE,
  });

  private readonly popup = new Overlay({ positioning: 'bottom-center', offset: [0, -14] });
  private readonly tooltip = new Overlay({
    positioning: 'bottom-center',
    offset: [0, -14],
    stopEvent: false,
  });

  private readonly view = new View({ projection: MAP_PROJECTION });
  private readonly map = new OlMap({
    view: this.view,
    layers: [
      new TileLayer({
        source: new XYZ({
          url: 'https://basemap.nationalmap.gov/arcgis/rest/services/USGSTopo/MapServer/tile/{z}/{y}/{x}',
          attributions: 'Tiles courtesy of the <a href="https://usgs.gov/">U.S. Geological Survey</a>',
          maxZoom: 16,
        }),
      }),
      this.locationLayer,
    ],
    overlays: [this.popup, this.tooltip],
    controls: defaultControls().extend([new ScaleLine({ units: 'us', bar: true, minWidth: 140 })]),
    // Keep the mouse wheel scrolling the page when the cursor passes over the map.
    interactions: defaultInteractions({ mouseWheelZoom: false }),
  });

  constructor() {
    afterRenderEffect(() => this.drawLocations(this.locations()));
  }

  ngAfterViewInit(): void {
    this.popup.setElement(this.popupElement().nativeElement);
    this.tooltip.setElement(this.tooltipElement().nativeElement);
    this.map.setTarget(this.mapElement().nativeElement);

    this.map.on('pointermove', (event) => {
      if (!event.dragging) {
        this.showTooltip(event.pixel, event.coordinate);
      }
    });
    this.map.on('singleclick', (event) => this.selectFromMap(event.pixel, event.coordinate));
  }

  ngOnDestroy(): void {
    this.map.dispose();
  }

  selectFromList(location: LocationFeature): void {
    const geometry = this.source.getFeatureById(location.id)?.getGeometry();
    if (!geometry) {
      return;
    }

    const extent = geometry.getExtent();
    this.openPopup(location, getCenter(extent));
    this.view.fit(extent, { ...FIT_OPTIONS, duration: ANIMATION_DURATION });
  }

  closePopup(): void {
    this.selectedLocation.set(null);
    this.popup.setPosition(undefined);
    this.locationLayer.changed();
  }

  private drawLocations(locations: LocationFeature[]): void {
    this.closePopup();
    this.source.clear();
    this.source.addFeatures(
      this.geoJson.readFeatures({ type: 'FeatureCollection', features: locations }),
    );

    if (!this.source.isEmpty()) {
      this.view.fit(this.source.getExtent(), FIT_OPTIONS);
    }
  }

  private selectFromMap(pixel: Pixel, coordinate: Coordinate): void {
    const [location] = this.findLocations(pixel);
    if (!location) {
      this.closePopup();
      return;
    }

    this.openPopup(location, coordinate);
    this.view.animate({ center: coordinate, duration: ANIMATION_DURATION });
  }

  private openPopup(location: LocationFeature, position: Coordinate): void {
    this.selectedLocation.set(location);
    this.popup.setPosition(position);
    this.locationLayer.changed();
  }

  private showTooltip(pixel: Pixel, coordinate: Coordinate): void {
    const locations = this.findLocations(pixel);
    const hasLocations = locations.length > 0;

    this.hoveredLocations.set(locations);
    this.tooltip.setPosition(hasLocations ? coordinate : undefined);
    this.mapElement().nativeElement.style.cursor = hasLocations ? 'pointer' : '';
  }

  private findLocations(pixel: Pixel): LocationFeature[] {
    // OpenLayers returns the topmost feature first, so keep its order.
    const features = this.map.getFeaturesAtPixel(pixel, { hitTolerance: 5 });

    return features.flatMap((feature) =>
      this.locations().filter((location) => location.id === feature.getId()),
    );
  }
}
