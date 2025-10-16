import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { 
  Transaction, 
  Goal, 
  Request, 
  BalanceResponse,
  RequestMoneyResponse,
  SpendMoneyResponse,
  ContributeGoalResponse
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class ChildService {
  private apiUrl = 'http://localhost:5000/api/child';

  constructor(private http: HttpClient) {}

  // --- Balance ---
  getBalance(): Observable<BalanceResponse> {
    return this.http.get<BalanceResponse>(`${this.apiUrl}/balance`)
      .pipe(catchError(this.handleError));
  }

  // --- Transactions ---
  getTransactions(): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${this.apiUrl}/transactions`)
      .pipe(catchError(this.handleError));
  }

  spendMoney(
    amount: number, 
    description: string, 
    category: string, 
    notes?: string
  ): Observable<SpendMoneyResponse> {
    return this.http.post<SpendMoneyResponse>(
      `${this.apiUrl}/spend`, 
      { amount, description, category, notes }
    ).pipe(catchError(this.handleError));
  }

  // --- Money Requests ---
  getRequests(): Observable<Request[]> {
    return this.http.get<Request[]>(`${this.apiUrl}/requests`)
      .pipe(catchError(this.handleError));
  }

  requestMoney(amount: number, reason: string): Observable<RequestMoneyResponse> {
    return this.http.post<RequestMoneyResponse>(
      `${this.apiUrl}/request-money`, 
      { amount, reason }
    ).pipe(catchError(this.handleError));
  }

  // --- Goals ---
  getGoals(): Observable<Goal[]> {
    return this.http.get<Goal[]>(`${this.apiUrl}/goals`)
      .pipe(catchError(this.handleError));
  }

  createGoal(
    title: string, 
    targetAmount: number, 
    deadline: string, 
    description?: string
  ): Observable<Goal> {
    return this.http.post<Goal>(
      `${this.apiUrl}/goals`, 
      { title, targetAmount, deadline, description }
    ).pipe(catchError(this.handleError));
  }

  contributeToGoal(goalId: string, amount: number): Observable<ContributeGoalResponse> {
    return this.http.post<ContributeGoalResponse>(
      `${this.apiUrl}/goals/${goalId}/contribute`, 
      { amount }
    ).pipe(catchError(this.handleError));
  }

  // --- Error handling ---
  private handleError(error: any): Observable<never> {
    console.error('Child API error:', error);
    const msg = error.error?.msg || error.error?.message || 'Child operation failed';
    return throwError(() => new Error(msg));
  }
}