/**
 * API service for communicating with the backend
 */

import { Category, CategoryFormData, Expense, ExpenseFormData } from "../types";

const API_BASE_URL = "http://localhost:3000/api";

async function getErrorMessage(
  response: Response,
  fallback: string,
): Promise<string> {
  try {
    const data = await response.json();
    if (Array.isArray(data.errors) && data.errors.length > 0) {
      return data.errors.join(", ");
    }
  } catch {
    // Keep the original fallback if the response is not JSON.
  }

  return fallback;
}

/**
 * Fetch all expenses
 */
export async function fetchExpenses(): Promise<Expense[]> {
  const response = await fetch(`${API_BASE_URL}/expenses`);
  if (!response.ok) {
    throw new Error("Failed to fetch expenses");
  }
  return response.json();
}

/**
 * Fetch expenses for a specific year and month
 */
export async function getExpenses(
  year: number,
  month: number,
): Promise<Expense[]> {
  const response = await fetch(
    `${API_BASE_URL}/expenses?year=${year}&month=${month}`,
  );
  if (!response.ok) {
    throw new Error("Failed to fetch expenses");
  }
  return response.json();
}

/**
 * Fetch all categories
 */
export async function fetchCategories(): Promise<Category[]> {
  const response = await fetch(`${API_BASE_URL}/categories`);
  if (!response.ok) {
    throw new Error("Failed to fetch categories");
  }
  return response.json();
}

/**
 * Create a new category
 */
export async function createCategory(
  data: CategoryFormData,
): Promise<Category> {
  const response = await fetch(`${API_BASE_URL}/categories`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ category: { name: data.name.trim() } }),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to create category");
    throw new Error(message);
  }

  return response.json();
}

async function buildExpensePayload(data: Partial<ExpenseFormData>) {
  const expenseData: {
    description?: string;
    amount?: string;
    category_id?: number;
    date?: string;
  } = {};

  if (data.description !== undefined) {
    expenseData.description = data.description;
  }

  if (data.amount !== undefined) {
    expenseData.amount = data.amount;
  }

  if (data.date !== undefined) {
    expenseData.date = data.date;
  }

  if (data.category !== undefined) {
    const categories = await fetchCategories();
    const selectedCategory = categories.find(
      (category) => category.name === data.category,
    );

    if (!selectedCategory) {
      throw new Error("Selected category could not be found");
    }

    expenseData.category_id = selectedCategory.id;
  }

  return expenseData;
}

/**
 * Create a new expense
 */
export async function createExpense(data: ExpenseFormData): Promise<Expense> {
  const expenseData = await buildExpensePayload(data);

  const response = await fetch(`${API_BASE_URL}/expenses`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ expense: expenseData }),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to create expense");
    throw new Error(message);
  }

  return response.json();
}

/**
 * Update an existing expense
 */
export async function updateExpense(
  id: number,
  data: Partial<ExpenseFormData>,
): Promise<Expense> {
  const expenseData = await buildExpensePayload(data);

  const response = await fetch(`${API_BASE_URL}/expenses/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ expense: expenseData }),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Failed to update expense");
    throw new Error(message);
  }

  return response.json();
}

/**
 * Delete an expense
 */
export async function deleteExpense(id: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/expenses/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Failed to delete expense");
  }
}
