import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { Dn2Component } from './pages/dn2/dn2.component';
import { InicioComponent } from './pages/Inicio/inicio.component';

export const routes: Routes = [
  { path: '', component: InicioComponent },
  { path: 'dn1', component: HomeComponent },
  { path: 'dn2', component: Dn2Component },
  { path: '**', redirectTo: '' }
];
