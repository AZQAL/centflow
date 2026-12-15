export type SavingsActionState = {
  status: "idle" | "success" | "error";
  message: string;
  redirectTo?: string;
};
