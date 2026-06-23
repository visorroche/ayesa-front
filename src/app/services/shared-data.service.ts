import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SharedDataService {
  private reportData = signal<any>(null);
  private selectedProposta = signal<string>('CBRS002016');
  private selectedAccuracy = signal<number>(95);
  private columnsVisible = signal<boolean>(false);

  updateReportData(data: any) {
    this.reportData.set(data);
  }

  getReportData() {
    return this.reportData;
  }

  setReportData(data: any) {
    this.reportData.set(data);
  }

  showColumns() {
    this.columnsVisible.set(true);
  }

  hideColumns() {
    this.columnsVisible.set(false);
  }

  getColumnsVisible() {
    return this.columnsVisible;
  }

  updateSelectedProposta(proposta: string) {
    this.selectedProposta.set(proposta);
  }

  getSelectedProposta() {
    return this.selectedProposta;
  }

  updateSelectedAccuracy(accuracy: number) {
    this.selectedAccuracy.set(accuracy);
  }

  getSelectedAccuracy() {
    return this.selectedAccuracy;
  }
}