import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ProductsService } from '../../../shared/services/product.services';


interface ProductColor {
  name: string;
  hex: string;
  selected: boolean;
}

interface ProductSize {
  label: string;
  selected: boolean;
}

@Component({
  selector: 'app-product-form',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './product-form.html',
  styleUrl: './product-form.css',
})
export class ProductForm {
  private productsService = inject(ProductsService);
  private router = inject(Router);

  // Basic Info
  productName = '';
  productDescription = '';
  productBrand = '';
  productSku = '';
  productBarcode = '';

  // Pricing
  productPrice = '';
  productComparePrice = '';
  productCost = '';

  // Inventory
  productStock = '';
  trackInventory = true;
  continueSellingOutOfStock = false;

  // Organization
  selectedCategory = '';
  selectedSubcategory = '';
  productTags = '';
  productStatus: 'ACTIVO' | 'INACTIVO' = 'INACTIVO';

  // Media
  productImages = signal<string[]>([]);
  dragOver = signal(false);
  selectedFile = signal<File | null>(null);
  imagePreview = signal<string | null>(null);

  // UI
  loading = signal(false);
  error = signal('');
  activeTab = signal<'general' | 'media' | 'variants' | 'seo' | 'shipping'>('general');

  // SEO
  seoTitle = '';
  seoDescription = '';
  seoSlug = '';

  // Shipping
  productWeight = '';
  productHeight = '';
  productWidth = '';
  productLength = '';

  readonly availableColors: ProductColor[] = [
    { name: 'Negro', hex: '#1a1a1a', selected: false },
    { name: 'Blanco', hex: '#f5f5f5', selected: false },
    { name: 'Azul', hex: '#3b82f6', selected: false },
    { name: 'Rojo', hex: '#ef4444', selected: false },
    { name: 'Verde', hex: '#22c55e', selected: false },
    { name: 'Gris', hex: '#9ca3af', selected: false },
    { name: 'Naranja', hex: '#f97316', selected: false },
    { name: 'Rosa', hex: '#ec4899', selected: false },
  ];

  readonly availableSizes: ProductSize[] = [
    { label: 'XS', selected: false },
    { label: 'S', selected: false },
    { label: 'M', selected: false },
    { label: 'L', selected: false },
    { label: 'XL', selected: false },
    { label: 'XXL', selected: false },
    { label: '35', selected: false },
    { label: '36', selected: false },
    { label: '37', selected: false },
    { label: '38', selected: false },
    { label: '39', selected: false },
    { label: '40', selected: false },
    { label: '41', selected: false },
    { label: '42', selected: false },
    { label: '43', selected: false },
    { label: '44', selected: false },
    { label: '45', selected: false },
  ];

  readonly categories = ['Calzado', 'Camisetas', 'Shorts', 'Leggings', 'Sudaderas', 'Accesorios'];

  readonly subcategories: Record<string, string[]> = {
    Calzado: ['Running', 'Training', 'Casual', 'Fútbol'],
    Camisetas: ['Manga corta', 'Manga larga', 'Sin mangas', 'Compresión'],
    Shorts: ['Running', 'Training', 'Casual'],
    Leggings: ['Compresión', 'Training', 'Casual'],
    Sudaderas: ['Con capucha', 'Sin capucha', 'Chaqueta'],
    Accesorios: ['Gorras', 'Medias', 'Bolsos', 'Guantes'],
  };

  readonly brands = ['Nike', 'Adidas', 'Under Armour', 'Puma', 'New Balance', 'Reebok', 'Asics', 'Aritex'];

  get currentSubcategories(): string[] {
    return this.subcategories[this.selectedCategory] || [];
  }

  get profitMargin(): string {
    const price = parseFloat(this.productPrice);
    const cost = parseFloat(this.productCost);
    if (!price || !cost) return '—';
    return (((price - cost) / price) * 100).toFixed(1) + '%';
  }

  get profitAmount(): string {
    const price = parseFloat(this.productPrice);
    const cost = parseFloat(this.productCost);
    if (!price || !cost) return '—';
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(price - cost);
  }

  get selectedColorsCount(): number {
    return this.availableColors.filter(c => c.selected).length;
  }

