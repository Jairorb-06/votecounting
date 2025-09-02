// src/app/services/image.service.ts
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface ActaElectoral {
  id: number;
  ubicacion: string;
  mesa: number;
  numeroElectores: number;
  numeroPapeletas: number;
  electores: number;
  imagenUrl: string;
  procesada: boolean;
}

export interface ResultadoElectoral {
  candidato: string;
  votos: number;
}

export interface ActaData {
  ubicacionId: number;
  electoresHabilitados: number;
  papeletas: number;
  votosValidos: number;
  votosBlancos: number;
  votosNulos: number;
  imagenId: number;
}

export interface VotosData {
  [key: string]: number; // partidoId: votos
}

export interface FormularioElectoralData {
  acta: ActaData;
  votos: VotosData;
}

@Injectable({
  providedIn: 'root'
})
export class ImageService {
  
  private readonly baseUrl = 'https://proceso-electoral-795246422177.us-east5.run.app/api/v1';
  
  // Datos de ejemplo para las actas electorales
  private actasElectorales: ActaElectoral[] = [
    {
      id: 1,
      ubicacion: '35161',
      mesa: 1,
      numeroElectores: 234,
      numeroPapeletas: 224,
      electores: 224,
      imagenUrl: 'assets/1.jpeg',
      procesada: false
    },
    {
      id: 2,
      ubicacion: '35162',
      mesa: 2,
      numeroElectores: 180,
      numeroPapeletas: 175,
      electores: 175,
      imagenUrl: 'assets/1.jpeg',
      procesada: false
    },
    {
      id: 3,
      ubicacion: '35163',
      mesa: 3,
      numeroElectores: 210,
      numeroPapeletas: 205,
      electores: 205,
      imagenUrl: 'assets/1.jpeg',
      procesada: true
    }
  ];

  // Resultados de ejemplo
  private resultadosEjemplo: ResultadoElectoral[] = [
    { candidato: 'CREEMOS', votos: 5 },
    { candidato: 'ADN', votos: 8 },
    { candidato: 'MAS-IPSP', votos: 10 },
    { candidato: 'FPV', votos: 2 },
    { candidato: 'PAN-BOL', votos: 207 },
    { candidato: 'LIBRE 21', votos: 0 },
    { candidato: 'CC', votos: 40 },
    { candidato: 'JUNTOS', votos: 20 }
  ];

  constructor(private http: HttpClient) { }

  /**
   * Obtiene la lista de actas electorales
   */
  getActasElectorales(): Observable<ActaElectoral[]> {
    return of(this.actasElectorales);
  }

  /**
   * Obtiene las actas sin procesar
   */
  getActasSinProcesar(): Observable<ActaElectoral[]> {
    const actasSinProcesar = this.actasElectorales.filter(acta => !acta.procesada);
    return of(actasSinProcesar);
  }

  /**
   * Obtiene una imagen por su URL
   */
  getImagenesActas(): Observable<any> {
    return this.http.get(`${this.baseUrl}/imagenes-actas`);
  }

  getImagen(numero: number | string): Observable<any> {
    return this.http.get(`${this.baseUrl}/imagenes-actas/${numero}`);
  }
  
  /**
   * Obtiene los resultados electorales
   */
  getResultadosElectorales(): Observable<ResultadoElectoral[]> {
    return of(this.resultadosEjemplo);
  }

  /**
   * Obtiene un acta específica por ID
   */
  getActaPorId(id: number): Observable<ActaElectoral | undefined> {
    const acta = this.actasElectorales.find(a => a.id == id);
    return of(acta);
  }

  /**
   * Actualiza los resultados de un acta
   */
  actualizarResultados(actaId: number, resultados: ResultadoElectoral[]): Observable<boolean> {
    const acta = this.actasElectorales.find(a => a.id == actaId);
    if (acta) {
      acta.procesada = true;
      // Aquí podrías guardar los resultados
      return of(true);
    }
    return of(false);
  }

  /**
   * Envía los datos del formulario electoral a la API
   */
  enviarDatosElectorales(datosFormulario: FormularioElectoralData): Observable<any> {
    return this.http.post(`${this.baseUrl}/procesar-acta`, datosFormulario);
  }

  /**
   * Método alternativo si necesitas enviar los datos a un endpoint específico
   */
  guardarActaElectoral(datosFormulario: FormularioElectoralData): Observable<any> {
    return this.http.post(`${this.baseUrl}/actas-electorales`, datosFormulario);
  }
}