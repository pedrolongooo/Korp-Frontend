import { Component, signal } from '@angular/core';
import { InventoryService } from '../../services/inventory.service';
import { ProductCreateUpdate } from '../../models/product.model';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { catchError, of } from 'rxjs';

@Component({
  selector: 'app-product-create',
  template: `
    <div class="container">
      <h2>Cadastro de Produto</h2>
      <form #productForm="ngForm" (ngSubmit)="onSubmit()">
        <label>SKU: <input [(ngModel)]="product.sku" name="sku" required /></label>
        <label>Nome: <input [(ngModel)]="product.name" name="name" required /></label>
        <label
          >Preço: <input [(ngModel)]="product.price" name="price" type="number" required min="0"
        /></label>
        <label
          >Estoque Inicial:
          <input [(ngModel)]="product.qtyOnHand" name="qtyOnHand" type="number" required min="0"
        /></label>
        <button type="submit" [disabled]="!productForm.form.valid">Cadastrar</button>
      </form>

      <p *ngIf="message()" [ngClass]="{ success: !isError(), error: isError() }">{{ message() }}</p>
    </div>
  `,
  standalone: true,
  imports: [FormsModule, CommonModule],
})
export class ProductCreateComponent {
  product: ProductCreateUpdate = { sku: '', name: '', price: 0, qtyOnHand: 0 };

  message = signal<string | null>(null);
  isError = signal<boolean>(false);

  constructor(private inventoryService: InventoryService) {}

  onSubmit(): void {
    this.message.set('Cadastrando...');
    this.isError.set(false);

    this.inventoryService
      .createProduct(this.product)
      .pipe(
        catchError((err) => {
          const detail = err.error?.detail || 'Falha na comunicação com o serviço de Inventário.';

          this.message.set(`Erro ao cadastrar: ${detail}`);
          this.isError.set(true);

          console.error('Erro de API:', err);
          return of(null);
        })
      )
      .subscribe((response) => {
        if (response) {
          this.message.set(`Produto '${response.name}' cadastrado com sucesso! ID: ${response.id}`);
          this.product = { sku: '', name: '', price: 0, qtyOnHand: 0 };
          this.isError.set(false);
        }
      });
  }
}
