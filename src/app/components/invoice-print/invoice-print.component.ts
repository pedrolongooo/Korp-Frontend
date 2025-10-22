import { Product } from '../../models/product.model';
import { Component, OnInit, signal } from '@angular/core';
import { BillingService } from '../../services/billing.service';
import { InventoryService } from '../../services/inventory.service';
import { InvoiceCreate, PrintResult, InvoiceLineCreate } from '../../models/invoice.model';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { catchError, of } from 'rxjs';

@Component({
  selector: 'app-invoice-print',
  template: `
    <div class="container">
      <h2>Imprimir Nota Fiscal (Orquestrador)</h2>

      <form (ngSubmit)="printInvoice()">
        <label>
          Cliente ID:
          <input [(ngModel)]="invoice.customerId" name="customerId" required />
        </label>

        <h3>Itens da Nota</h3>
        <table>
          <thead>
            <tr>
              <th>Produto</th>
              <th>Preço Unitário</th>
              <th>Quantidade</th>
              <th>Ação</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let item of invoice.items; let i = index">
              <td>
                <select
                  [(ngModel)]="item.productId"
                  name="productId{{ i }}"
                  (change)="updateItemPrice(item)"
                  required
                >
                  <option [value]="''" disabled>Selecione um Produto</option>
                  <option *ngFor="let p of products()" [value]="p.id">
                    {{ p.name }} (Saldo: {{ p.qtyOnHand }})
                  </option>
                </select>
              </td>
              <td>
                <input
                  [(ngModel)]="item.unitPrice"
                  name="price{{ i }}"
                  type="number"
                  step="0.01"
                  required
                />
              </td>
              <td>
                <input [(ngModel)]="item.qty" name="qty{{ i }}" type="number" required min="1" />
              </td>
              <td>
                <button type="button" (click)="removeItem(i)">Remover</button>
              </td>
            </tr>
          </tbody>
        </table>

        <button type="button" (click)="addItem()">+ Adicionar Item</button>

        <p class="total">
          Total Estimado: <strong>{{ calculateTotal() | currency : 'BRL' }}</strong>
        </p>

        <button type="submit" [disabled]="invoice.items.length === 0 || processing()">
          {{ processing() ? 'Processando...' : 'Gerar e Imprimir NF' }}
        </button>
      </form>

      <div
        *ngIf="result()"
        class="feedback-box"
        [ngClass]="{ success: result()!.status === 'CLOSED', error: result()!.status !== 'CLOSED' }"
      >
        <h3>Resultado da Impressão</h3>
        <p><strong>Status Final:</strong> {{ result()!.status }}</p>
        <p>NF Número: {{ result()!.number }}</p>
        <p *ngIf="result()!.status === 'CLOSED'">
          Nota fiscal impressa e estoque baixado com sucesso!
        </p>
        <p *ngIf="result()!.status !== 'CLOSED' && result()!.status !== 'ERRO'">
          Houve uma falha em uma das etapas. O sistema tentou reverter o processo.
        </p>
      </div>

      <p *ngIf="errorMessage()" class="error-message">
        **ERRO DE PROCESSAMENTO:** {{ errorMessage() }}
      </p>
    </div>
  `,
  styles: [
    `
      .container {
        max-width: 800px;
        margin: 20px auto;
        padding: 20px;
        background: #fff;
        box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
        border-radius: 8px;
      }
      .feedback-box {
        margin-top: 20px;
        padding: 15px;
        border-radius: 5px;
      }
      .success {
        border: 2px solid green;
        background-color: #e6ffe6;
      }
      .error {
        border: 2px solid red;
        background-color: #ffe6e6;
      }
      .error-message {
        color: red;
        font-weight: bold;
        margin-top: 20px;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 15px;
      }
      th,
      td {
        padding: 8px;
        text-align: left;
        border-bottom: 1px solid #ddd;
      }
      select,
      input[type='number'] {
        padding: 5px;
      }
      .total {
        margin-top: 15px;
        font-size: 1.1em;
      }
      button[type='button'] {
        background-color: #6c757d;
        color: white;
        padding: 8px 12px;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        margin-top: 10px;
        display: inline-block;
      }
      button[type='submit'] {
        background-color: #007bff;
        color: white;
        padding: 10px 15px;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-size: 1em;
        margin-top: 20px;
      }
      button[type='submit']:disabled {
        background-color: #ccc;
        cursor: not-allowed;
      }
    `,
  ],
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe],
})
export class InvoicePrintComponent implements OnInit {
  invoice: InvoiceCreate = { customerId: 'CUST-001', items: [] };

  products = signal<Product[]>([]);
  result = signal<PrintResult | null>(null);
  errorMessage = signal<string | null>(null);
  processing = signal<boolean>(false);

  constructor(private billingService: BillingService, private inventoryService: InventoryService) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.inventoryService.getAllProducts().subscribe((data) => {
      this.products.set(data);
    });
  }

  addItem(): void {
    this.invoice.items.push({ productId: '', qty: 1, unitPrice: 0 });

    this.invoice.items = [...this.invoice.items];
  }

  removeItem(index: number): void {
    this.invoice.items.splice(index, 1);
    this.invoice.items = [...this.invoice.items];
  }

  updateItemPrice(item: InvoiceLineCreate): void {
    const selectedProduct = this.products().find((p) => p.id === item.productId);
    if (selectedProduct) {
      item.unitPrice = selectedProduct.price;
    }
  }

  calculateTotal(): number {
    return this.invoice.items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);
  }

  printInvoice(): void {
    this.result.set(null);
    this.errorMessage.set(null);
    this.processing.set(true);

    this.billingService
      .printInvoice(this.invoice)
      .pipe(
        catchError((err) => {
          let detail = 'Falha desconhecida no processamento da nota fiscal. Verifique os logs.';

          if (err.error && err.error.detail) {
            detail = err.error.detail;
          } else if (err.message) {
            detail = `Erro HTTP: ${err.message}`;
          }

          this.errorMessage.set(detail);
          this.result.set({
            invoiceId: 'N/A',
            number: 'N/A',
            status: 'ERRO',
            reservationId: 'N/A',
          });

          console.error('Erro na Orquestração da NF:', err);
          this.processing.set(false);
          return of(null);
        })
      )
      .subscribe((res) => {
        if (res) {
          this.result.set(res);
          this.errorMessage.set(null);
          this.loadProducts();
        }
        this.processing.set(false);
      });
  }
}
