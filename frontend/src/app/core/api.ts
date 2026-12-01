import { HttpErrorResponse } from '@angular/common/http';
import { ApiError } from './models';

/** URL de l'API Spring Boot. */
export const API_URL = 'http://localhost:8080/api';

/** Extrait un message lisible d'une erreur HTTP. */
export function errorMessage(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) {
      return 'Serveur injoignable. Vérifiez que le backend Spring Boot est démarré.';
    }
    const body = err.error as ApiError | null;
    if (body?.fieldErrors && Object.keys(body.fieldErrors).length) {
      return Object.values(body.fieldErrors)[0];
    }
    if (body?.message) return body.message;
  }
  return 'Une erreur inattendue est survenue.';
}

export function fieldErrors(err: unknown): Record<string, string> {
  if (err instanceof HttpErrorResponse) {
    return (err.error as ApiError | null)?.fieldErrors ?? {};
  }
  return {};
}
