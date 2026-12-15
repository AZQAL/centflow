export type TransactionType = "income" | "expense";

export const TRANSACTION_CATEGORIES: Record<TransactionType, readonly string[]> = {
  expense: [
    "Makan & Minuman",
    "Transport",
    "Belanja",
    "Tagihan",
    "Hiburan",
    "Kesehatan",
    "Pendidikan",
    "Lainnya",
  ],
  income: ["Gaji", "Bonus", "Usaha", "Hadiah", "Lainnya"],
};

export function isTransactionType(value: unknown): value is TransactionType {
  return value === "income" || value === "expense";
}

export function isCategoryForType(
  type: TransactionType,
  category: string,
): boolean {
  return TRANSACTION_CATEGORIES[type].includes(category);
}
