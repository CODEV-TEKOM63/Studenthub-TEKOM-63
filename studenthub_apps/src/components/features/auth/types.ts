export type ActivateState = {
  status:
    | "idle"
    | "success"
    | "domain_error"
    | "not_in_roster"
    | "already_sent"
    | "disabled"
    | "rate_limited";
  email?: string;
};

export type LoginState = {
  status: "idle" | "invalid" | "rate_limited" | "disabled" | "expired";
  retryAfter?: number; // detik
  fieldErrors?: { nim?: string; password?: string };
  nim?: string;
};
