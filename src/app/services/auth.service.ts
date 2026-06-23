import { Injectable, PLATFORM_ID, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import { API_ENDPOINTS, getApiCookieDomain } from '../config/api-endpoints';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_URL = API_ENDPOINTS.auth;

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  // Obtener signed cookies desde el backend
  getSignedCookies(): Observable<any> {
    console.log('Requesting signed cookies from:', `${this.API_URL}/signed-cookies`);
    return this.http.post(`${this.API_URL}/signed-cookies`, {
      resource: 'chubb/*', // CloudFront resource pattern
      expiration: new Date(Date.now() + 3600000), // 1 hora
      domain: getApiCookieDomain()
    }, { withCredentials: true });
  }

  // Obtener signed cookies para DN2 (cartao_de_todos)
  getSignedCookiesForDn2(): Observable<any> {
    console.log('Requesting DN2 signed cookies from:', `${this.API_URL}/signed-cookies`);
    return this.http.post(`${this.API_URL}/signed-cookies`, {
      resource: 'cartao_de_todos/*', // CloudFront resource pattern para DN2
      expiration: new Date(Date.now() + 3600000), // 1 hora
      domain: getApiCookieDomain()
    }, { withCredentials: true });
  }

  // Verificar si las cookies están configuradas y no han expirado
  hasValidCookies(): boolean {
    if (!isPlatformBrowser(this.platformId)) {
      return false;
    }
    const cookies = document.cookie;
    const hasCookies = (cookies.includes('CloudFront-Policy') || cookies.includes('CF-Policy')) && 
                      (cookies.includes('CloudFront-Signature') || cookies.includes('CF-Signature')) && 
                      (cookies.includes('CloudFront-Key-Pair-Id') || cookies.includes('CF-Key-Pair-Id'));
    
    // console.log('Current cookies:', cookies);
    // console.log('Has valid cookies:', hasCookies);
    
    return hasCookies;
  }

  // Limpiar cookies expiradas
  clearCookies(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    // Limpiar ambos formatos de cookies
    document.cookie = 'CF-Policy=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = 'CF-Signature=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = 'CF-Key-Pair-Id=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = 'CloudFront-Policy=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = 'CloudFront-Signature=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = 'CloudFront-Key-Pair-Id=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    console.log('Cookies cleared');
  }
}