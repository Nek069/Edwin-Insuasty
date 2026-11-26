import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import { API_CONFIG } from '../config/api.config';
import {
  LoginRequest,
  RegistroRequest
} from '../models/usuario.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = API_CONFIG.BASE_URL;

  constructor(private http: HttpClient) {}

  login(data: LoginRequest): Observable<any> {
    return this.http
      .post<any>(`${this.apiUrl}/login`, data)
      .pipe(
        tap((response) => {
          sessionStorage.setItem(
            'usuario',
            JSON.stringify(response.usuario)
          );
        })
      );
  }

  registrar(data: RegistroRequest): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/registro`,
      data
    );
  }

  obtenerSesion(): any {
    const usuario = sessionStorage.getItem('usuario');

    if (!usuario) {
      return null;
    }

    return JSON.parse(usuario);
  }

  haySesion(): boolean {
    return !!sessionStorage.getItem('usuario');
  }

  cerrarSesion(): void {
    sessionStorage.removeItem('usuario');
  }
}