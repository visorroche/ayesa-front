import { Component, signal, viewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BannerComponent } from './components/banner/banner.component';
import { NavigationDrawerComponent } from './components/navigation-drawer/navigation-drawer.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, BannerComponent, NavigationDrawerComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('idp-brasil-frontend');
  drawer = viewChild(NavigationDrawerComponent);
  
  onMenuClick() {
    this.drawer()?.toggle();
  }
}
