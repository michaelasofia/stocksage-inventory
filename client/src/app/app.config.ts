import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http'; // ADD THIS
import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor'; // ADD THIS

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    // FIX: This enables the interceptor for all your database calls
    provideHttpClient(
      withInterceptors([authInterceptor])
    )
  ]
};