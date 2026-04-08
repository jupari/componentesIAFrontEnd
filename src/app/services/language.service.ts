import { inject, Injectable, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

const LANG_KEY = 'app_lang';

@Injectable({
  providedIn: 'root',
})
export class LanguageService {
  private readonly translate = inject(TranslateService);
  private readonly _currentLang = signal<string>('es');

  constructor() {
    this.translate.setDefaultLang('es');
    const initialLang = localStorage.getItem(LANG_KEY) || 'es';
    this.setLanguage(initialLang);
  }

  get currentLang() {
    return this._currentLang.asReadonly();
  }

  setLanguage(lang: string) {
    this._currentLang.set(lang);
    this.translate.use(lang).subscribe();
    localStorage.setItem(LANG_KEY, lang);
  }
}
