export interface AuthResponse {
  token: string;
  user: {
    id: string;
    name: string;
    role: 'parent' | 'child';
    linkCode?: string;  // Only for parent users
    parentId?: string;  // Only for child users
  };
}

export interface SpendResponse {
  balance: number;
  transaction?: Transaction; 
}
export interface User {
  id: string;
  name: string;
  email?: string;
  role: 'parent' | 'child';
  balance?: number;
  monthlyBudget?: number;
  linkCode?: string;
  parentId?: string;
}

export interface Child {
  _id: string;
  name: string;
  email: string;
  balance: number;
  monthlyBudget: number;
}

export interface Transaction {
  _id: string;
  user: string;
  type: 'in' | 'out';
  amount: number;
  description: string;
  category?: string;
  notes?: string;
  date: Date;
  balance:number;
}

export interface Request {
  _id: string;
  child: string | { _id: string; name: string };
  amount: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  date: Date;
}

export interface Goal {
  _id: string;
  child: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline: Date;
  description?: string;
  createdAt: Date;
}

export interface ChildDetailsResponse {
  _id: string;
  name: string;
  balance: number;
  monthlyBudget: number;
  monthlySpent: number;
  transactions: Transaction[];
}

export interface BalanceResponse {
  balance: number;
}

export interface MessageResponse {
  msg: string;
  balance?: number;
  monthlyBudget?: number;
}

export interface RequestMoneyResponse {
  msg: string;
  request: Request;
}

export interface SpendMoneyResponse {
  msg: string;
  balance: number;
}

export interface ContributeGoalResponse {
  msg: string;
  currentAmount: number;
}

export interface SetAllowanceResponse {
  msg: string;
  balance: number;
}

export interface SetBudgetResponse {
  msg: string;
  monthlyBudget: number;
}

export interface ApproveRejectResponse {
  msg: string;
}