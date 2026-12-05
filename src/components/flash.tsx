import { ERRORS, NOTICES } from "@/lib/notices";

export function Flash({ notice, error }: { notice?: string; error?: string }) {
  if (error) {
    const text = ERRORS[error] ?? (error.length < 200 ? error : "Something went wrong.");
    return (
      <p className="banner bad" role="alert">
        {text}
      </p>
    );
  }
  if (notice && NOTICES[notice]) {
    return (
      <p className="banner" role="status">
        {NOTICES[notice]}
      </p>
    );
  }
  return null;
}
