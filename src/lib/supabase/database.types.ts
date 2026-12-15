import type { TransactionType } from "@/lib/transaction-options";

export type Database = {
  public: {
    Tables: {
      transactions: {
        Row: {
          id: string;
          type: TransactionType;
          amount: number;
          category: string;
          note: string | null;
          occurred_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          type: TransactionType;
          amount: number;
          category: string;
          note?: string | null;
          occurred_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          type?: TransactionType;
          amount?: number;
          category?: string;
          note?: string | null;
          occurred_at?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      settings: {
        Row: {
          id: number;
          initial_balance: number;
          display_name: string;
        };
        Insert: {
          id?: number;
          initial_balance?: number;
          display_name?: string;
        };
        Update: {
          id?: number;
          initial_balance?: number;
          display_name?: string;
        };
        Relationships: [];
      };
      savings_goals: {
        Row: {
          id: string;
          name: string;
          target: number;
          note: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          target: number;
          note?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          target?: number;
          note?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      savings_deposits: {
        Row: {
          id: string;
          goal_id: string;
          amount: number;
          note: string | null;
          deposited_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          goal_id: string;
          amount: number;
          note?: string | null;
          deposited_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          goal_id?: string;
          amount?: number;
          note?: string | null;
          deposited_at?: string;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
