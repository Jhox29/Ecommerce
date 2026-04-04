import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { environment } from '../../../environment/environment';


export interface CartItem {
  id: number;
  cartId: number;
  productVariantId: number;
  productVariant: any;
  quantity: number;
  unitPrice: number;
  reservedAt: string;
}

export interface Cart {
  id: number;
  userId: number;
  status: string;
  expiresAt: string;
  items: CartItem[];
}

@Injectable({ providedIn: 'root' })
export class CartApiService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/cart`;

  cart = signal<Cart | null>(null);
  itemCount = computed(() => this.cart()?.items?.length ?? 0);
  total = computed(() =>
    this.cart()?.items?.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0) ?? 0
  );

  loadCart() {
    return this.http.get<Cart>(this.apiUrl).pipe(
      tap(cart => this.cart.set(cart))
    );
  }

  addItem(productVariantId: number, quantity: number) {
    return this.http.post<Cart>(`${this.apiUrl}/items`, { productVariantId, quantity }).pipe(
      tap(cart => this.cart.set(cart))
    );
  }

  updateItem(itemId: number, quantity: number) {
    return this.http.patch<Cart>(`${this.apiUrl}/items/${itemId}`, { quantity }).pipe(
      tap(cart => this.cart.set(cart))
    );
  }

  removeItem(itemId: number) {
    return this.http.delete<Cart>(`${this.apiUrl}/items/${itemId}`).pipe(
      tap(cart => this.cart.set(cart))
    );
  }

  clearCart() {
    return this.http.delete<void>(`${this.apiUrl}/clear`).pipe(
      tap(() => this.cart.set(null))
    );
  }
}