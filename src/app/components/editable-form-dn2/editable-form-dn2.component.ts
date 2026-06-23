import { Component, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SharedDataService } from '../../services/shared-data.service';
import { ReportService, ReportData } from '../../services/report.service';

@Component({
  selector: 'app-editable-form-dn2',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="editable-form">
      <h3>Dados Editáveis - {{ propuesta().numero_propuesta }}</h3>
      
      <div class="section">
        <h4>Dados do documento</h4>
        <div class="field-group">
          <label>Nome:</label>
          <input [(ngModel)]="propuesta().dados_documento.nome" class="form-input">
          <span class="similarity">{{ Math.round((similitud().dados_documento.nome || 0) * 100) }}%</span>
        </div>
        <div class="field-group">
          <label>CPF:</label>
          <input [(ngModel)]="propuesta().dados_documento.cpf" class="form-input">
          <span class="similarity">{{ Math.round((similitud().dados_documento.cpf || 0) * 100) }}%</span>
        </div>
        <div class="field-group">
          <label>Conta Contrato:</label>
          <input [(ngModel)]="propuesta().dados_documento.conta_contrato" class="form-input">
          <span class="similarity">{{ Math.round((similitud().dados_documento.conta_contrato || 0) * 100) }}%</span>
        </div>
        <div class="field-group">
          <label>Código Instalação:</label>
          <input [(ngModel)]="propuesta().dados_documento.codigo_instalacao" class="form-input">
          <span class="similarity">{{ Math.round((similitud().dados_documento.codigo_instalacao || 0) * 100) }}%</span>
        </div>
      </div>

      <div class="section">
        <h4>Dados de áudio</h4>
        <div class="field-group">
          <label>Nome:</label>
          <input [(ngModel)]="propuesta().dados_audio.nome" class="form-input">
          <span class="similarity">{{ Math.round((similitud().dados_audio.nome || 0) * 100) }}%</span>
        </div>
        <div class="field-group">
          <label>CPF:</label>
          <input [(ngModel)]="propuesta().dados_audio.cpf" class="form-input">
          <span class="similarity">{{ Math.round((similitud().dados_audio.cpf || 0) * 100) }}%</span>
        </div>
        <div class="field-group">
          <label>Conta Contrato:</label>
          <input [(ngModel)]="propuesta().dados_audio.conta_contrato" class="form-input">
          <span class="similarity">{{ Math.round((similitud().dados_audio.conta_contrato || 0) * 100) }}%</span>
        </div>
        <div class="field-group">
          <label>Código Instalação:</label>
          <input [(ngModel)]="propuesta().dados_audio.codigo_instalacao" class="form-input">
          <span class="similarity">{{ Math.round((similitud().dados_audio.codigo_instalacao || 0) * 100) }}%</span>
        </div>
        <div class="field-group">
          <label>Aceitação do cliente:</label>
          <input type="checkbox" [(ngModel)]="propuesta().dados_audio.verificacao" class="form-checkbox">
        </div>
      </div>
      
    </div>
  `,
  styles: [`
    .editable-form {
      width: 350px;
      height: 625px;
      border: 1px solid #00A443;
      border-radius: 4px;
      padding: 15px;
      background: white;
      overflow-y: auto;
      margin-top: -90px;
      background: #f5f5f5;
    }
    
    h3 {
      margin: 0 0 15px 0;
      color: #00A443;
      font-size: 16px;
    }
    
    h4 {
      margin: 10px 0 5px 0;
      color: #0DA9FF;
      font-size: 14px;
    }
    
    .section {
      margin-bottom: 15px;
    }
    
    .field-group {
      display: flex;
      align-items: center;
      margin-bottom: 8px;
      gap: 5px;
    }
    
    label {
      width: 80px;
      font-size: 12px;
      font-weight: bold;
      color: #333;
    }
    
    .form-input {
      flex: 1;
      padding: 4px;
      border: 1px solid #ddd;
      border-radius: 3px;
      font-size: 12px;
    }
    
    .similarity {
      width: 40px;
      font-size: 11px;
      color: #00A443;
      font-weight: bold;
      text-align: right;
    }
    
    .form-checkbox {
      width: 16px;
      height: 16px;
    }
  `]
})
export class EditableFormDn2Component {
  Math = Math;
  
  constructor(
    private sharedDataService: SharedDataService,
    private reportService: ReportService
  ) {
    effect(() => {
      const data = this.sharedDataService.getReportData()();
      if (data) {
        this.updateFormData(data);
      }
    });
  }

  propuesta = signal({
    numero_propuesta: "CBRS002016",
    dados_documento: {
      nome: "JORGE HUMBERTO FERREIRA",
      cpf: "254.317.305-68",
      conta_contrato: "0209589337",
      codigo_instalacao: "12345678"
    },
    dados_audio: {
      nome: "JORGE HUMBERTO FERREIRA",
      cpf: "254.317.305-68",
      conta_contrato: "0209589337",
      codigo_instalacao: "12345678",
      verificacao: true
    }
  });

  similitud = signal({
    dados_documento: {
      nome: 100.0,
      cpf: 100.0,
      conta_contrato: 84.21,
      codigo_instalacao: 95.5
    },
    dados_audio: {
      nome: 100.0,
      cpf: 100.0,
      conta_contrato: 84.21,
      codigo_instalacao: 95.5
    }
  });

  private updateFormData(reportData: any) {
    this.propuesta.set({
      numero_propuesta: reportData.id_transcripcion || '',
      dados_documento: {
        nome: reportData.idp2_documents?.nome || '',
        cpf: reportData.idp2_documents?.cpf || '',
        conta_contrato: reportData.idp2_documents?.conta_contrato || '',
        codigo_instalacao: reportData.idp2_documents?.codigo_instalacao || ''
      },
      dados_audio: {
        nome: reportData.idp2_audios?.nome || '',
        cpf: reportData.idp2_audios?.cpf || '',
        conta_contrato: reportData.idp2_audios?.conta_contrato || '',
        codigo_instalacao: reportData.idp2_audios?.codigo_da_instalacao || '',
        verificacao: reportData.idp2_audios?.verificacion || false
      }
    });

    this.similitud.set({
      dados_documento: {
        nome: parseFloat(reportData.idp2_comparacion_similitud?.similitud_documento_nome) || 0,
        cpf: parseFloat(reportData.idp2_comparacion_similitud?.similitud_documento_cpf) || 0,
        conta_contrato: parseFloat(reportData.idp2_comparacion_similitud?.similitud_documento_conta_contrato) || 0,
        codigo_instalacao: parseFloat(reportData.idp2_comparacion_similitud?.similitud_documento_codigo_instalacao) || 0
      },
      dados_audio: {
        nome: parseFloat(reportData.idp2_comparacion_similitud?.similitud_audio_nome) || 0,
        cpf: parseFloat(reportData.idp2_comparacion_similitud?.similitud_audio_cpf) || 0,
        conta_contrato: parseFloat(reportData.idp2_comparacion_similitud?.similitud_audio_conta_contrato) || 0,
        codigo_instalacao: parseFloat(reportData.idp2_comparacion_similitud?.similitud_audio_codigo_da_instalacao) || 0
      }
    });
  }
}