import { Component, input, output, signal, computed } from '@angular/core';
import { Recipe } from '../services/gemini.service';
import { StoreService } from '../services/store.service';

@Component({
  selector: 'app-cooking-mode',
  template: `
    <div class="fixed inset-0 bg-slate-900/95 z-50 flex flex-col text-white animate-fade-in">
      <!-- Header -->
      <div class="flex items-center justify-between p-4 md:p-6 border-b border-white/10">
        <div class="flex items-center gap-4">
          <button (click)="close.emit()" class="p-2 hover:bg-white/10 rounded-full transition-colors">
            <span class="material-icons-round text-2xl">close</span>
          </button>
          <div>
            <h2 class="text-xl font-bold">{{ recipe().title }}</h2>
            <p class="text-white/60 text-sm">Step {{ currentStep() + 1 }} of {{ recipe().steps.length }}</p>
          </div>
        </div>
        
        <div class="flex items-center gap-3">
           <button (click)="toggleReadAloud()" 
                   [class.text-emerald-400]="isReading()"
                   class="p-3 bg-white/10 rounded-full hover:bg-white/20 transition-colors" title="Read Aloud">
            <span class="material-icons-round">{{ isReading() ? 'volume_up' : 'volume_off' }}</span>
          </button>
        </div>
      </div>

      <!-- Content -->
      <div class="flex-1 flex flex-col items-center justify-center p-6 md:p-12 overflow-y-auto text-center">
        <div class="max-w-3xl w-full">
          <div class="mb-8">
            <span class="inline-block px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-sm font-medium mb-4 border border-emerald-500/30">
              Step {{ currentStep() + 1 }}
            </span>
            <h3 class="text-3xl md:text-5xl font-medium leading-tight transition-all duration-300">
              {{ recipe().steps[currentStep()] }}
            </h3>
          </div>
        </div>
      </div>

      <!-- Controls -->
      <div class="p-6 md:p-8 border-t border-white/10 bg-slate-900">
        <div class="max-w-3xl mx-auto flex items-center justify-between gap-4">
          <button 
            (click)="prevStep()" 
            [disabled]="currentStep() === 0"
            class="px-6 py-3 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all font-medium flex items-center">
            <span class="material-icons-round mr-2">arrow_back</span>
            Previous
          </button>

          <div class="flex gap-1">
            @for (step of recipe().steps; track $index) {
              <div class="h-1.5 rounded-full transition-all duration-300" 
                   [class.w-8]="currentStep() === $index"
                   [class.bg-emerald-500]="currentStep() === $index"
                   [class.w-2]="currentStep() !== $index"
                   [class.bg-white/20]="currentStep() !== $index">
              </div>
            }
          </div>

          <button 
            (click)="nextStep()" 
            [disabled]="currentStep() === recipe().steps.length - 1"
            class="px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-30 disabled:bg-slate-700 disabled:cursor-not-allowed transition-all font-bold text-white flex items-center">
            Next
            <span class="material-icons-round ml-2">arrow_forward</span>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .animate-fade-in { animation: fadeIn 0.3s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: scale(0.98); } to { opacity: 1; transform: scale(1); } }
  `]
})
export class CookingModeComponent {
  recipe = input.required<Recipe>();
  close = output<void>();

  currentStep = signal(0);
  isReading = signal(false);
  synth = window.speechSynthesis;

  constructor(private store: StoreService) {}

  nextStep() {
    if (this.currentStep() < this.recipe().steps.length - 1) {
      this.currentStep.update(v => v + 1);
      this.speakCurrentStep();
    }
  }

  prevStep() {
    if (this.currentStep() > 0) {
      this.currentStep.update(v => v - 1);
      this.speakCurrentStep();
    }
  }

  toggleReadAloud() {
    this.isReading.update(v => !v);
    if (this.isReading()) {
      this.speakCurrentStep();
    } else {
      this.synth.cancel();
    }
  }

  speakCurrentStep() {
    this.synth.cancel();
    if (!this.isReading()) return;

    const text = this.recipe().steps[this.currentStep()];
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    this.synth.speak(utterance);
  }
}