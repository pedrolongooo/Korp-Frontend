import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product, ProductCreateUpdate } from '../models/product.model';

@Injectable({
  providedIn: 'root',
})
export class InventoryService {
  private apiUrl = '/inventory/products';

  constructor(private http: HttpClient) {}

  getAllProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.apiUrl);
  }

  createProduct(product: ProductCreateUpdate): Observable<Product> {
    return this.http.post<Product>(this.apiUrl, product);
  }
}
