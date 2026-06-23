import { Component, ViewChild, OnInit, signal } from '@angular/core';
import { DataGridDn2Component } from '../../components/data-grid-dn2/data-grid-dn2.component';
import { TabbedViewerDn2Component } from '../../components/tabbed-viewer-dn2/tabbed-viewer-dn2.component';
import { InfoPanelDn2Component } from '../../components/info-panel-dn2/info-panel-dn2.component';
import { EditableFormDn2Component } from '../../components/editable-form-dn2/editable-form-dn2.component';
import { SharedDataService } from '../../services/shared-data.service';
import { ReportService, ReportData } from '../../services/report.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dn2',
  imports: [DataGridDn2Component, TabbedViewerDn2Component, InfoPanelDn2Component, EditableFormDn2Component],
  template: `
    <div class="home-container">
      <div class="title-section" [style.visibility]="showColumns() ? 'visible' : 'hidden'">
        <!-- <div class="left-logo-container" [style.display]="showColumns() ? 'block' : 'none'"> -->
            <!-- <img src="/chubb-logo-small.png" alt="Chubb Logo" class="left-chubb-logo"> -->
          <!-- </div> -->
        <span class="proposta-label">Amostra</span>
        <h1 id="proposta_id">{{ selectedProposta() }}</h1>
      </div>
      <div class="content-layout">
        <div class="left-column">
          <div class="left-logo-container" [style.display]="showColumns() ? 'block' : 'none'">
            <img src="/cartao_todos-logo.png" alt="Cartao Todos Logo" class="left-chubb-logo">
          </div> 
          <app-data-grid-dn2 #dataGrid></app-data-grid-dn2>
          <button class="excel-download-btn" (click)="downloadExcel()" title="Baixar arquivo Excel">
            <svg class="download-icon" viewBox="0 0 24 24" fill="none">
              <path d="M12 16L7 11L8.4 9.6L11 12.2V4H13V12.2L15.6 9.6L17 11L12 16Z" fill="white"/>
              <path d="M5 20V18H19V20H5Z" fill="white"/>
            </svg>
          </button>
        </div>
        <div class="logo-container" [style.display]="showColumns() ? 'none' : 'flex'">
          <div class="logo-content">
            <img src="/cartao_todos-logo.png" alt="Cartao Todos Logo" class="cartao_todos-logo">
            <div class="stats-container">
              <div class="stats-title">Estatísticas das Amostras</div>
              <div class="stats-grid">
                <div class="stat-item">
                  <div class="stat-label">Total</div>
                  <div class="stat-value">{{ getProposalStats().total }}</div>
                </div>
                <div class="stat-item">
                  <div class="stat-label">0-25%</div>
                  <div class="stat-value">{{ getProposalStats().range0to25 }}</div>
                </div>
                <div class="stat-item">
                  <div class="stat-label">25-50%</div>
                  <div class="stat-value">{{ getProposalStats().range25to50 }}</div>
                </div>
                <div class="stat-item">
                  <div class="stat-label">50-75%</div>
                  <div class="stat-value">{{ getProposalStats().range50to75 }}</div>
                </div>
                <div class="stat-item">
                  <div class="stat-label">75-100%</div>
                  <div class="stat-value">{{ getProposalStats().range75to100 }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="middle-column" [style.display]="showColumns() ? 'flex' : 'none'">
          <div class="info-row">
            <app-info-panel-dn2></app-info-panel-dn2>
            <div class="accuracy-label">
              <div class="accuracy-title">Acurácia</div>
              <div class="accuracy-value" [class.blink]="accuracyBlink()">{{ Math.round(selectedAccuracy()) }}%</div>
            </div>
          </div>
          <app-tabbed-viewer-dn2></app-tabbed-viewer-dn2>
        </div>
        <div class="right-column" [style.display]="showColumns() ? 'block' : 'none'">
          <app-editable-form-dn2 #editableForm></app-editable-form-dn2>
        </div>
      </div>
      <div class="floating-buttons" [style.display]="showColumns() ? 'flex' : 'none'">
        <button class="action-button save-btn" (click)="saveData()" title="Guardar">✓</button>
        <button class="action-button cancel-btn" (click)="cancelData()" title="Cancelar">✕</button>
      </div>
      
      <div class="modal-overlay" [style.display]="showModal() ? 'flex' : 'none'" (click)="closeModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Sucesso!</h3>
          </div>
          <div class="modal-body">
            <p>Dados salvos com sucesso!</p>
          </div>
          <div class="modal-footer">
            <button class="modal-btn" (click)="closeModal()">OK</button>
          </div>
        </div>
      </div>
      
      <div class="modal-overlay" [style.display]="showConfirmModal() ? 'flex' : 'none'" (click)="closeConfirmModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Confirmação</h3>
          </div>
          <div class="modal-body">
            <p>Tem certeza de que deseja salvar as alterações?</p>
          </div>
          <div class="modal-footer">
            <button class="modal-btn-secondary" (click)="closeConfirmModal()">Cancelar</button>
            <button class="modal-btn" (click)="confirmSave()">Salvar</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .home-container {
      padding: 20px;
    }
    
    .title-section {
      margin-bottom: 20px;
    }
    
    .proposta-label {
      font-size: 12px;
      color: #666;
      display: block;
      margin-bottom: 2px;
    }
    
    h1 {
      margin: 0;
      color: #757575;
      font-size: 14px;
    }
    
    .content-layout {
      display: flex;
      gap: 10px;
      align-items: flex-start;
      height: calc(100vh - 120px);
    }
    
    .left-column {
      width: 200px;
      flex-shrink: 0;
      height: 100%;
      padding-right: 10px;
    }
    
    .middle-column {
      display: flex;
      flex-direction: column;
      gap: 10px;
      flex: 2;
      margin-top: 20px;
    }
    
    .info-row {
      display: flex;
      gap: 10px;
      align-items: center;
    }
    
    app-info-panel-dn2 {
      flex: 1;
    }
    
    .accuracy-label {
      width: 150px;
      height: 120px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      border: 1px solid #00A443;
      border-radius: 4px;
      background: white;
      box-sizing: border-box;
      margin-top: -90px;
      padding: 30px;
      margin-left: auto;
    }
    
    .accuracy-title {
      font-size: 14px;
      font-weight: bold;
      color: #333;
      margin-bottom: 5px;
      color: #00A443;
    }
    
    .accuracy-value {
      font-size: 48px;
      font-weight: bold;
      color: #00A443;
    }
    
    .right-column {
      width: 380px;
      flex-shrink: 0;
      margin-top: 20px;
    }
    
    .floating-buttons {
      position: fixed;
      top: 70px;
      right: 20px;
      display: flex;
      gap: 10px;
      z-index: 1003;
    }
    
    .action-button {
      width: 50px;
      height: 50px;
      border: none;
      border-radius: 50%;
      font-size: 20px;
      font-weight: bold;
      color: white;
      cursor: pointer;
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .save-btn {
      background: #00A443;
    }
    
    .save-btn:hover {
      background: #008a37;
      transform: scale(1.1);
    }
    
    .cancel-btn {
      background: #dc3545;
    }
    
    .cancel-btn:hover {
      background: #c82333;
      transform: scale(1.1);
    }
    
    .logo-container {
      display: flex;
      align-items: center;
      justify-content: center;
      flex: 1;
    }
    
    .logo-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 30px;
    }
    
    .cartao_todos-logo {
      max-width: 500px;
      height: auto;
      margin-top: 100px;
    }
    
    .stats-container {
      background: white;
      border: 1px solid #00A443;
      border-radius: 8px;
      padding: 20px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }
    
    .stats-title {
      font-size: 18px;
      font-weight: bold;
      color: #00A443;
      text-align: center;
      margin-bottom: 15px;
    }
    
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 15px;
    }
    
    .stat-item {
      text-align: center;
    }
    
    .stat-label {
      font-size: 12px;
      color: #666;
      margin-bottom: 5px;
    }
    
    .stat-value {
      font-size: 24px;
      font-weight: bold;
      color: #00A443;
    }
    
    .right-logo-container {
      text-align: center;
      margin-bottom: 10px;
    }
    
    .left-logo-container {
      text-align: center;
      margin-bottom: 10px;
    }
    
    .left-chubb-logo {
      max-width: 150px;
      height: auto;
    }
    
    .excel-download-btn {
      width: 35px;
      height: 35px;
      background: #00A443;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      margin-top: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s ease;
      padding: 8px;
    }
    
    .excel-download-btn:hover {
      background: #008a37;
      transform: scale(1.05);
    }
    
    .download-icon {
      width: 24px;
      height: 24px;
      fill: white;
    }
    
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2000;
    }
    
    .modal-content {
      background: white;
      border-radius: 8px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
      max-width: 400px;
      width: 90%;
    }
    
    .modal-header {
      padding: 20px 20px 10px;
      border-bottom: 1px solid #eee;
    }
    
    .modal-header h3 {
      margin: 0;
      color: #00A443;
    }
    
    .modal-body {
      padding: 20px;
    }
    
    .modal-body p {
      margin: 0;
      color: #333;
    }
    
    .modal-footer {
      padding: 10px 20px 20px;
      text-align: right;
    }
    
    .modal-btn {
      background: #00A443;
      color: white;
      border: none;
      padding: 10px 20px;
      border-radius: 4px;
      cursor: pointer;
      font-weight: bold;
    }
    
    .modal-btn:hover {
      background: #008a37;
    }
    
    .modal-footer {
      display: flex;
      gap: 10px;
      justify-content: flex-end;
    }
    
    .modal-btn-secondary {
      background: #6c757d;
      color: white;
      border: none;
      padding: 10px 20px;
      border-radius: 4px;
      cursor: pointer;
      font-weight: bold;
    }
    
    .modal-btn-secondary:hover {
      background: #5a6268;
    }
    
    .accuracy-value.blink {
      animation: blink 1s ease-in-out;
    }
    
    @keyframes blink {
      0%, 50%, 100% { opacity: 1; }
      25%, 75% { opacity: 0.3; }
    }
  `]
})
export class Dn2Component implements OnInit {
  Math = Math;
  selectedProposta;
  selectedAccuracy;
  showColumns;
  showModal = signal(false);
  showConfirmModal = signal(false);
  accuracyBlink = signal(false);
  previousAccuracy: number = 0;
  newAccuracy: number = 0;
  @ViewChild('editableForm') editableForm!: EditableFormDn2Component;
  @ViewChild(DataGridDn2Component) dataGrid!: DataGridDn2Component;

