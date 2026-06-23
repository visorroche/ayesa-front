import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_ENDPOINTS } from '../config/api-endpoints';

export interface ReportData {
  nome: string;
  cpf: string;
  rg: string;
  data_nascimento: string;
  celular: string;
  conta_contrato: string;
  sorte: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private readonly API_URL = API_ENDPOINTS.reports;

  constructor(private http: HttpClient) {}

  getReportByProposal(proposalId: string): Observable<ReportData> {
    console.log('Fetching report for proposal:', proposalId);
    return this.http.get<ReportData>(`${this.API_URL}/${proposalId}`);
  }

  saveReport(proposalId: string, reportData: any): Observable<any> {
    return this.http.put<any>(`${this.API_URL}/${proposalId}`, reportData);
  }

  getGridData(): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/grid-data`);
  }

  // Métodos específicos para DN2
  getDn2ReportByTranscription(transcriptionId: string): Observable<any> {
    console.log('Fetching DN2 report for transcription:', transcriptionId);
    return this.http.get<any>(`${this.API_URL}/dn2/${transcriptionId}`);
  }

  saveDn2Report(transcriptionId: string, reportData: any): Observable<any> {
    return this.http.put<any>(`${this.API_URL}/dn2/${transcriptionId}`, reportData);
  }

  getDn2GridData(): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/dn2/grid-data`);
  }
  
  downloadDn2Excel(): Observable<Blob> {
    return this.http.get(`${this.API_URL}/dn2/excel`, { responseType: 'blob' });
  }
}