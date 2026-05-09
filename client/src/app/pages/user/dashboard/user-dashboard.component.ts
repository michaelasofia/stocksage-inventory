import { AfterViewInit, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';

import { AuthService } from '../../../core/services/auth.service';
import { ProductService } from '../../../core/services/product.service';
import { StockHistoryService } from '../../../core/services/stock-history.service';
import { SocketService } from '../../../core/services/socket.service';

type UserView =
  | 'dashboard'
  | 'inventory'
  | 'products'
  | 'categories'
  | 'import'
  | 'export'
  | 'history';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-dashboard.component.html'
})
export class UserDashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  isSidebarOpen = false;

  toggleSidebar(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  closeSidebar(): void {
    this.isSidebarOpen = false;
  }

  activeView: UserView = 'dashboard';

  name = 'User';
  role = 'user';

  allProducts: any[] = [];
  filteredProducts: any[] = [];
  categoryStock: any[] = [];
  stockHistory: any[] = [];
  notifications: any[] = [];

  productCount = 0;
  totalStock = 0;

  searchText = '';
  selectedCategory = 'All';
  editingProductId: string | null = null;
  isSaving = false;

  currentDate = '';
  currentTime = '';
  currentDayNumber = '';

  categoriesList = [
    'Electronics',
    'Cleaning Supplies',
    'School Supplies',
    'Finished Goods',
    'MRO Supplies',
    'Raw Materials'
  ];

  unitsList = ['pcs', 'box', 'kg', 'pack', 'bundle', 'liter'];

  productForm: any = {};

  movementForm = {
    type: 'import' as 'import' | 'export',
    category: '',
    productId: '',
    quantity: 0
  };

  private clockTimer: any;

  constructor(
    private auth: AuthService,
    private router: Router,
    private productService: ProductService,
    private stockHistoryService: StockHistoryService,
    private socketService: SocketService
  ) {}

  ngOnInit(): void {
    this.name = sessionStorage.getItem('name') || this.auth.getName?.() || 'User';
    this.role = sessionStorage.getItem('role') || this.auth.getRole?.() || 'user';

    if (this.role !== 'user') {
      this.router.navigateByUrl('/dashboard');
      return;
    }

    this.productForm = this.createEmptyForm();
    this.startClock();
    this.listenToRealtime();
    this.loadDashboardData();
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.calculateStats(), 300);
  }

  ngOnDestroy(): void {
    if (this.clockTimer) clearInterval(this.clockTimer);
  }

  private normalizeProducts(res: any): any[] {
    if (Array.isArray(res)) return res;
    if (Array.isArray(res?.products)) return res.products;
    if (Array.isArray(res?.data)) return res.data;
    if (Array.isArray(res?.items)) return res.items;
    return [];
  }

  private normalizeHistory(res: any): any[] {
    if (Array.isArray(res)) return res;
    if (Array.isArray(res?.history)) return res.history;
    if (Array.isArray(res?.data)) return res.data;
    return [];
  }

  loadDashboardData(): void {
    this.productService.getProducts().subscribe({
      next: (productRes: any) => {
        this.allProducts = this.normalizeProducts(productRes);
        this.calculateStats();
        this.applyFilter();

        this.stockHistoryService.getHistory().subscribe({
          next: (historyRes: any) => {
            this.stockHistory = this.normalizeHistory(historyRes);
          },
          error: () => {
            this.stockHistory = [];
          }
        });
      },
      error: (err: any) => {
        Swal.fire('Error', err.error?.message || 'Failed to load dashboard data', 'error');
      }
    });
  }

  loadProducts(): void {
    this.productService.getProducts().subscribe({
      next: (res: any) => {
        this.allProducts = this.normalizeProducts(res);
        this.calculateStats();
        this.applyFilter();
      },
      error: (err: any) => {
        Swal.fire('Error', err.error?.message || 'Failed to load products', 'error');
      }
    });
  }

  loadHistory(): void {
    this.stockHistoryService.getHistory().subscribe({
      next: (res: any) => {
        this.stockHistory = this.normalizeHistory(res);
      },
      error: () => {
        this.stockHistory = [];
      }
    });
  }

  createEmptyForm() {
    return {
      productId: this.generateProductId(),
      name: '',
      category: '',
      supplier: '',
      barcode: this.generateBarcode(),
      unit: '',
      purchasePrice: 0,
      sellingPrice: 0,
      quantity: 0,
      location: '',
      expiryDate: '',
      description: '',
      dateAdded: new Date().toISOString().split('T')[0],
      addedBy: this.name || 'User',
      role: this.role || 'user'
    };
  }

  generateProductId(): string {
    return 'PRD-' + Math.floor(100000 + Math.random() * 900000);
  }

  generateBarcode(): string {
    return String(Math.floor(100000 + Math.random() * 900000));
  }

  startClock(): void {
    this.updateClock();
    this.clockTimer = setInterval(() => this.updateClock(), 1000);
  }

  updateClock(): void {
    const now = new Date();

    this.currentDayNumber = now.toLocaleDateString('en-US', { day: 'numeric' });

    this.currentDate = now.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });

    this.currentTime = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  listenToRealtime(): void {
    const refreshEvents = [
      'productChanged',
      'productCreated',
      'productUpdated',
      'productDeleted',
      'stockChanged',
      'stockImported',
      'stockExported',
      'stockHistoryCreated'
    ];

    refreshEvents.forEach((eventName) => {
      this.socketService.on(eventName, () => {
        this.loadDashboardData();
      });
    });

    this.socketService.on('notificationCreated', (notification: any) => {
      if (!notification) return;

      this.notifications = [notification, ...this.notifications];

      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'info',
        title: notification.message || 'New stock activity',
        showConfirmButton: false,
        timer: 3000
      });

      this.loadDashboardData();
    });
  }

  setView(view: UserView): void {
    this.activeView = view;

    if (view === 'dashboard') this.loadDashboardData();

    if (view === 'inventory' && !this.editingProductId) {
      this.productForm = this.createEmptyForm();
    }

    if (view === 'products') {
      this.selectedCategory = 'All';
      this.applyFilter();
    }

    if (view === 'import') this.prepareMovement('import');
    if (view === 'export') this.prepareMovement('export');
    if (view === 'history') this.loadHistory();
  }

  calculateStats(): void {
    this.productCount = this.allProducts.length;

    this.totalStock = this.allProducts.reduce(
      (sum: number, product: any) => sum + Number(product.quantity || product.qty || 0),
      0
    );

    const grouped: Record<string, number> = {};

    this.allProducts.forEach((product: any) => {
      const category = product.category || 'Uncategorized';
      grouped[category] =
        (grouped[category] || 0) + Number(product.quantity || product.qty || 0);
    });

    this.categoryStock = this.categoriesList.map((category) => ({
      category,
      stock: grouped[category] || 0,
      percent:
        this.totalStock > 0
          ? Math.round(((grouped[category] || 0) / this.totalStock) * 100)
          : 0
    }));
  }

  getPercentColor(percent: number): string {
    if (percent <= 15) return 'text-red-500';
    if (percent <= 40) return 'text-orange-500';
    return 'text-green-600';
  }

  applyFilter(): void {
    let products = [...this.allProducts];

    if (this.selectedCategory !== 'All') {
      products = products.filter((p: any) => p.category === this.selectedCategory);
    }

    if (this.searchText.trim()) {
      const search = this.searchText.toLowerCase();

      products = products.filter((p: any) =>
        [p.name, p.productId, p.barcode, p.category, p.supplier, p.location].some((value) =>
          String(value || '').toLowerCase().includes(search)
        )
      );
    }

    this.filteredProducts = products;
  }

  openCategory(category: string): void {
    this.selectedCategory = category;
    this.activeView = 'products';
    this.applyFilter();
    this.closeSidebar();
  }

  saveProduct(addNew: boolean): void {
    if (
      !this.productForm.name ||
      !this.productForm.category ||
      !this.productForm.supplier ||
      !this.productForm.unit ||
      Number(this.productForm.sellingPrice) <= 0
    ) {
      Swal.fire('Missing Fields', 'Please fill all required fields.', 'warning');
      return;
    }

    this.isSaving = true;
    this.productForm.addedBy = this.name;
    this.productForm.role = this.role;

    const wasEditing = !!this.editingProductId;

    const request$ = wasEditing
      ? this.productService.updateProduct(this.editingProductId!, this.productForm)
      : this.productService.createProduct(this.productForm);

    request$.subscribe({
      next: () => {
        this.isSaving = false;

        // ✅ Notify admin in real-time via socket
        if (wasEditing) {
          this.socketService.emit('user_product_updated', {
            productName: this.productForm.name,
            addedBy: this.name,
            role: this.role
          });
        } else {
          this.socketService.emit('user_product_created', {
            productName: this.productForm.name,
            addedBy: this.name,
            role: this.role
          });
        }

        this.editingProductId = null;
        this.productForm = this.createEmptyForm();
        this.loadDashboardData();

        Swal.fire({
          icon: 'success',
          title: wasEditing ? 'Updated!' : 'Saved!',
          timer: 1200,
          showConfirmButton: false
        });

        if (!addNew) this.setView('products');
      },
      error: (err: any) => {
        this.isSaving = false;
        Swal.fire('Error', err.error?.message || 'Failed to save product', 'error');
      }
    });
  }

  editProduct(product: any): void {
    this.editingProductId = product._id || product.id;

    this.productForm = {
      productId: product.productId || '',
      name: product.name || '',
      category: product.category || '',
      supplier: product.supplier || '',
      barcode: product.barcode || this.generateBarcode(),
      unit: product.unit || '',
      purchasePrice: Number(product.purchasePrice || 0),
      sellingPrice: Number(product.sellingPrice || product.price || 0),
      quantity: Number(product.quantity || product.qty || 0),
      location: product.location || '',
      expiryDate: product.expiryDate || '',
      description: product.description || '',
      dateAdded: product.dateAdded || new Date().toISOString().split('T')[0],
      addedBy: this.name,
      role: this.role
    };

    this.setView('inventory');
  }

  prepareMovement(type: 'import' | 'export'): void {
    this.movementForm = {
      type,
      category: '',
      productId: '',
      quantity: 0
    };
  }

  get movementProducts() {
    if (!this.movementForm.category) return [];
    return this.allProducts.filter((p: any) => p.category === this.movementForm.category);
  }

  submitMovement(): void {
    const product = this.allProducts.find(
      (p: any) => (p._id || p.id) === this.movementForm.productId
    );

    const qty = Number(this.movementForm.quantity || 0);
    const movementType = this.movementForm.type;

    if (!product || qty <= 0) {
      Swal.fire('Invalid Input', 'Select product and enter quantity.', 'warning');
      return;
    }

    const currentQty = Number(product.quantity || product.qty || 0);

    if (movementType === 'export' && qty > currentQty) {
      Swal.fire('Invalid Quantity', 'Export quantity cannot exceed current stock.', 'warning');
      return;
    }

    const updatedProduct = {
      ...product,
      quantity: movementType === 'import' ? currentQty + qty : currentQty - qty,
      addedBy: this.name,
      role: this.role
    };

    this.productService.updateProduct(product._id || product.id, updatedProduct).subscribe({
      next: () => {
        // ✅ Notify admin in real-time via socket
        const socketEvent =
          movementType === 'import' ? 'user_stock_imported' : 'user_stock_exported';

        this.socketService.emit(socketEvent, {
          productName: product.name,
          category: product.category,
          quantity: qty,
          userName: this.name,
          role: this.role
        });

        this.loadDashboardData();

        Swal.fire({
          icon: 'success',
          title: movementType === 'import' ? 'Imported!' : 'Exported!',
          timer: 1200,
          showConfirmButton: false
        });

        this.prepareMovement(movementType);
        this.setView('history');
      },
      error: (err: any) => {
        Swal.fire('Error', err.error?.message || 'Failed to update stock.', 'error');
      }
    });
  }

  logout(): void {
    Swal.fire({
      icon: 'question',
      title: 'Sign out?',
      text: 'Are you sure you want to sign out?',
      showCancelButton: true,
      confirmButtonText: 'Sign Out',
      confirmButtonColor: '#f97316'
    }).then((result) => {
      if (!result.isConfirmed) return;

      this.auth.logout();
      this.router.navigateByUrl('/');
    });
  }
}