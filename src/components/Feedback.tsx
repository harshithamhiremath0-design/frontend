import { AlertCircle, CheckCircle2, LoaderCircle } from "lucide-react";

export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="loading-state" role="status">
      <LoaderCircle size={20} className="spin" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorMessage({ children }: { children: string }) {
  return (
    <div className="feedback feedback-error" role="alert">
      <AlertCircle size={17} />
      <span>{children}</span>
    </div>
  );
}

export function SuccessMessage({ children }: { children: string }) {
  return (
    <div className="feedback feedback-success" role="status">
      <CheckCircle2 size={17} />
      <span>{children}</span>
    </div>
  );
}
