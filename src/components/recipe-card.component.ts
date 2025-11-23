import { Component, input, output } from '@angular/core';
import { Recipe } from '../services/gemini.service';

@Component({
  selector: 'app-recipe-card',
  template: `
    <div class="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer overflow-hidden h-full flex flex-col" (click)="onSelect.emit(recipe())">
      <div class="p-5 flex-1">
        <div class="flex justify-between items-start mb-2">
          <h3 class="font-bold text-lg text-slate-800 leading-tight">{{ recipe().title }}</h3>
          <span class="text-xs font-medium px-2 py-1 rounded-full bg-slate-100 text-slate-600 whitespace-nowrap ml-2">
            {{ recipe().difficulty }}
          </span>
        </div>
        
        <p class="text-slate-500 text-sm mb-4 line-clamp-2">{{ recipe().description }}</p>

        <div class="flex items-center gap-3 text-xs text-slate-400 mb-4">
          <div class="flex items-center">
            <span class="material-icons-round text-sm mr-1">schedule</span>
            {{ recipe().prepTime }}
          </div>
          <div class="flex items-center">
            <span class="material-icons-round text-sm mr-1">local_fire_department</span>
            {{ recipe().calories }} kcal
          </div>
        </div>

        <div class="flex flex-wrap gap-1.5">
          @for (tag of recipe().dietaryTags; track tag) {
            <span class="px-2 py-0.5 rounded text-[10px] font-semibold tracking-wide bg-emerald-50 text-emerald-600 uppercase border border-emerald-100">
              {{ tag }}
            </span>
          }
        </div>
      </div>
      
      <div class="px-5 py-3 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-sm">
        <span class="text-slate-500">Missing {{ recipe().missingIngredients.length }} items</span>
        <span class="text-emerald-600 font-medium flex items-center group">
          Cook 
          <span class="material-icons-round text-base ml-1 group-hover:translate-x-0.5 transition-transform">arrow_forward</span>
        </span>
      </div>
    </div>
  `
})
export class RecipeCardComponent {
  recipe = input.required<Recipe>();
  onSelect = output<Recipe>();
}