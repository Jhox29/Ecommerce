import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { environment } from '../../../environment/environment';


export interface ProductVariant {
  id: number;
  productId: number;
  color: string;
  size: string;
  stock: number;
  imageUrl: string;
  priceAdditional: number;
  createdAt: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  status: string;
  createdAt: string;
  variants: ProductVariant[];
}

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/products`;

  products = signal<Product[]>([]);
  selectedProduct = signal<Product | null>(null);
  loading = signal(false);

  findAll() {
    this.loading.set(true);
    return this.http.get<Product[]>(this.apiUrl).pipe(
      tap(products => {
        this.products.set(products);
        this.loading.set(false);
      })
    );
  }

  findById(id: number) {
    return this.http.get<Product>(`${this.apiUrl}/${id}`).pipe(
      tap(product => this.selectedProduct.set(product))
    );
  }

  create(dto: Partial<Product>) {
    return this.http.post<Product>(this.apiUrl, dto).pipe(
      tap(product => this.products.update(current => [product, ...current]))
    );
  }

  update(id: number, dto: Partial<Product>) {
    return this.http.patch<Product>(`${this.apiUrl}/${id}`, dto).pipe(
      tap(updated => this.products.update(current =>
        current.map(p => p.id === id ? updated : p)
      ))
    );
  }

  delete(id: number) {
    return this.http.delete(`${this.apiUrl}/${id}`).pipe(
      tap(() => this.products.update(current => current.filter(p => p.id !== id)))
    );
  }

  uploadImage(file: File) {
    const formData = new FormData();
    formData.append('image', file);
    return this.http.post<{ url: string }>(`${this.apiUrl}/upload-image`, formData);
  }

  createVariant(productId: number, dto: Partial<ProductVariant>) {
    return this.http.post<ProductVariant>(`${this.apiUrl}/${productId}/variants`, dto);
  }

  updateVariant(variantId: number, dto: Partial<ProductVariant>) {
    return this.http.patch<ProductVariant>(`${this.apiUrl}/variants/${variantId}`, dto);
  }

  deleteVariant(variantId: number) {
    return this.http.delete(`${this.apiUrl}/variants/${variantId}`);
  }
}