import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SharedDataService } from '../../services/shared-data.service';

@Component({
  selector: 'app-navigation-drawer',
  imports: [CommonModule],
  template: `
    <div class="sidebar" [class.expanded]="isOpen()">
      <nav class="sidebar-content">
        <a (click)="navigateTo('home')" class="menu-item">
          <span class="icon">⌂</span>
          <span class="label">Início</span>
        </a>
        <a (click)="navigateTo(pc.route)" class="menu-item" *ngFor="let pc of pcItems">
          <span class="icon-circle">{{ pc.text }}</span>
          <span class="label">{{ pc.label }}</span>
        </a>
        <a href="#" class="menu-item">
          <img src="/folder.png" alt="Folder" class="folder-image">
          <span class="label">Arquivos</span>
        </a>
      </nav>
    </div>
  `,
  styles: [`
    .sidebar {
      position: fixed;
      top: 40px;
      left: 0;
      width: 60px;
      height: calc(100vh - 40px);
      background: #00A443;
      transition: width 0.3s ease;
      z-index: 999;
      overflow: hidden;
    }
    
    .sidebar.expanded {
      width: 250px;
    }
    
    .sidebar-content {
      padding: 16px 0;
    }
    
    .menu-item {
      display: flex;
      align-items: center;
      padding: 16px;
      text-decoration: none;
      color: white;
      transition: background-color 0.2s ease;
      cursor: pointer;
    }
    
    .menu-item:hover {
      background-color: rgba(255, 255, 255, 0.1);
    }
    
    .icon {
      font-size: 25px;
      width: 28px;
      text-align: center;
      flex-shrink: 0;
      color: white;
      margin-left: 1px;
    }
    
    .icon-circle {
      font-size: 12px;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: 2px solid white;
      background: #00A443;
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
      flex-shrink: 0;
    }
    
    .folder-icon-new {
      width: 17px;
      height: 14px;
      border: 2px solid white;
      border-top: none;
      position: relative;
      flex-shrink: 0;
      margin: 0 4px;
      font-size: 20px;
    }
    
    .folder-icon-new::before {
      content: '';
      position: absolute;
      top: -6px;
      left: -2px;
      width: 10px;
      height: 4px;
      border: 2px solid white;
      border-bottom: 2px solid white;
      border-right: none;
    }
    
    .folder-icon-new::after {
      content: '';
      position: absolute;
      top: -4px;
      left: 8px;
      width: 7px;
      height: 2px;
      border: 2px solid white;
      border-bottom: none;
    }
    
    .label {
      margin-left: 16px;
      opacity: 0;
      transition: opacity 0.3s ease;
      white-space: nowrap;
    }
    
    .sidebar.expanded .label {
      opacity: 1;
    }
    
    .folder-image {
      width: 25px;
      height: 25px;
      flex-shrink: 0;
      filter: brightness(0) invert(1);
      margin-left: 2px
    }
  `]
})
export class NavigationDrawerComponent {
  isOpen = signal(false);
  
  constructor(private router: Router, private sharedDataService: SharedDataService) {}
  
  pcItems = [
    { text: 'DN1', label: 'CHUBB', route: 'dn1' },
    { text: 'DN2', label: 'Cartão de Todos', route: 'dn2' },
    { text: 'DN3', label: 'CREFAZ', route: '' },
    { text: 'DN4', label: 'LGW', route: '' },
    { text: 'DN5', label: 'APAE', route: '' },
    { text: 'DN6', label: 'Pastoral da Criança', route: '' },
  ];
  
  open() {
    this.isOpen.set(true);
  }
  
  close() {
    this.isOpen.set(false);
  }
  
  toggle() {
    this.isOpen.set(!this.isOpen());
  }
  
  navigateTo(route: string) {
    this.sharedDataService.hideColumns();
    this.router.navigate([route]);
    this.close();
  }
}