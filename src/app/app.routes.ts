import { Routes } from '@angular/router';
import { ProductCreateComponent } from './components/product-create/product-create.component';
import { InvoicePrintComponent } from './components/invoice-print/invoice-print.component';

export const routes: Routes = [
  { path: 'products/create', component: ProductCreateComponent },
  { path: 'invoices/print', component: InvoicePrintComponent },
  { path: '', redirectTo: '/products/create', pathMatch: 'full' },
];
