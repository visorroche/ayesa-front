import { Component } from '@angular/core';

@Component({
  selector: 'app-inicio',
  template: `
    <div class="inicio-container">
      <img src="/logo.svg" alt="Logo" class="logo">
    </div>
  `,
  styles: [`
    .inicio-container {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100vh;
      width: 100%;
    }
    
    .logo {
      max-width: 500px;
      height: auto;
    }
  `]
})
export class InicioComponent {
}