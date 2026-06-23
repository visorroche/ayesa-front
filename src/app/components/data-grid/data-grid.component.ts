import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { FormsModule } from '@angular/forms';
import { ReportService } from '../../services/report.service';
import { SharedDataService } from '../../services/shared-data.service';

interface DataItem {
  proposta: string;
  accuracy: number;
}

@Component({
  selector: 'app-data-grid',
  imports: [CommonModule, ScrollingModule, FormsModule],
  template: `
    <div class="grid-container">
      <div class="grid-header">
        <div class="header-cell sortable" (click)="sort('proposta')">
          Proposta <span class="sort-indicator">{{ getSortIndicator('proposta') }}</span>
        </div>
        <div class="header-cell sortable accuracy-header" (click)="sort('accuracy')">
          Acurácia <span class="sort-indicator">{{ getSortIndicator('accuracy') }}</span>
        </div>
      </div>
      <div class="filter-row">
        <input [ngModel]="propostaFilter()" (ngModelChange)="propostaFilter.set($event)" placeholder="Filtrar..." class="filter-input">
        <input [ngModel]="accuracyFilter()" (ngModelChange)="accuracyFilter.set($event)" placeholder="Filtrar..." class="filter-input accuracy-filter">
      </div>
      <cdk-virtual-scroll-viewport itemSize="50" class="grid-viewport">
        <div *cdkVirtualFor="let item of sortedAndFilteredData(); let i = index" 
             class="grid-row" 
             [class.selected]="isSelected(item)"
             (click)="selectRow(item)">
          <div class="grid-cell">{{ item.proposta }}</div>
          <div class="grid-cell accuracy-cell" [style.background-color]="getAccuracyColor(item.accuracy)">{{ item.accuracy }}%</div>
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
export class DataGridComponent {
  propostaFilter = signal('');
  accuracyFilter = signal('');
  sortColumn = signal<keyof DataItem | null>(null);
  sortDirection = signal<'asc' | 'desc'>('asc');
  selectedItem = signal<DataItem | null>(null);
  
  constructor(
    private reportService: ReportService,
    private sharedDataService: SharedDataService
  ) {
    this.loadGridData();
  }
  
  data = signal<DataItem[]>([]);
  
  filteredData = computed(() => {
    return this.data().filter(item => {
      const propostaMatch = item.proposta.toLowerCase().includes(this.propostaFilter().toLowerCase());
      const accuracyMatch = item.accuracy.toString().includes(this.accuracyFilter());
      return propostaMatch && accuracyMatch;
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
    this.sharedDataService.updateSelectedProposta(item.proposta);
    this.sharedDataService.updateSelectedAccuracy(item.accuracy);
    this.sharedDataService.showColumns();
    // Consultar datos del informe desde la base de datos
    this.fetchReportData(item.proposta);
  }
  
  private fetchReportData(proposalId: string) {
    console.log('Fetching report data for:', proposalId);
    this.reportService.getReportByProposal(proposalId).subscribe({
      next: (reportData) => {
        console.log('Report data received:', reportData);
        // Emitir evento o actualizar servicio compartido
        this.updateInfoPanel(reportData);
      },
      error: (error) => {
        console.error('Error fetching report data:', error);
      }
    });
  }
  
  private updateInfoPanel(reportData: any) {
    console.log('Updating info panel with:', reportData);
    this.sharedDataService.updateReportData(reportData);
  }
  
  isSelected(item: DataItem): boolean {
    const selected = this.selectedItem();
    return selected !== null && 
           selected.proposta === item.proposta && 
           selected.accuracy === item.accuracy;
  }
  
  updateSelectedRowAccuracy(newAccuracy: number) {
    const selected = this.selectedItem();
    if (selected) {
      const currentData = this.data();
      const updatedData = currentData.map(item => 
        item.proposta === selected.proposta && item.accuracy === selected.accuracy
          ? { ...item, accuracy: Math.round(newAccuracy) }
          : item
      );
      this.data.set(updatedData);
      this.selectedItem.set({ ...selected, accuracy: Math.round(newAccuracy) });
    }
  }

  getAccuracyColor(accuracy: number): string {
    // Clamp value between 0 and 100
    const value = Math.max(0, Math.min(100, accuracy));
    
    if (value <= 50) {
      // Interpolate between red (#F8696B) and yellow (#FFEB84)
      const ratio = value / 50;
      const r = Math.round(248 + (255 - 248) * ratio);
      const g = Math.round(105 + (235 - 105) * ratio);
      const b = Math.round(107 + (132 - 107) * ratio);
      return `rgb(${r}, ${g}, ${b})`;
    } else {
      // Interpolate between yellow (#FFEB84) and green (#63BE7B)
      const ratio = (value - 50) / 50;
      const r = Math.round(255 + (99 - 255) * ratio);
      const g = Math.round(235 + (190 - 235) * ratio);
      const b = Math.round(132 + (123 - 132) * ratio);
      return `rgb(${r}, ${g}, ${b})`;
    }
  }

  private loadGridData() {
    this.reportService.getGridData().subscribe({
      next: (gridData) => {
        const formattedData = gridData.map(item => ({
          proposta: item.proposta,
          accuracy: Math.round(item.accuracy || 0)
        }));
        this.data.set(formattedData);
      },
      error: (error) => {
        console.error('Error loading grid data:', error);
      }
    });
  }
}