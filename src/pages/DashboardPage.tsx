import { ArrowUpRight, CalendarPlus, Clock3 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest, ApiError } from "../api";
import { ErrorMessage, LoadingState } from "../components/Feedback";
import StatusBadge from "../components/StatusBadge";
import { formatAppointmentDate } from "../date";
import type { Appointment, AppointmentListResponse } from "../types";

export default function DashboardPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest<AppointmentListResponse>("/appointments")
      .then((result) => {
        if (active) {
          setAppointments(result.appointments);
        }
      })
      .catch((caught: unknown) => {
        if (active) {
          setError(
            caught instanceof ApiError
              ? caught.message
              : "Could not load your appointments.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const upcoming = appointments.filter(
    (appointment) => appointment.status === "Pending" || appointment.status === "Confirmed",
  );

  return (
    <div className="page-stack">
      <section className="page-heading-row">
        <div>
          <p className="eyebrow">YOUR SCHEDULE</p>
          <h1>My appointments</h1>
          <p className="page-subtitle">A clear view of what's coming up.</p>
        </div>
        <Link className="button button-primary" to="/appointments/new">
          <CalendarPlus size={17} />
          Book appointment
        </Link>
      </section>

      <div className="summary-grid">
        <article className="summary-card">
          <span className="summary-icon"><CalendarPlus size={18} /></span>
          <span className="summary-label">Upcoming</span>
          <strong>{upcoming.length.toString().padStart(2, "0")}</strong>
          <span className="summary-hint">appointments</span>
        </article>
        <article className="summary-card">
          <span className="summary-icon summary-icon-green"><Clock3 size={18} /></span>
          <span className="summary-label">All bookings</span>
          <strong>{appointments.length.toString().padStart(2, "0")}</strong>
          <span className="summary-hint">on your schedule</span>
        </article>
        <article className="summary-note">
          <span className="eyebrow">A LITTLE REMINDER</span>
          <p>Your time is valuable. Keep your calendar working for you.</p>
          <span className="note-spark">✳</span>
        </article>
      </div>

      <section className="content-card">
        <div className="content-card-heading">
          <div>
            <h2>All appointments</h2>
            <p>Manage your upcoming and past bookings.</p>
          </div>
          <span className="count-pill">{appointments.length}</span>
        </div>
        {error && <ErrorMessage>{error}</ErrorMessage>}
        {isLoading ? (
          <LoadingState label="Loading your schedule…" />
        ) : appointments.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon"><CalendarPlus size={22} /></span>
            <h3>Your calendar is clear</h3>
            <p>Choose a time that works for you to get started.</p>
            <Link className="button button-secondary" to="/appointments/new">
              Find a time <ArrowUpRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="appointment-list">
            {appointments.map((appointment) => (
              <Link
                className="appointment-row"
                key={appointment.id}
                to={`/appointments/${appointment.id}`}
              >
                <span className="appointment-date-mark">
                  <strong>{new Date(`${appointment.date}T00:00:00`).getDate()}</strong>
                  <span>
                    {new Date(`${appointment.date}T00:00:00`).toLocaleDateString(undefined, {
                      month: "short",
                    })}
                  </span>
                </span>
                <span className="appointment-row-main">
                  <strong>{appointment.title || "Appointment"}</strong>
                  <span>{formatAppointmentDate(appointment.date)}</span>
                </span>
                <span className="appointment-row-time">{appointment.timeSlot}</span>
                <StatusBadge status={appointment.status} />
                <ArrowUpRight className="row-arrow" size={17} />
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
