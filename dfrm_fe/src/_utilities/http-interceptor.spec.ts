import { afterEach, describe, expect, it } from 'vitest';
import {
  HTTP_INTERCEPTORS,
  HttpClient,
  provideHttpClient,
  withInterceptorsFromDi,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { AuthService } from 'src/_services/auth.service';
import { CustomHttpInterceptor } from 'src/_utilities/http-interceptor';
import { environment } from 'src/environments/environment';

describe('CustomHttpInterceptor', () => {
  function setup(token: string | null) {
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: { getToken: () => token } },
        { provide: HTTP_INTERCEPTORS, useClass: CustomHttpInterceptor, multi: true },
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
      ],
    });

    return {
      http: TestBed.inject(HttpClient),
      controller: TestBed.inject(HttpTestingController),
    };
  }

  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
  });

  it('should attach Authorization header to Django API requests when authenticated', () => {
    const { http, controller } = setup('jwt-token-123');
    const url = `${environment.apiUrl}${environment.apiVersion}projects/`;

    http.get(url).subscribe();

    const req = controller.expectOne(url);
    expect(req.request.headers.get('Authorization')).toBe('Bearer jwt-token-123');
    expect(req.request.headers.get('Content-Type')).toBe('application/json');
    req.flush([]);
  });

  it('should not attach Authorization or Content-Type headers to external CDMS requests', () => {
    const { http, controller } = setup('jwt-token-123');
    const url = `${environment.cdmsApiUrl}dataset/getdataset/1190`;

    http.get(url).subscribe();

    const req = controller.expectOne(url);
    expect(req.request.headers.has('Authorization')).toBe(false);
    expect(req.request.headers.has('Content-Type')).toBe(false);
    req.flush({});
  });
});