  constructor(
    private sharedDataService: SharedDataService,
    private reportService: ReportService,
    private authService: AuthService
  ) {
    this.selectedProposta = this.sharedDataService.getSelectedProposta();
    this.selectedAccuracy = this.sharedDataService.getSelectedAccuracy();
    this.showColumns = this.sharedDataService.getColumnsVisible();
    this.previousAccuracy = this.selectedAccuracy();
  }

  ngOnInit() {
    this.sharedDataService.hideColumns();
    this.authService.getSignedCookies().subscribe({
      next: () => console.log('Cookies generadas al cargar la página'),
      error: (error) => console.error('Error generando cookies:', error)
    });
  }

  saveData() {
    this.showConfirmModal.set(true);
  }
  
  confirmSave() {
    this.showConfirmModal.set(false);
    this.previousAccuracy = Math.round(this.selectedAccuracy());
    
    console.log('Guardando datos...');
    
    const formData = this.editableForm.propuesta();
    const reportData = {
      dados_documento: formData.dados_documento,
      dados_audio: formData.dados_audio,
      similitud: this.editableForm.similitud(),
      informe: {
        nome: formData.dados_documento.nome,
        cpf: formData.dados_documento.cpf,
        conta_contrato: formData.dados_documento.conta_contrato,
        codigo_instalacao: formData.dados_documento.codigo_instalacao,
        proposta: formData.numero_propuesta
      }
    };
    
    this.reportService.saveDn2Report(formData.numero_propuesta, reportData).subscribe({
      next: (response) => {
        console.log('Datos guardados exitosamente', response);
        this.reportService.getDn2ReportByTranscription(formData.numero_propuesta).subscribe({
          next: (refreshedData) => {
            this.sharedDataService.setReportData(refreshedData);
            const newAccuracy = (refreshedData as any).idp2_comparacion_similitud?.similitud_promedio || 0;
            this.sharedDataService.updateSelectedAccuracy(newAccuracy * 100);
            this.dataGrid.updateSelectedRowAccuracy(newAccuracy * 100);
            this.newAccuracy = Math.round(newAccuracy * 100);
            this.showModal.set(true);
          },
          error: (error) => console.error('Error refreshing data:', error)
        });
      },
      error: (error) => {
        console.error('Error al guardar datos:', error);
        alert('Erro ao salvar dados');
      }
    });
  }
  
