
import api from "./api";

export type ExpenseCategory =
  | "food"
  | "travel"
  | "rent"
  | "groceries"
  | "utilities"
  | "entertainment"
  | "fuel"
  | "shopping"
  | "medical"
  | "subscription"
  | "other";

export type SplitType =
  | "equal"
  | "exact"
  | "percentage"
  | "shares";

export interface ExpenseParticipantInput {
  userId?: string;
  friendId?: string;
}

export interface ExpensePayerInput extends ExpenseParticipantInput {
  amountPaid: string;
}

export interface ExpenseSplitInput extends ExpenseParticipantInput {
  splitValue: string | number;
}

export interface CreateGroupExpenseInput {
  title: string;
  description?: string | null;
  amount: string;
  currency: string;
  expenseDate: string;
  category: ExpenseCategory;
  splitType: SplitType;
  groupId: string;
  receiptUrl?: string | null;
  notes?: string | null;
  payers: ExpensePayerInput[];
  splits?: ExpenseSplitInput[];
}

export type CreateFriendExpenseInput = Omit<
  CreateGroupExpenseInput,
  "groupId"
> & {
  friendId: string;
};

export interface ExpenseParticipant {
  id: string;
  name: string;
  email: string;
}

export interface ExpensePayer {
  id: string;
  expenseId: string;
  userId: string | null;
  friendId: string | null;
  amountPaid: string;
  user: ExpenseParticipant | null;
  friend: ExpenseParticipant | null;
}

export interface ExpenseSplit {
  id: string;
  expenseId: string;
  userId: string | null;
  friendId: string | null;
  amountOwed: string;
  splitValue: string | null;
  user: ExpenseParticipant | null;
  friend: ExpenseParticipant | null;
}

export interface ExpenseDetails {
  id: string;
  title: string;
  description: string | null;
  amount: string;
  currency: string;
  expenseDate: string;
  category: ExpenseCategory;
  splitType: SplitType;
  groupId: string | null;
  friendId: string | null;
  receiptUrl: string | null;
  createdBy: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  payers: ExpensePayer[];
  splits: ExpenseSplit[];
}

export interface UpdateExpenseInput {
  title?: string;
  description?: string | null;
  amount?: string;
  expenseDate?: string;
  category?: ExpenseCategory;
  splitType?: SplitType;
  receiptUrl?: string | null;
  notes?: string | null;
  payers?: ExpensePayerInput[];
  splits?: ExpenseSplitInput[];
}

export interface ExpenseParticipantInput {
  userId?: string;
  friendId?: string;
  name: string;
}

export const createGroupExpense = async (
  data: CreateGroupExpenseInput
) => {
  const response = await api.post("/expenses", data);
  return response.data;
};

export const createFriendExpense = async (
  data: CreateFriendExpenseInput
) => {
  const response = await api.post("/expenses", data);
  return response.data;
};

export const getExpenseDetails = async (
  expenseId: string
): Promise<ExpenseDetails> => {
  const response = await api.get(`/expenses/${expenseId}`);
  return response.data.data;
};

export const deleteExpense = async (expenseId: string) => {
  const response = await api.delete(`/expenses/${expenseId}`);
  return response.data;
};

export const updateExpense = async (
  expenseId: string,
  data: UpdateExpenseInput
) => {
  const response = await api.patch(`/expenses/${expenseId}`, data);
  return response.data;
};
