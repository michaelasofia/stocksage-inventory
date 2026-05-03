import { Component, afterNextRender } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SupplierService } from '../../../core/services/supplier.service';

@Component({
  selector: 'app-suppliers',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './suppliers.component.html'
})
export class SuppliersComponent {
  suppliers: any[] = [];
  editingId: string | null = null;
  errorMessage = '';

  form = {
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: ''
  };

  constructor(private supplierService: SupplierService) {
    afterNextRender(() => this.loadSuppliers());
  }

  loadSuppliers() {
    this.supplierService.getSuppliers().subscribe({
      next: (res) => this.suppliers = res,
      error: (err) => this.errorMessage = err.error?.message || 'Failed to load suppliers'
    });
  }

  submitSupplier() {
    if (!this.form.name.trim()) {
      this.errorMessage = 'Supplier name is required';
      return;
    }

    if (this.editingId) {
      this.supplierService.updateSupplier(this.editingId, this.form).subscribe({
        next: () => {
          this.resetForm();
          this.loadSuppliers();
        }
      });
    } else {
      this.supplierService.createSupplier(this.form).subscribe({
        next: () => {
          this.resetForm();
          this.loadSuppliers();
        }
      });
    }
  }

  editSupplier(supplier: any) {
    this.editingId = supplier._id;
    this.form = {
      name: supplier.name,
      contactPerson: supplier.contactPerson || '',
      phone: supplier.phone || '',
      email: supplier.email || '',
      address: supplier.address || ''
    };
  }

  deleteSupplier(id: string) {
    if (!confirm('Delete this supplier?')) return;

    this.supplierService.deleteSupplier(id).subscribe({
      next: () => this.suppliers = this.suppliers.filter(s => s._id !== id)
    });
  }

  resetForm() {
    this.editingId = null;
    this.form = {
      name: '',
      contactPerson: '',
      phone: '',
      email: '',
      address: ''
    };
  }
}