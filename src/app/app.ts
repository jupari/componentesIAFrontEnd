import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LanguageService } from './services/language.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: '<router-outlet />',
  styles: [],
})
export class App {
  constructor() {
    // Inject LanguageService to ensure it's initialized at startup
    inject(LanguageService);
  }
}
