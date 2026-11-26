import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_CONFIG } from '../config/api.config';
import {
  Usuario,
  RegistroRequest
} from '../models/usuario.model';

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {

  private apiUrl = API_CONFIG.BASE_URL;

  constructor(private http: HttpClient) {}

  listar(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(
      `${this.apiUrl}/usuarios`
    );
  }

  obtener(id: number): Observable<Usuario> {
    return this.http.get<Usuario>(
      `${this.apiUrl}/usuarios/${id}`
    );
  }

  crear(data: RegistroRequest): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/registro`,
      data
    );
  }

  actualizar(
    id: number,
    data: any
  ): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/usuarios/${id}`,
      data
    );
  }

  eliminar(id: number): Observable<any> {
    return this.http.delete(
      `${this.apiUrl}/usuarios/${id}`
    );
  }

  cambiarEstado(id: number): Observable<any> {
    return this.http.patch(
      `${this.apiUrl}/usuarios/${id}/estado`,
      {}
    );
  }
}