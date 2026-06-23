import { Component, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedDataService } from '../../services/shared-data.service';

@Component({
  selector: 'app-info-panel',
  imports: [CommonModule],
  template: `
    <div class="info-panel">
      <h3>Dados</h3>
      <div class="info-grid">
        <div class="info-item">
          <label>Nome:</label>
          <span>{{ informe().nome }}</span>
        </div>
        <div class="info-item">
          <label>CPF:</label>
          <span>{{ informe().cpf }}</span>
        </div>
        <div class="info-item">
          <label>RG:</label>
          <span>{{ informe().rg }}</span>
        </div>
        <div class="info-item">
          <label>Data Nascimento:</label>
          <span>{{ informe().data_nascimento }}</span>
        </div>
        <div class="info-item">
          <label>Celular:</label>
          <span>{{ informe().celular }}</span>
        </div>
        <div class="info-item">
          <label>Conta Contrato:</label>
          <span>{{ informe().conta_contrato }}</span>
        </div>
        <div class="info-item">
          <label>Número da Sorte:</label>
          <span>{{ informe().sorte }}</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .info-panel {
      width: 100%;
      height: 120px;
      border: 1px solid #00A443;
      border-radius: 4px;
      padding: 10px;
      background: white;
      box-sizing: border-box;
      margin-top: -90px;
    }
    
    h3 {
      margin: 0 0 10px 0;
      color: #00A443;
      font-size: 16px;
    }
    
    .info-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
    }
    
    .info-item {
      display: flex;
      flex-direction: column;
      font-size: 12px;
    }
    
    label {
      font-weight: bold;
      color: #333;
      font-size: 11px;
      white-space: nowrap;
    }
    
    span {
      color: #666;
      font-size: 11px;
      margin-top: 2px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  `]
})
export class InfoPanelComponent {
  constructor(private sharedDataService: SharedDataService) {
    effect(() => {
      const data = this.sharedDataService.getReportData()();
      if (data) {
        this.updateInformeData(data);
      }
    });
  }

  informe = signal({
    nome: "JORGE HUMBERTO FERREIRA",
    cpf: "25431730568",
    rg: "0187996717",
    data_nascimento: "23/04/1962",
    celular: "75988143473",
    conta_contrato: "209569337",
    valor: "13.9",
    sorte: "83470"
  });

  private updateInformeData(reportData: any) {
    this.informe.set({
      nome: reportData.nome || '',
      cpf: reportData.datos_cpf_cpf?.replace(/\s/g, '') || '',
      rg: reportData.rg || '',
      data_nascimento: reportData.data_nascimento || '',
      celular: reportData.celular?.replace('.0', '') || '',
      conta_contrato: reportData.conta_contrato || '',
      valor: reportData.valor || '',
      sorte: reportData.sorte || ''
    });
  }
}