  cancelData() {
    console.log('Cancelando cambios...');
    this.sharedDataService.hideColumns();
  }
  
  closeModal() {
    this.showModal.set(false);
    if (Math.round(this.newAccuracy) !== Math.round(this.previousAccuracy)) {
      this.triggerAccuracyBlink();
    }
  }
  
  closeConfirmModal() {
    this.showConfirmModal.set(false);
  }
  
  triggerAccuracyBlink() {
    this.accuracyBlink.set(true);
    setTimeout(() => this.accuracyBlink.set(false), 1000);
  }
  
  downloadExcel() {
    this.reportService.downloadDn2Excel().subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'idp2_excel.xlsx';
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: (error) => {
        console.error('Error downloading Excel:', error);
        alert('Erro ao baixar Excel');
      }
    });
  }
  
  getProposalStats() {
    const data = this.dataGrid?.data() || [];
    const total = data.length;
    const range0to25 = data.filter(item => {
      const percentage = (item.similitud_promedio || 0) * 100;
      return percentage >= 0 && percentage < 25;
    }).length;
    const range25to50 = data.filter(item => {
      const percentage = (item.similitud_promedio || 0) * 100;
      return percentage >= 25 && percentage < 50;
    }).length;
    const range50to75 = data.filter(item => {
      const percentage = (item.similitud_promedio || 0) * 100;
      return percentage >= 50 && percentage < 75;
    }).length;
    const range75to100 = data.filter(item => {
      const percentage = (item.similitud_promedio || 0) * 100;
      return percentage >= 75 && percentage <= 100;
    }).length;
    
    return {
      total,
      range0to25,
      range25to50,
      range50to75,
      range75to100
    };
  }
}