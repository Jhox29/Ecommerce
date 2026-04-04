import { Component, signal, inject, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Product, ProductsService } from '../../../shared/services/product.services';


@Component({
  selector: 'app-product-list',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css',
})
export class ProductList implements OnInit {
  private productsService = inject(ProductsService);

  searchQuery = '';
  selectedCategory = '';
  selectedStatus = '';
  selectAll = signal(false);
  selectedIds = signal<Set<number>>(new Set());
  currentView = signal<'grid' | 'table'>('table');
  loading = this.productsService.loading;

  readonly categories = ['Calzado', 'Camisetas', 'Shorts', 'Leggings', 'Sudaderas', 'Accesorios'];
  readonly statuses = ['ACTIVO', 'INACTIVO', 'SIN_STOCK'];

  products = this.productsService.products;

  ngOnInit() {
    this.productsService.findAll().subscribe();
  }

  get filteredProducts(): Product[] {
    return this.products().filter(p => {
      const matchesSearch =
        !this.searchQuery ||
        p.name.toLowerCase().includes(this.searchQuery.toLowerCase());
      const matchesCategory = !this.selectedCategory || p.category === this.selectedCategory;
      const matchesStatus = !this.selectedStatus || p.status === this.selectedStatus;
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }

  get totalProducts(): number {
    return this.products().length;
  }

  get activeProducts(): number {
    return this.products().filter(p => p.status === 'ACTIVO').length;
  }

  get outOfStockProducts(): number {
    return this.products().filter(p => p.status === 'SIN_STOCK').length;
  }

  get inactiveProducts(): number {
    return this.products().filter(p => p.status === 'INACTIVO').length;
  }

  getTotalStock(product: Product): number {
    return product.variants?.reduce((acc, v) => acc + v.stock, 0) ?? 0;
  }

  deleteProduct(id: number) {
    if (confirm('¿Estás seguro de eliminar este producto?')) {
      this.productsService.delete(id).subscribe();
    }
  }

  formatCOP(value: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(value);
  }

  toggleSelectAll() {
    if (this.selectAll()) {
      this.selectedIds.set(new Set());
      this.selectAll.set(false);
    } else {
      const allIds = new Set(this.filteredProducts.map(p => p.id));
      this.selectedIds.set(allIds);
      this.selectAll.set(true);
    }
  }

  toggleSelect(id: number) {
    const current = new Set(this.selectedIds());
    if (current.has(id)) {
      current.delete(id);
    } else {
      current.add(id);
    }
    this.selectedIds.set(current);
    this.selectAll.set(current.size === this.filteredProducts.length);
  }

  isSelected(id: number): boolean {
    return this.selectedIds().has(id);
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      ACTIVO: 'status-active',
      INACTIVO: 'status-draft',
      SIN_STOCK: 'status-out',
    };
    return map[status] || '';
  }

  clearFilters() {
    this.searchQuery = '';
    this.selectedCategory = '';
    this.selectedStatus = '';
  }

  setView(view: 'grid' | 'table') {
    this.currentView.set(view);
  }

  getStockClass(stock: number): string {
    if (stock === 0) return 'stock-out';
    if (stock <= 10) return 'stock-low';
    return 'stock-ok';
  }
}