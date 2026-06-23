import { Component, output } from '@angular/core';

@Component({
  selector: 'app-banner',
  template: `
    <div class="banner">
      <button class="menu-btn" (click)="onMenuClick()">
        <span class="menu-icon">☰</span>
      </button>
      <div class="logo-container">
        <img src="logo.svg" alt="Logo" class="logo">
        <span class="logo-text">GenAI - Verificação de Dados</span>
      </div>
    </div>
  `,
  styles: [`
    .banner {
      height: 40px;
      background-color: white;
      display: flex;
      align-items: center;
      padding: 6px 16px 6px 16px;
      box-shadow: 0 5px 3px rgba(0, 0, 0, 0.1);
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 1000;
      width: calc(100% - 32px);
    }
    
    .logo-container {
      height: 100%;
      display: flex;
      align-items: center;
    }
    
    .logo {
      height: 64px;
      margin-left: 16px;
    }
    
    .logo-text {
      margin-left: 12px;
      font-size: 32px;
      color: #00A443;
      font-family: Arial, sans-serif;
    }
    
    .menu-btn {
      background: none;
      border: none;
      padding: 8px;
      cursor: pointer;
    }
    
    .menu-icon {
      font-size: 18px;
      color: #333;
    }
  `]
})
export class BannerComponent {
  menuClick = output<void>();
  
  onMenuClick() {
    this.menuClick.emit();
  }
}