export type InvoiceStatus = 'OPEN' | 'CLOSED' | 'FAILED';

export interface InvoiceLine {
  id: string;
  productId: string;
  qty: number;
  unitPrice: number;
}

export interface Invoice {
  id: string;
  number: string;
  status: InvoiceStatus;
  total: number;
  lines: InvoiceLine[];
}

export interface InvoiceLineCreate {
  productId: string;
  qty: number;
  unitPrice: number;
}

export interface InvoiceCreate {
  customerId: string;
  items: InvoiceLineCreate[];
}

export interface PrintResult {
  invoiceId: string;
  number: string;
  status: string;
  reservationId: string;
}
