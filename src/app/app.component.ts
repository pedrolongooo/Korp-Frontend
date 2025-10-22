import { Component, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,

  imports: [RouterOutlet, RouterLink, RouterLinkActive],

  template: `
    <nav class="navbar">
      <a routerLink="/products/create" routerLinkActive="active">Cadastro de Produto</a>
      <a routerLink="/invoices/print" routerLinkActive="active">Imprimir Nota Fiscal</a>
    </nav>
    <div class="content">
      <router-outlet></router-outlet>
    </div>
  `,
  styles: [
    `
      .navbar {
        background-color: #333;
        padding: 10px;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      }
      .navbar a {
        color: white;
        text-decoration: none;
        padding: 10px 15px;
        display: inline-block;
        border-radius: 4px;
        transition: background-color 0.3s;
      }
      .navbar a:hover,
      .navbar a.active {
        background-color: #575757;
      }
      .content {
        padding: 20px;
      }
    `,
  ],
})
export class AppComponent {
  protected readonly title = signal('nffrontend');
}
