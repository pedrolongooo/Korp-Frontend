export interface Product {
  id: string;
  sku: string;
  name: string;
  price: number;
  qtyOnHand: number;
}

export interface ProductCreateUpdate {
  sku: string;
  name: string;
  price: number;
  qtyOnHand: number;
}
