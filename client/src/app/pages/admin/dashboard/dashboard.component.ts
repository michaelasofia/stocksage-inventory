import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Chart, registerables } from 'chart.js';
import Swal from 'sweetalert2';

import { AuthService } from '../../../core/services/auth.service';
import { ProductService } from '../../../core/services/product.service';
import { UserService } from '../../../core/services/user.service';
import { SocketService } from '../../../core/services/socket.service';
import { StockHistoryService } from '../../../core/services/stock-history.service';

Chart.register(...registerables);

type AdminView =
  | 'dashboard'
  | 'inventory'
  | 'products'
  | 'categories'
  | 'users'
  | 'import'
  | 'export'
  | 'history';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  isSidebarOpen = false;

  toggleSidebar(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  closeSidebar(): void {
    this.isSidebarOpen = false;
  }

  activeView: AdminView = 'dashboard';

  name = 'Admin';
  role = 'admin';

  allProducts: any[] = [];
  filteredProducts: any[] = [];
  categoryStock: any[] = [];
  stockHistory: any[] = [];

  // ✅ Notification state
  notifications: any[] = [];
  unreadCount = 0;
  hasNewNotification = false;

  users: any[] = [];

  productCount = 0;
  totalStock = 0;

  searchText = '';
  selectedCategory = 'All';
  editingProductId: string | null = null;
  isSaving = false;
  showNotifications = false;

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

  userForm = {
    _id: '',
    name: '',
    email: '',
    role: 'user'
  };

  @ViewChild('stockChart') stockChart?: ElementRef<HTMLCanvasElement>;
  @ViewChild('weeklyChart') weeklyChart?: ElementRef<HTMLCanvasElement>;

  private stockBarChart: Chart | null = null;
  private weeklyLineChart: Chart | null = null;
  private clockTimer: any;
  private viewReady = false;

  constructor(
    private auth: AuthService,
    private router: Router,
    private productService: ProductService,
    private userService: UserService,
    private socketService: SocketService,
    private stockHistoryService: StockHistoryService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.name = sessionStorage.getItem('name') || this.auth.getName?.() || 'Admin';
    this.role = sessionStorage.getItem('role') || this.auth.getRole?.() || 'admin';

    if (this.role !== 'admin') {
      this.router.navigateByUrl('/user-dashboard');
      return;
    }

    this.productForm = this.createEmptyForm();
    this.startClock();
    this.listenToRealtime();
    this.loadUsers();
    this.loadNotifications();
    this.loadDashboardData();
  }

  ngAfterViewInit(): void {
    this.viewReady = true;
    setTimeout(() => this.renderDashboardCharts(), 300);
  }

  ngOnDestroy(): void {
    if (this.clockTimer) clearInterval(this.clockTimer);
    this.stockBarChart?.destroy();
    this.weeklyLineChart?.destroy();
  }

  private getHeaders() {
    const token = sessionStorage.getItem('token') || '';
    return { headers: new HttpHeaders({ Authorization: `Bearer ${token}` }) };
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
            setTimeout(() => this.renderDashboardCharts(), 250);
          },
          error: () => {
            this.stockHistory = [];
            setTimeout(() => this.renderDashboardCharts(), 250);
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
        setTimeout(() => this.renderDashboardCharts(), 250);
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
        setTimeout(() => this.renderDashboardCharts(), 250);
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
      addedBy: this.name || 'Admin',
      role: this.role || 'admin'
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

  setView(view: AdminView): void {
    this.activeView = view;

    if (view === 'inventory' && !this.editingProductId) {
      this.productForm = this.createEmptyForm();
    }

    if (view === 'import') this.prepareMovement('import');
    if (view === 'export') this.prepareMovement('export');

    if (view === 'dashboard') {
      this.loadDashboardData();
      setTimeout(() => this.renderDashboardCharts(), 300);
    }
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

    // ✅ This is the key event — triggered by user actions via socket.ts
    this.socketService.on('notificationCreated', (notification: any) => {
      if (!notification) return;

      // Prepend new notification and increment unread badge
      this.notifications = [notification, ...this.notifications];
      this.unreadCount++;
      this.hasNewNotification = true;

      // Auto-clear the ring animation after 3 seconds
      setTimeout(() => {
        this.hasNewNotification = false;
      }, 3000);

      // Show toast popup on admin screen
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'info',
        title: notification.message || 'New stock activity',
        showConfirmButton: false,
        timer: 4000,
        timerProgressBar: true
      });

      // Refresh data so charts + stats update instantly
      this.loadDashboardData();
    });
  }

  loadNotifications(): void {
    this.http
      .get<any>('https://stocksage-inventory.onrender.com/api/notifications', this.getHeaders())
      .subscribe({
        next: (res: any) => {
          const loaded = Array.isArray(res) ? res : res?.notifications || res?.data || [];
          // Only load from server if we don't already have real-time ones
          if (this.notifications.length === 0) {
            this.notifications = loaded;
            this.unreadCount = loaded.length;
          }
        },
        error: () => {
          // Silently fail — real-time socket notifications still work
        }
      });
  }

  openNotifications(): void {
    this.showNotifications = !this.showNotifications;

    if (this.showNotifications) {
      // ✅ Reset unread count and animation when panel is opened
      this.unreadCount = 0;
      this.hasNewNotification = false;

      // Mark all as read on the server (best-effort)
      this.http
        .put(
          'https://stocksage-inventory.onrender.com/api/notifications/read-all',
          {},
          this.getHeaders()
        )
        .subscribe({ error: () => {} });
    }
  }

  loadUsers(): void {
    this.userService.getUsers().subscribe({
      next: (res: any) => {
        const list = Array.isArray(res) ? res : res?.users || res?.data || [];

        this.users = list.map((user: any) => ({
          _id: user._id || user.id,
          name: user.name,
          email: user.email,
          role: user.role || 'user'
        }));
      },
      error: () => {
        this.users = [];
      }
    });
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

  getBarColor(stock: number): string {
    if (stock <= 15) return '#ef4444';
    if (stock <= 40) return '#f59e0b';
    return '#22c55e';
  }

  getPercentColor(percent: number): string {
    if (percent <= 15) return 'text-red-500';
    if (percent <= 40) return 'text-orange-500';
    return 'text-green-600';
  }

  renderDashboardCharts(): void {
    if (!this.viewReady || this.activeView !== 'dashboard') return;
    this.renderStockChart();
    this.renderWeeklyChart();
  }

  renderStockChart(): void {
    if (!this.stockChart?.nativeElement) return;

    this.stockBarChart?.destroy();

    this.stockBarChart = new Chart(this.stockChart.nativeElement, {
      type: 'bar',
      data: {
        labels: this.categoryStock.map((item) => item.category),
        datasets: [
          {
            label: 'Stock per Category',
            data: this.categoryStock.map((item) => item.stock),
            backgroundColor: this.categoryStock.map((item) => this.getBarColor(item.stock)),
            borderRadius: 10,
            barThickness: 36,
            maxBarThickness: 42
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true },
          x: { grid: { display: false } }
        }
      }
    });
  }

  renderWeeklyChart(): void {
    if (!this.weeklyChart?.nativeElement) return;

    this.weeklyLineChart?.destroy();

    const categories = this.categoriesList;

    this.weeklyLineChart = new Chart(this.weeklyChart.nativeElement, {
      type: 'line',
      data: {
        labels: categories,
        datasets: [
          {
            label: 'Imported',
            data: categories.map((category) =>
              this.stockHistory
                .filter((h: any) => h.category === category && h.type === 'import')
                .reduce((sum: number, h: any) => sum + Number(h.quantity || 0), 0)
            ),
            borderColor: '#22c55e',
            backgroundColor: 'rgba(34, 197, 94, 0.15)',
            fill: true,
            tension: 0.4
          },
          {
            label: 'Exported',
            data: categories.map((category) =>
              this.stockHistory
                .filter((h: any) => h.category === category && h.type === 'export')
                .reduce((sum: number, h: any) => sum + Number(h.quantity || 0), 0)
            ),
            borderColor: '#ef4444',
            backgroundColor: 'rgba(239, 68, 68, 0.15)',
            fill: true,
            tension: 0.4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom' } },
        scales: {
          y: { beginAtZero: true },
          x: { grid: { display: false } }
        }
      }
    });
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

        // ✅ Admin actions also emit socket events so other admins stay in sync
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

  deleteProduct(product: any): void {
    Swal.fire({
      icon: 'warning',
      title: 'Delete product?',
      text: `This will delete ${product.name}.`,
      showCancelButton: true,
      confirmButtonText: 'Delete',
      confirmButtonColor: '#dc2626'
    }).then((result) => {
      if (!result.isConfirmed) return;

      this.productService.deleteProduct(product._id || product.id).subscribe({
        next: () => {
          // ✅ Emit so all clients refresh
          this.socketService.emit('user_product_deleted', {
            productName: product.name,
            addedBy: this.name,
            role: this.role
          });

          this.loadDashboardData();

          Swal.fire({ icon: 'success', title: 'Deleted!', timer: 1200, showConfirmButton: false });
        },
        error: (err: any) => {
          Swal.fire('Error', err.error?.message || 'Failed to delete product', 'error');
        }
      });
    });
  }

  prepareMovement(type: 'import' | 'export'): void {
    this.movementForm = { type, category: '', productId: '', quantity: 0 };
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
        // ✅ Emit so user dashboards also refresh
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

  saveUser(): void {
    if (!this.userForm.name || !this.userForm.email) {
      Swal.fire('Missing Info', 'Name and email are required.', 'warning');
      return;
    }

    if (this.userForm._id) {
      this.users = this.users.map((u) =>
        u._id === this.userForm._id ? { ...this.userForm } : u
      );
    } else {
      this.users.push({ ...this.userForm, _id: String(Date.now()) });
    }

    this.userForm = { _id: '', name: '', email: '', role: 'user' };

    Swal.fire({ icon: 'success', title: 'User saved', timer: 1200, showConfirmButton: false });
  }

  editUser(user: any): void {
    this.userForm = { ...user };
  }

  deleteUser(user: any): void {
    Swal.fire({
      icon: 'warning',
      title: 'Delete user?',
      text: `This will remove ${user.name}.`,
      showCancelButton: true,
      confirmButtonText: 'Delete',
      confirmButtonColor: '#dc2626'
    }).then((result) => {
      if (!result.isConfirmed) return;

      this.userService.deleteUser(user._id || user.id).subscribe({
        next: () => {
          this.users = this.users.filter((u) => u._id !== user._id);
          Swal.fire({ icon: 'success', title: 'Deleted!', timer: 1200, showConfirmButton: false });
        },
        error: (err: any) => {
          Swal.fire('Error', err.error?.message || 'Failed to delete user', 'error');
        }
      });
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