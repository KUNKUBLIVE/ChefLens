import { Injectable, signal, computed } from '@angular/core';
import { Recipe } from './gemini.service';

@Injectable({
  providedIn: 'root'
})
export class StoreService {
  // State
  recipes = signal<Recipe[]>([]);
  shoppingList = signal<string[]>([]);
  
  // Filters
  selectedDiet = signal<string | null>(null);
  
  // Computed
  filteredRecipes = computed(() => {
    const all = this.recipes();
    const diet = this.selectedDiet();
    
    if (!diet) return all;
    
    return all.filter(r => 
      r.dietaryTags.some(tag => tag.toLowerCase().includes(diet.toLowerCase()))
    );
  });

  // Actions
  setRecipes(recipes: Recipe[]) {
    this.recipes.set(recipes);
  }

  addToShoppingList(item: string) {
    this.shoppingList.update(list => {
      if (!list.includes(item)) {
        return [...list, item];
      }
      return list;
    });
  }

  removeFromShoppingList(item: string) {
    this.shoppingList.update(list => list.filter(i => i !== item));
  }

  setFilter(filter: string | null) {
    this.selectedDiet.set(filter);
  }
}