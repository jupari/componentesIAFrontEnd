import { HttpContextToken, HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, finalize, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { ToastService } from '../../services/toast.service';
import { LoadingService } from '../../services/loading.service';

/** Set to true on a request to suppress the error toast and loading indicator. */
export const SILENT_REQUEST = new HttpContextToken<boolean>(() => false);

export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.includes('/api/')) {
    return next(req);
  }

  const silent  = req.context.get(SILENT_REQUEST);
  const toast   = inject(ToastService);
  const loading = inject(LoadingService);
  const router  = inject(Router);

  if (!silent) loading.start();

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (!silent) {
        switch (err.status) {
          case 401:
            router.navigate(['/login']);
            toast.error('Session expired. Please sign in again.');
            break;
          case 403:
            toast.error('You do not have permission to perform this action.');
            break;
          case 404:
            toast.error('The requested resource was not found.');
            break;
          case 0:
            toast.error('Cannot connect to the server. Check your network connection.');
            break;
          default: {
            const message = err.error?.detail ?? err.error?.message ?? 'An unexpected error occurred.';
            toast.error(message);
          }
        }
      }
      return throwError(() => err);
    }),
    finalize(() => { if (!silent) loading.stop(); })
  );
};
