import { Component, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { FormsModule } from '@angular/forms';
import { ReportService } from '../../services/report.service';
import { SharedDataService } from '../../services/shared-data.service';

interface DataItem {
  id_transcripcion: string;
  similitud_promedio: number;
}

@Component({
  selector: 'app-data-grid-dn2',
  imports: [CommonModule, ScrollingModule, FormsModule],
  template: `
    <div class="grid-container">
      <div class="grid-header">
        <div class="header-cell sortable" (click)="sort('id_transcripcion')">
           Amostra <span class="sort-indicator">{{ getSortIndicator('id_transcripcion') }}</span>
        </div>
        <div class="header-cell sortable accuracy-header" (click)="sort('similitud_promedio')">
          Acurácia <span class="sort-indicator">{{ getSortIndicator('similitud_promedio') }}</span>
        </div>
      </div>
      <div class="filter-row">
        <input [ngModel]="transcriptionFilter()" (ngModelChange)="transcriptionFilter.set($event)" placeholder="Filtrar..." class="filter-input">
        <input [ngModel]="accuracyFilter()" (ngModelChange)="accuracyFilter.set($event)" placeholder="Filtrar..." class="filter-input accuracy-filter">
      </div>
      <cdk-virtual-scroll-viewport itemSize="50" class="grid-viewport">
        <div *cdkVirtualFor="let item of sortedAndFilteredData(); let i = index" 
             class="grid-row" 
             [class.selected]="isSelected(item)"
             (click)="selectRow(item)">
          <div class="grid-cell">{{ item.id_transcripcion }}</div>
          <div class="grid-cell accuracy-cell" [style.background-color]="getAccuracyColor(item.similitud_promedio * 100)">{{ Math.round((item.similitud_promedio || 0) * 100) }}%</div>
        </div>
      </cdk-virtual-scroll-viewport>
    </div>
  `,
  styles: [`
    .grid-container {
      height: 525px;
      width: 200px;
      border: 1px solid #00A443;
      border-radius: 4px;
      overflow: hidden;
    }
    
    .grid-header {
      display: grid;
      grid-template-columns: 100px 100px;
      background: #00A443;
      border-bottom: 1px solid #00A443;
    }
    
    .header-cell {
      padding: 12px;
      font-weight: bold;
      border-right: 1px solid #00A443;
      color: white;
    }
    
    .sortable {
      cursor: pointer;
      user-select: none;
    }
    
    .sortable:hover {
      background: #008a37;
    }
    
    .sort-indicator {
      font-size: 10px;
      margin-left: 4px;
    }
    
    .filter-row {
      display: grid;
      grid-template-columns: 100px 100px;
      background: #f9f9f9;
      border-bottom: 1px solid #00A443;
    }
    
    .filter-input {
      padding: 6px;
      border: none;
      border-right: 1px solid #00A443;
      font-size: 11px;
      background: transparent;
    }
    
    .filter-input:focus {
      outline: none;
      background: white;
    }
    
    .grid-viewport {
      height: calc(100% - 81px);
    }
    
    .grid-row {
      display: grid;
      grid-template-columns: 100px 100px;
      border-bottom: 1px solid #eee;
      font-size: 12px;
      cursor: pointer;
    }
    
    .grid-row:hover {
      background-color: #f0f8ff;
    }
    
    .grid-row.selected {
      background-color: #e6f3ff;
      border-left: 3px solid #00A443;
    }
    
    .grid-row.selected .accuracy-cell {
      filter: brightness(0.9);
    }
    
    .grid-cell {
      padding: 12px;
      border-right: 1px solid #00A443;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    
    .accuracy-cell {
      text-align: center;
      border-right: none;
    }
    
    .accuracy-header {
      border-right: none;
    }
    
    .accuracy-filter {
      border-right: none;
    }
  `]
})
export class DataGridDn2Component implements OnInit {
  Math = Math;
  transcriptionFilter = signal('');
  accuracyFilter = signal('');
  sortColumn = signal<keyof DataItem | null>(null);
  sortDirection = signal<'asc' | 'desc'>('asc');
  selectedItem = signal<DataItem | null>(null);
  data = signal<DataItem[]>([]);

  constructor(
    private reportService: ReportService,
    private sharedDataService: SharedDataService
  ) {}

  ngOnInit() {
    this.loadGridData();
  }

  private loadGridData() {
    this.reportService.getDn2GridData().subscribe({
      next: (data) => {
        this.data.set(data);
      },
      error: (error) => {
        console.error('Error loading DN2 grid data:', error);
        // Fallback to mock data if backend fails
        const mockData = [
          { id_transcripcion: 'TDT001', similitud_promedio: 85.5 },
          { id_transcripcion: 'TDT002', similitud_promedio: 92.3 },
          { id_transcripcion: 'TDT003', similitud_promedio: 78.9 }
        ];
        this.data.set(mockData);
      }
    });
  }

  filteredData = computed(() => {
    return this.data().filter(item => {
      const transcriptionMatch = item.id_transcripcion.toLowerCase().includes(this.transcriptionFilter().toLowerCase());
      const accuracyMatch = item.similitud_promedio.toString().includes(this.accuracyFilter());
      return transcriptionMatch && accuracyMatch;
    });
  });
  
  sortedAndFilteredData = computed(() => {
    const filtered = this.filteredData();
    const column = this.sortColumn();
    const direction = this.sortDirection();
    
    if (!column) return filtered;
    
    return [...filtered].sort((a, b) => {
      const aVal = a[column];
      const bVal = b[column];
      
      let comparison = 0;
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        comparison = aVal.localeCompare(bVal);
      } else {
        comparison = (aVal as number) - (bVal as number);
      }
      
      return direction === 'asc' ? comparison : -comparison;
    });
  });
  
  sort(column: keyof DataItem) {
    if (this.sortColumn() === column) {
      this.sortDirection.set(this.sortDirection() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortColumn.set(column);
      this.sortDirection.set('asc');
    }
  }
  
  getSortIndicator(column: keyof DataItem): string {
    if (this.sortColumn() !== column) return '';
    return this.sortDirection() === 'asc' ? '↑' : '↓';
  }
  
  selectRow(item: DataItem) {
    this.selectedItem.set(item);
    this.sharedDataService.updateSelectedProposta(item.id_transcripcion);
    this.sharedDataService.updateSelectedAccuracy((item.similitud_promedio || 0) * 100);
    this.sharedDataService.showColumns();
    
    // Cargar datos completos del reporte
    this.reportService.getDn2ReportByTranscription(item.id_transcripcion).subscribe({
      next: (reportData) => {
        this.sharedDataService.setReportData(reportData);
      },
      error: (error) => {
        console.error('Error loading DN2 report data:', error);
        // Fallback to mock data if backend fails
        const mockReportData = {
          id_transcripcion: item.id_transcripcion,
          idp2_documents: {
            nome: 'MARIA SILVA SANTOS',
            cpf: '123.456.789-00',
            conta_contrato: '987654321',
            codigo_instalacao: '12345678'
          },
          idp2_audios: {
            nome: 'MARIA SILVA SANTOS',
            cpf: '123.456.789-00', 
            conta_contrato: '987654321',
            codigo_da_instalacao: '12345678',
            verificacion: true
          },
          idp2_informes: {
            nome: 'MARIA SILVA SANTOS',
            cpf: '123.456.789-00',
            conta_contrato: '987654321',
            codigo_instalacao: '12345678'
          },
          idp2_comparacion_similitud: {
            similitud_documento_nome: 95.5,
            similitud_documento_cpf: 100.0,
            similitud_documento_conta_contrato: 88.2,
            similitud_documento_codigo_instalacao: 92.1,
            similitud_audio_nome: 89.3,
            similitud_audio_cpf: 94.7,
            similitud_audio_conta_contrato: 86.5,
            similitud_audio_codigo_da_instalacao: 90.8,
            similitud_promedio: item.similitud_promedio
          }
        };
        this.sharedDataService.setReportData(mockReportData);
      }
    });
  }

  isSelected(item: DataItem): boolean {
    const selected = this.selectedItem();
    return selected !== null && 
           selected.id_transcripcion === item.id_transcripcion && 
           selected.similitud_promedio === item.similitud_promedio;
  }
  
  updateSelectedRowAccuracy(newAccuracy: number) {
    const selected = this.selectedItem();
    if (selected) {
      const currentData = this.data();
      const updatedData = currentData.map(item => 
        item.id_transcripcion === selected.id_transcripcion && item.similitud_promedio === selected.similitud_promedio
          ? { ...item, similitud_promedio: newAccuracy / 100 }
          : item
      );
      this.data.set(updatedData);
      this.selectedItem.set({ ...selected, similitud_promedio: newAccuracy / 100 });
    }
  }
  
  getAccuracyColor(accuracy: number): string {
    const value = Math.max(0, Math.min(100, accuracy));
    
    if (value <= 50) {
      const ratio = value / 50;
      const r = Math.round(248 + (255 - 248) * ratio);
      const g = Math.round(105 + (235 - 105) * ratio);
      const b = Math.round(107 + (132 - 107) * ratio);
      return `rgb(${r}, ${g}, ${b})`;
    } else {
      const ratio = (value - 50) / 50;
      const r = Math.round(255 + (99 - 255) * ratio);
      const g = Math.round(235 + (190 - 235) * ratio);
      const b = Math.round(132 + (123 - 132) * ratio);
      return `rgb(${r}, ${g}, ${b})`;
    }
  }
}