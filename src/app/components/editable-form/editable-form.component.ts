import { Component, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SharedDataService } from '../../services/shared-data.service';
import { ReportService, ReportData } from '../../services/report.service';

@Component({
  selector: 'app-editable-form',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="editable-form">
      <h3>Dados Editáveis - {{ propuesta().numero_propuesta }}</h3>
      
      <div class="section">
        <h4>Dados Conta</h4>
        <div class="field-group">
          <label>Nome:</label>
          <input [(ngModel)]="propuesta().datos_conta.nome" class="form-input">
          <span class="similarity">{{ similitud().similitud_conta.nome }}%</span>
        </div>
        <div class="field-group">
          <label>Conta Contrato:</label>
          <input [(ngModel)]="propuesta().datos_conta.conta_contrato" class="form-input">
          <span class="similarity">{{ similitud().similitud_conta.conta_contrato }}%</span>
        </div>
      </div>

      <div class="section">
        <h4>Dados CPF</h4>
        <div class="field-group">
          <label>Nome:</label>
          <input [(ngModel)]="propuesta().datos_cpf.nome" class="form-input">
          <span class="similarity">{{ similitud().similitud_cpf.nome }}%</span>
        </div>
        <div class="field-group">
          <label>CPF:</label>
          <input [(ngModel)]="propuesta().datos_cpf.cpf" class="form-input">
          <span class="similarity">{{ similitud().similitud_cpf.cpf }}%</span>
        </div>
        <div class="field-group">
          <label>RG:</label>
          <input [(ngModel)]="propuesta().datos_cpf.rg" class="form-input">
          <span class="similarity">{{ similitud().similitud_cpf.rg }}%</span>
        </div>
        <div class="field-group">
          <label>Data Nascimento:</label>
          <input [(ngModel)]="propuesta().datos_cpf.data_de_nascimento" class="form-input">
          <span class="similarity">{{ similitud().similitud_cpf.data_de_nascimento }}%</span>
        </div>
      </div>

      <div class="section">
        <h4>Dados Proposta</h4>
        <div class="field-group">
          <label>Nome:</label>
          <input [(ngModel)]="propuesta().datos_propuesta.cliente" class="form-input">
          <span class="similarity">{{ similitud().similitud_propuesta.cliente }}%</span>
        </div>
        <div class="field-group">
          <label>CPF:</label>
          <input [(ngModel)]="propuesta().datos_propuesta.cpf" class="form-input">
          <span class="similarity">{{ similitud().similitud_propuesta.cpf }}%</span>
        </div>
        <div class="field-group">
          <label>Celular:</label>
          <input [(ngModel)]="propuesta().datos_propuesta.telefono_celular" class="form-input">
          <span class="similarity">{{ similitud().similitud_propuesta.telefono_celular }}%</span>
        </div>
        <div class="field-group">
          <label>Número da Sorte:</label>
          <input [(ngModel)]="propuesta().datos_propuesta.numero_da_sorte" class="form-input">
          <span class="similarity">{{ similitud().similitud_propuesta.numero_da_sorte }}%</span>
        </div>
        <div class="field-group">
          <label>Data Nascimento:</label>
          <input [(ngModel)]="propuesta().datos_propuesta.data_de_nascimento" class="form-input">
          <span class="similarity">{{ similitud().similitud_propuesta.data_de_nascimento }}%</span>
        </div>
        <div class="field-group">
          <label>Conta Contrato:</label>
          <input [(ngModel)]="propuesta().datos_propuesta.conta_contrato" class="form-input">
          <span class="similarity">{{ similitud().similitud_propuesta.conta_contrato }}%</span>
        </div>
        <div class="field-group">
          <label>Número da Proposta:</label>
          <input [(ngModel)]="propuesta().datos_propuesta.numero_da_proposta" class="form-input">
          <span class="similarity">{{ similitud().similitud_propuesta.numero_da_proposta }}%</span>
        </div>
      </div>

      <div class="section">
        <h4>Verificação de Assinatura</h4>
        <div class="field-group">
          <label>São Iguais:</label>
          <input type="checkbox" [(ngModel)]="propuesta().verificacion_firma.son_iguales" class="form-checkbox">
          <span class="similarity">{{ propuesta().verificacion_firma.coincidencia * 100 }}%</span>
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
    
    .save-section {
      margin-top: 15px;
      text-align: center;
    }
    
    .save-button {
      background: #00A443;
      color: white;
      border: none;
      padding: 8px 16px;
      border-radius: 4px;
      cursor: pointer;
      font-size: 12px;
      font-weight: bold;
    }
    
    .save-button:hover {
      background: #008a37;
    }
  `]
})
export class EditableFormComponent {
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
    datos_conta: {
      nome: "JORGE HUMBERTO FERREIRA",
      conta_contrato: "0209589337"
    },
    datos_cpf: {
      nome: "JORGE HUMBERTO FERREIRA",
      data_de_nascimento: "23-04-1962",
      cpf: "254.317.305-68",
      rg: "01.879.967-17"
    },
    datos_propuesta: {
      conta_contrato: "0209569337",
      numero_da_sorte: "083470",
      numero_da_proposta: "CBRS002016",
      cliente: "JONGE HUMBERTO EENEELRA",
      cpf: "25421730568",
      data_de_nascimento: "",
      telefono_celular: "75988143473"
    },
    verificacion_firma: {
      son_iguales: true,
      coincidencia: 0.85
    }
  });

  similitud = signal({
    similitud_conta: {
      nome: 100.0,
      conta_contrato: 84.21
    },
    similitud_cpf: {
      nome: 100.0,
      cpf: 100.0,
      rg: 100.0,
      data_de_nascimento: 100.0
    },
    similitud_propuesta: {
      cpf: 90.91,
      data_de_nascimento: 0.0,
      conta_contrato: 94.74,
      telefono_celular: 95.65,
      numero_da_sorte: 90.91,
      numero_da_proposta: 100.0,
      cliente: 76.19
    }
  });

  private updateFormData(reportData: any) {
    this.propuesta.set({
      numero_propuesta: reportData.proposta || '',
      datos_conta: {
        nome: reportData.datos_conta_nome || '',
        conta_contrato: reportData.datos_conta_contrato || ''
      },
      datos_cpf: {
        nome: reportData.datos_cpf_nome || '',
        data_de_nascimento: reportData.datos_cpf_data_nascimento || '',
        cpf: reportData.datos_cpf_cpf || '',
        rg: reportData.datos_cpf_rg || ''
      },
      datos_propuesta: {
        conta_contrato: reportData.datos_propuesta_conta_contrato || '',
        numero_da_sorte: reportData.datos_propuesta_numero_sorte || '',
        numero_da_proposta: reportData.datos_propuesta_numero_proposta || '',
        cliente: reportData.datos_propuesta_cliente || '',
        cpf: reportData.datos_propuesta_cpf || '',
        data_de_nascimento: reportData.datos_propuesta_data_nascimento || '',
        telefono_celular: reportData.datos_propuesta_telefono_celular || ''
      },
      verificacion_firma: {
        son_iguales: reportData.son_iguales === 'true',
        coincidencia: parseFloat(reportData.coincidencia) || 0
      }
    });

    this.similitud.set({
      similitud_conta: {
        nome: parseFloat(reportData.similitud_conta_nome) || 0,
        conta_contrato: parseFloat(reportData.similitud_conta_conta_contrato) || 0
      },
      similitud_cpf: {
        nome: parseFloat(reportData.similitud_cpf_nome) || 0,
        cpf: parseFloat(reportData.similitud_cpf_cpf) || 0,
        rg: parseFloat(reportData.similitud_cpf_rg) || 0,
        data_de_nascimento: parseFloat(reportData.similitud_cpf_data_de_nascimento) || 0
      },
      similitud_propuesta: {
        cpf: parseFloat(reportData.similitud_propuesta_cpf) || 0,
        data_de_nascimento: parseFloat(reportData.similitud_propuesta_data_de_nascimento) || 0,
        conta_contrato: parseFloat(reportData.similitud_propuesta_conta_contrato) || 0,
        telefono_celular: parseFloat(reportData.similitud_propuesta_telefono_celular) || 0,
        numero_da_sorte: parseFloat(reportData.similitud_propuesta_numero_da_sorte) || 0,
        numero_da_proposta: parseFloat(reportData.similitud_propuesta_numero_da_proposta) || 0,
        cliente: parseFloat(reportData.similitud_propuesta_cliente) || 0
      }
    });
  }

  saveChanges() {
    if (!confirm('Tem certeza de que deseja salvar as alterações?')) {
      return;
    }
    
    const formData = this.propuesta();
    const reportData = {
      datos_conta: formData.datos_conta,
      datos_cpf: formData.datos_cpf,
      datos_propuesta: formData.datos_propuesta,
      verificacion_firma: formData.verificacion_firma,
      similitud: this.similitud(),
      informe: {
        nome: formData.datos_cpf.nome,
        cpf: formData.datos_cpf.cpf,
        rg: formData.datos_cpf.rg,
        data_nascimento: formData.datos_cpf.data_de_nascimento,
        celular: formData.datos_propuesta.telefono_celular,
        conta_contrato: formData.datos_conta.conta_contrato,
        sorte: formData.datos_propuesta.numero_da_sorte,
        proposta: formData.numero_propuesta
      }
    };

    this.reportService.saveReport(formData.numero_propuesta, reportData).subscribe({
      next: (response) => {
        console.log('Cambios guardados exitosamente', response);
        this.reportService.getReportByProposal(formData.numero_propuesta).subscribe({
          next: (refreshedData) => {
            this.sharedDataService.setReportData(refreshedData);
            this.sharedDataService.updateSelectedAccuracy((refreshedData as any).similitud_promedio || 0);
            alert('Dados salvos com sucesso!');
          },
          error: (error) => console.error('Error refreshing data:', error)
        });
      },
      error: (error) => {
        console.error('Error al guardar cambios:', error);
        alert('Erro ao salvar dados');
      }
    });
  }
}