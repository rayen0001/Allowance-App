import { HttpEvent, HttpHandlerFn, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { Observable, from } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { Preferences } from '@capacitor/preferences';

export const authInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn): Observable<HttpEvent<unknown>> => {
  return from(Preferences.get({ key: 'token' })).pipe(
    switchMap(({ value: token }) => {
      let authReq = req;
      if (token) {
        authReq = req.clone({
          setHeaders: { Authorization: `Bearer ${token}` }
        });
      }
      return next(authReq);
    }),

    catchError(err => {
      console.error('AuthInterceptor: Error reading token', err);
      return next(req); 
    })
  );
};