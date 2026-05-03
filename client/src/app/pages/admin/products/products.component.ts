import {
  Component,
  afterNextRender,
  Inject,
  PLATFORM_ID,
  ViewChild,
  ElementRef
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { AuthService } from '../../../core/services/auth.service';
import { ProductService } from '../../../core/services/product.service';

import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.css']
})
export class ProductsComponent {
  activeView: 'dashboard' | 'inventory' | 'products' | 'users' = 'dashboard';

  name = 'Admin';
  role = 'admin';

  productCount = 0;
  totalStock = 0;

  allProducts: any[] = [];
  categoryStock: { category: string; stock: number; percent: number }[] = [];
  selectedCategory = 'All';

  displayUsers: any[] = [];
  errorMessage = '';
  isSaving = false;

  categoriesList = [
    'Raw Materials',
    'Finished Goods',
    'School Supplies',
    'Office Supplies',
    'MRO Supplies',
    'Consumables',
    'Packaging'
  ];

  suppliersList = [
    'KARABELS',
    'Gelabels',
    'ABC Supplier',
    'Local Supplier',
    'Main Warehouse Supplier'
  ];

  unitsList = ['pcs', 'box', 'kg', 'pack', 'bundle', 'liter'];

  productForm = this.createEmptyForm();

  @ViewChild('analyticsChart') chartCanvas!: ElementRef<HTMLCanvasElement>;
  private chart: Chart | null = null;

  constructor(
    private auth: AuthService,
    private router: Router,
    private productService: ProductService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;

      this.name = localStorage.getItem('name') || 'Admin';
      this.role = localStorage.getItem('role') || 'admin';

      const token = localStorage.getItem('token');
      if (!token) {
        this.router.navigate(['/']);
        return;
      }

      this.productForm = this.createEmptyForm();
      this.loadProducts();
    });
  }

  createEmptyForm() {
    return {
      productId: this.generateProductId(),
      name: '',
      category: '',
      supplier: '',
      barcode: '',
      unit: '',
      purchasePrice: 0,
      sellingPrice: 0,
      quantity: 0,
      reorderLevel: 0,
      location: '',
      expiryDate: '',
      description: '',
      status: 'Active',
      dateAdded: new Date().toISOString().split('T')[0],
      addedBy: this.name || 'Admin'
    };
  }

  generateProductId(): string {
    return 'PRD-' + Math.floor(100000 + Math.random() * 900000);
  }

  loadProducts(): void {
    this.errorMessage = '';

    this.productService.getProducts().subscribe({
      next: (res: any) => {
        this.allProducts = Array.isArray(res) ? res : res.products || [];
        this.recalculateStats();
      },
      error: (err: any) => {
        console.error('Load products error:', err);
        this.errorMessage = err.error?.message || err.message || 'Failed to load products';
      }
    });

    this.displayUsers = [
      { id: '1', name: 'Rodolfo Sapin', role: 'user', lastActivity: '2h ago', email: 'rodolfo@ims.com' },
      { id: '2', name: 'John Doe', role: 'user', lastActivity: '1d ago', email: 'john@ims.com' }
    ];
  }

  recalculateStats(): void {
    this.productCount = this.allProducts.length;

    this.totalStock = this.allProducts.reduce(
      (sum: number, product: any) => sum + Number(product.quantity || 0),
      0
    );

    const grouped: { [key: string]: number } = {};

    this.allProducts.forEach((product: any) => {
      const category = product.category || 'Uncategorized';
      grouped[category] = (grouped[category] || 0) + Number(product.quantity || 0);
    });

    this.categoryStock = Object.keys(grouped).map((category) => {
      const stock = grouped[category];
      return {
        category,
        stock,
        percent: this.totalStock > 0 ? Math.round((stock / this.totalStock) * 100) : 0
      };
    });

    if (this.activeView === 'dashboard') {
      setTimeout(() => this.renderChart(), 150);
    }
  }

  get filteredProducts() {
    if (this.selectedCategory === 'All') return this.allProducts;
    return this.allProducts.filter((product) => product.category === this.selectedCategory);
  }

  selectCategory(category: string): void {
    this.selectedCategory = category;
    this.activeView = 'products';
  }

  saveProduct(addNew: boolean = false): void {
    this.errorMessage = '';

    if (!this.productForm.name.trim()) {
      this.errorMessage = 'Product name is required';
      return;
    }

    if (!this.productForm.category) {
      this.errorMessage = 'Category is required';
      return;
    }

    if (!this.productForm.supplier) {
      this.errorMessage = 'Supplier is required';
      return;
    }

    if (!this.productForm.unit) {
      this.errorMessage = 'Unit of measure is required';
      return;
    }

    if (Number(this.productForm.sellingPrice) <= 0) {
      this.errorMessage = 'Selling price must be greater than 0';
      return;
    }

    this.isSaving = true;

    this.productService.createProduct(this.productForm).subscribe({
      next: (newProduct: any) => {
        this.isSaving = false;
        this.allProducts = [newProduct, ...this.allProducts];
        this.recalculateStats();
        this.productForm = this.createEmptyForm();

        if (!addNew) {
          this.activeView = 'products';
        }
      },
      error: (err: any) => {
        this.isSaving = false;
        console.error('Save product error:', err);
        this.errorMessage = err.error?.message || err.message || 'Failed to save product';
      }
    });
  }

  deleteProduct(id: string): void {
    if (!confirm('Delete this product?')) return;

    this.productService.deleteProduct(id).subscribe({
      next: () => {
        this.allProducts = this.allProducts.filter((product) => product._id !== id);
        this.recalculateStats();
      },
      error: (err: any) => {
        console.error('Delete product error:', err);
        this.errorMessage = err.error?.message || err.message || 'Failed to delete product';
      }
    });
  }

  deleteUser(id: string): void {
    if (!confirm('Remove this user?')) return;
    this.displayUsers = this.displayUsers.filter((user) => user.id !== id);
  }

  setView(view: 'dashboard' | 'inventory' | 'products' | 'users'): void {
    this.activeView = view;

    if (view === 'dashboard') {
      setTimeout(() => this.renderChart(), 150);
    }
  }

  renderChart(): void {
    if (!this.chartCanvas) return;

    if (this.chart) {
      this.chart.destroy();
    }

    this.chart = new Chart(this.chartCanvas.nativeElement, {
      type: 'bar',
      data: {
        labels: this.categoryStock.map((item) => item.category),
        datasets: [
          {
            label: 'Stock per Category',
            data: this.categoryStock.map((item) => item.stock),
            backgroundColor: '#4f46e5',
            borderRadius: 8,
            barThickness: 24,
            maxBarThickness: 28
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom' }
        },
        scales: {
          y: { beginAtZero: true },
          x: {
            grid: { display: false }
          }
        }
      }
    });
  }

  logout(): void {
    if (confirm('Sign out of StockSage?')) {
      this.auth.logout();
      this.router.navigate(['/']);
    }
  }
}