import { Component, afterNextRender } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CategoryService } from '../../../core/services/category.service';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './categories.component.html'
})
export class CategoriesComponent {
  categories: any[] = [];
  editingId: string | null = null;
  errorMessage = '';

  form = {
    name: '',
    description: ''
  };

  constructor(private categoryService: CategoryService) {
    afterNextRender(() => this.loadCategories());
  }

  loadCategories() {
    this.categoryService.getCategories().subscribe({
      next: (res) => this.categories = res,
      error: (err) => this.errorMessage = err.error?.message || 'Failed to load categories'
    });
  }

  submitCategory() {
    if (!this.form.name.trim()) {
      this.errorMessage = 'Category name is required';
      return;
    }

    if (this.editingId) {
      this.categoryService.updateCategory(this.editingId, this.form).subscribe({
        next: () => {
          this.resetForm();
          this.loadCategories();
        }
      });
    } else {
      this.categoryService.createCategory(this.form).subscribe({
        next: () => {
          this.resetForm();
          this.loadCategories();
        }
      });
    }
  }

  editCategory(category: any) {
    this.editingId = category._id;
    this.form = {
      name: category.name,
      description: category.description || ''
    };
  }

  deleteCategory(id: string) {
    if (!confirm('Delete this category?')) return;

    this.categoryService.deleteCategory(id).subscribe({
      next: () => this.categories = this.categories.filter(c => c._id !== id)
    });
  }

  resetForm() {
    this.editingId = null;
    this.form = {
      name: '',
      description: ''
    };
  }
}