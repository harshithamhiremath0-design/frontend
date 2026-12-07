import type { AppointmentStatus } from "../types";

export default function StatusBadge({
  status,
}: {
  status: AppointmentStatus;
}) {
  return <span className={`status-badge status-${status.toLowerCase()}`}>{status}</span>;
}
