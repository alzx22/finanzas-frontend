import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Categoria, Cuenta, ResumenMensual, Transaccion } from '../models/finanzas.model';

@Injectable({
  providedIn: 'root'
})
export class FinanzasService {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:8080/api';

  // Cuentas
  getCuentas(): Observable<Cuenta[]> {
    return this.http.get<Cuenta[]>(`${this.baseUrl}/cuentas`);
  }

  crearCuenta(data: Partial<Cuenta> & { saldoInicial?: number }): Observable<Cuenta> {
    return this.http.post<Cuenta>(`${this.baseUrl}/cuentas`, data);
  }

  // Categorías
  getCategorias(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(`${this.baseUrl}/categorias`);
  }

  crearCategoria(data: Partial<Categoria>): Observable<Categoria> {
    return this.http.post<Categoria>(`${this.baseUrl}/categorias`, data);
  }

  // Transacciones y Resumen
  getTransacciones(): Observable<Transaccion[]> {
    return this.http.get<Transaccion[]>(`${this.baseUrl}/transacciones`);
  }

  registrarTransaccion(data: any): Observable<Transaccion> {
    return this.http.post<Transaccion>(`${this.baseUrl}/transacciones`, data);
  }

  getResumenMensual(anio?: number, mes?: number): Observable<ResumenMensual> {
    let url = `${this.baseUrl}/transacciones/resumen`;
    if (anio && mes) {
      url += `?anio=${anio}&mes=${mes}`;
    }
    return this.http.get<ResumenMensual>(url);
  }

    analizarConIa(): Observable<{ diagnostico: string }> {
    return this.http.post<{ diagnostico: string }>(`${this.baseUrl}/ia/analizar`, {});
  }

}