  get selectedSizesCount(): number {
    return this.availableSizes.filter(s => s.selected).length;
  }

  setTab(tab: 'general' | 'media' | 'variants' | 'seo' | 'shipping') {
    this.activeTab.set(tab);
  }

  toggleColor(color: ProductColor) {
    color.selected = !color.selected;
  }

  toggleSize(size: ProductSize) {
    size.selected = !size.selected;
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.dragOver.set(true);
  }

  onDragLeave() {
    this.dragOver.set(false);
  }


  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      this.selectedFile.set(file);
      const reader = new FileReader();
      reader.onload = (e) => this.imagePreview.set(e.target?.result as string);
      reader.readAsDataURL(file);
    }
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.dragOver.set(false);
    const file = event.dataTransfer?.files[0];
    if (file) {
      this.selectedFile.set(file);
      const reader = new FileReader();
      reader.onload = (e) => this.imagePreview.set(e.target?.result as string);
      reader.readAsDataURL(file);
    }
  }

  removeImage(index: number) {
    const current = [...this.productImages()];
    current.splice(index, 1);
    this.productImages.set(current);
  }

  generateSlug() {
    this.seoSlug = this.productName
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  }

  onNameChange() {
    if (!this.seoTitle) this.seoTitle = this.productName;
    this.generateSlug();
  }

  // Genera combinaciones color x talla
  private buildVariants(): { color: string; size: string; stock: number; priceAdditional: number }[] {
    const colors = this.availableColors.filter(c => c.selected);
    const sizes = this.availableSizes.filter(s => s.selected);

    if (colors.length === 0 && sizes.length === 0) return [];

    if (colors.length === 0) {
      return sizes.map(s => ({ color: '', size: s.label, stock: 0, priceAdditional: 0 }));
    }

    if (sizes.length === 0) {
      return colors.map(c => ({ color: c.name, size: '', stock: 0, priceAdditional: 0 }));
    }

    // Producto cartesiano color x talla
    const variants: { color: string; size: string; stock: number; priceAdditional: number }[] = [];
    for (const color of colors) {
      for (const size of sizes) {
        variants.push({ color: color.name, size: size.label, stock: 0, priceAdditional: 0 });
      }
    }
    return variants;
  }

  saveDraft() {
    this.productStatus = 'INACTIVO';
    this.save();
  }

  publish() {
    this.productStatus = 'ACTIVO';
    this.save();
  }

  save() {
    if (!this.productName || !this.productPrice || !this.selectedCategory) {
      this.error.set('Nombre, precio y categoría son obligatorios');
      this.activeTab.set('general');
      return;
    }

    const variants = this.buildVariants();
    if (variants.length === 0) {
      this.error.set('Selecciona al menos un color o talla en la pestaña Variantes');
      this.activeTab.set('variants');
      return;
    }

    this.loading.set(true);
    this.error.set('');

    const createProduct = (imageUrl?: string) => {
      this.productsService.create({
        name: this.productName,
        description: this.productDescription,
        price: parseFloat(this.productPrice),
        category: this.selectedCategory,
        status: this.productStatus as any,
      }).subscribe({
        next: (product) => {
          let completed = 0;
          for (const variant of variants) {
            // la imagen va en la primera variante
            const variantData = completed === 0 && imageUrl
              ? { ...variant, imageUrl }
              : variant;

            this.productsService.createVariant(product.id, variantData).subscribe({
              next: () => {
                completed++;
                if (completed === variants.length) {
                  this.loading.set(false);
                  this.router.navigate(['/admin/productos']);
                }
              },
              error: () => {
                this.loading.set(false);
                this.error.set('Producto creado pero algunas variantes fallaron');
              }
            });
          }
        },
        error: () => {
          this.loading.set(false);
          this.error.set('Error al crear el producto');
        }
      });
    };

    // Si hay imagen la subimos primero
    const file = this.selectedFile();
    if (file) {
      this.productsService.uploadImage(file).subscribe({
        next: (res) => createProduct(res.url),
        error: () => {
          this.loading.set(false);
          this.error.set('Error al subir la imagen');
        }
      });
    } else {
      createProduct();
    }
  }
}