import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GeminiService, Recipe } from './services/gemini.service';
import { StoreService } from './services/store.service';
import { RecipeCardComponent } from './components/recipe-card.component';
import { CookingModeComponent } from './components/cooking-mode.component';

@Component({
  selector: 'app-root',
  imports: [RecipeCardComponent, CookingModeComponent],
  templateUrl: './app.component.html',
})
export class AppComponent {
  private geminiService = inject(GeminiService);
  store = inject(StoreService);

  loading = signal(false);
  loadingMessage = signal('Thinking...');
  selectedRecipe = signal<Recipe | null>(null);
  cookingMode = signal(false);
  mobileMenuOpen = signal(false);

  filters = ['Vegetarian', 'Vegan', 'Keto', 'Gluten-Free', 'High-Protein', 'Low-Carb'];
  loadingMessages = [
    "Scanning your shelf...",
    "Identifying tasty ingredients...",
    "Consulting top chefs...",
    "Calculating calories...",
    "Preparing recipe cards..."
  ];

  async handleImageUpload(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];
    this.loading.set(true);
    this.startLoadingMessages();

    try {
      const base64 = await this.readFileAsBase64(file);
      const mimeType = file.type;
      
      // Remove header from base64 string if present for the API
      const base64Data = base64.split(',')[1];
      
      const recipes = await this.geminiService.analyzeFridge(base64Data, mimeType);
      this.store.setRecipes(recipes);
    } catch (error) {
      console.error('Error analyzing image', error);
      alert('Could not analyze image. Please try again.');
    } finally {
      this.loading.set(false);
    }
  }

  readFileAsBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  startLoadingMessages() {
    let i = 0;
    this.loadingMessage.set(this.loadingMessages[0]);
    const interval = setInterval(() => {
      if (!this.loading()) {
        clearInterval(interval);
        return;
      }
      i = (i + 1) % this.loadingMessages.length;
      this.loadingMessage.set(this.loadingMessages[i]);
    }, 1500);
  }

  toggleFilter(filter: string | null) {
    const current = this.store.selectedDiet();
    if (current === filter) {
      this.store.setFilter(null);
    } else {
      this.store.setFilter(filter);
    }
  }

  startCooking(recipe: Recipe) {
    this.selectedRecipe.set(recipe);
  }

  closeDetail() {
    this.selectedRecipe.set(null);
  }

  enterCookingMode() {
    this.cookingMode.set(true);
  }

  addToShoppingList(item: string) {
    this.store.addToShoppingList(item);
  }

  reset() {
    this.store.setRecipes([]);
    this.store.setFilter(null);
    this.selectedRecipe.set(null);
    this.cookingMode.set(false);
  }
}