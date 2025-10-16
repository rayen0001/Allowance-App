import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { 
  Child, 
  Request, 
  ChildDetailsResponse,
  SetAllowanceResponse,
  SetBudgetResponse,
  ApproveRejectResponse
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class ParentService {
  private apiUrl = 'http://localhost:5000/api/parent';

  constructor(private http: HttpClient) {}

  // --- Children Management ---
  getChildren(): Observable<Child[]> {
    return this.http.get<Child[]>(`${this.apiUrl}/children`)
      .pipe(catchError(this.handleError));
  }

  getChildDetails(childId: string): Observable<ChildDetailsResponse> {
    return this.http.get<ChildDetailsResponse>(`${this.apiUrl}/children/${childId}`)
      .pipe(catchError(this.handleError));
  }

  // --- Allowance & Budget ---
  setAllowance(childId: string, amount: number): Observable<SetAllowanceResponse> {
    return this.http.post<SetAllowanceResponse>(
      `${this.apiUrl}/set-allowance`, 
      { childId, amount }
    ).pipe(catchError(this.handleError));
  }

  setBudget(childId: string, amount: number): Observable<SetBudgetResponse> {
    return this.http.post<SetBudgetResponse>(
      `${this.apiUrl}/set-budget`, 
      { childId, amount }
    ).pipe(catchError(this.handleError));
  }

  // --- Money Requests ---
  getPendingRequests(): Observable<Request[]> {
    return this.http.get<Request[]>(`${this.apiUrl}/requests`)
      .pipe(catchError(this.handleError));
  }

  approveRequest(requestId: string): Observable<ApproveRejectResponse> {
    return this.http.post<ApproveRejectResponse>(
      `${this.apiUrl}/requests/${requestId}/approve`, 
      {}
    ).pipe(catchError(this.handleError));
  }

  rejectRequest(requestId: string): Observable<ApproveRejectResponse> {
    return this.http.post<ApproveRejectResponse>(
      `${this.apiUrl}/requests/${requestId}/reject`, 
      {}
    ).pipe(catchError(this.handleError));
  }

  // --- Error handling ---
  private handleError(error: any): Observable<never> {
    console.error('Parent API error:', error);
    const msg = error.error?.msg || error.error?.message || 'Parent operation failed';
    return throwError(() => new Error(msg));
  }
}