import { ArrowLeft, CalendarDays, Clock3, Pencil, Save, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { apiRequest, ApiError } from "../api";
import { ErrorMessage, LoadingState, SuccessMessage } from "../components/Feedback";
import StatusBadge from "../components/StatusBadge";
import { formatAppointmentDate, getLocalDateString } from "../date";
import type {
  Appointment,
  AppointmentResponse,
  AvailableSlotsResponse,
} from "../types";

interface AppointmentLocationState {
  message?: string;
}

export default function AppointmentPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const locationState = location.state as AppointmentLocationState | null;
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(locationState?.message ?? "");

  useEffect(() => {
    let active = true;
    if (!id) {
      setError("Appointment ID is missing.");
      setIsLoading(false);
      return;
    }

    apiRequest<{ appointment: Appointment }>(`/appointments/${id}`)
      .then(({ appointment: result }) => {
        if (!active) {
          return;
        }
        setAppointment(result);
        setDate(result.date);
        setTimeSlot(result.timeSlot);
        setTitle(result.title ?? "");
        setNotes(result.notes ?? "");
      })
      .catch((caught: unknown) => {
        if (active) {
          setError(
            caught instanceof ApiError
              ? caught.message
              : "Could not load this appointment.",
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
  }, [id]);

  useEffect(() => {
    let active = true;
    if (!isEditing || !date) {
      return () => {
        active = false;
      };
    }

    setIsLoadingSlots(true);
    apiRequest<AvailableSlotsResponse>(
      `/appointments/available-slots?date=${encodeURIComponent(date)}`,
    )
      .then((result) => {
        if (active) {
          setAvailableSlots(result.availableSlots);
        }
      })
      .catch((caught: unknown) => {
        if (active) {
          setError(
            caught instanceof ApiError
              ? caught.message
              : "Could not load appointment times.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setIsLoadingSlots(false);
        }
      });

    return () => {
      active = false;
    };
  }, [date, isEditing]);

  async function saveChanges(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!id) {
      return;
    }

    setError("");
    setSuccess("");
    setIsSaving(true);
    try {
      const result = await apiRequest<AppointmentResponse>(`/appointments/${id}`, {
        method: "PUT",
        body: { date, timeSlot, title, notes },
      });
      setAppointment(result.appointment);
      setIsEditing(false);
      setSuccess(result.message);
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Could not update this appointment.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function cancelAppointment(): Promise<void> {
    if (!id || !window.confirm("Cancel this appointment? This will release the time slot.")) {
      return;
    }

    setError("");
    setSuccess("");
    setIsSaving(true);
    try {
      const result = await apiRequest<AppointmentResponse>(
        `/appointments/${id}/cancel`,
        { method: "PATCH" },
      );
      setAppointment(result.appointment);
      setIsEditing(false);
      setSuccess(result.message);
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Could not cancel this appointment.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return <LoadingState label="Loading appointment…" />;
  }

  const isEditable =
    appointment?.status === "Pending" || appointment?.status === "Confirmed";
  const slotOptions = Array.from(
    new Set([
      ...availableSlots,
      ...(appointment?.date === date ? [appointment.timeSlot] : []),
    ]),
  ).sort();

  return (
    <div className="page-stack">
      <Link className="back-link" to="/dashboard"><ArrowLeft size={16} /> Back to appointments</Link>
      <section className="page-heading-row">
        <div>
          <p className="eyebrow">APPOINTMENT DETAILS</p>
          <h1>{appointment?.title || "Your appointment"}</h1>
          <p className="page-subtitle">Review your booking or make a change.</p>
        </div>
        {appointment && <StatusBadge status={appointment.status} />}
      </section>

      {error && <ErrorMessage>{error}</ErrorMessage>}
      {success && <SuccessMessage>{success}</SuccessMessage>}

      {appointment && (
        <section className="content-card detail-card">
          {isEditing ? (
            <form className="form-stack" onSubmit={saveChanges}>
              <label className="field">
                <span><CalendarDays size={16} /> Date</span>
                <input
                  className="text-input"
                  type="date"
                  value={date}
                  min={getLocalDateString()}
                  onChange={(event) => {
                    setDate(event.target.value);
                    setTimeSlot("");
                  }}
                  required
                />
              </label>
              <label className="field">
                <span><Clock3 size={16} /> Time</span>
                {isLoadingSlots ? (
                  <LoadingState label="Checking availability…" />
                ) : (
                  <select
                    className="text-input"
                    value={timeSlot}
                    onChange={(event) => setTimeSlot(event.target.value)}
                    required
                  >
                    <option value="" disabled>Select an available time</option>
                    {slotOptions.map((slot) => (
                      <option key={slot} value={slot}>{slot}</option>
                    ))}
                  </select>
                )}
              </label>
              <label className="field">
                <span>Title <small>Optional</small></span>
                <input
                  className="text-input"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  maxLength={120}
                />
              </label>
              <label className="field">
                <span>Notes <small>Optional</small></span>
                <textarea
                  className="text-input textarea"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  maxLength={1000}
                  rows={4}
                />
              </label>
              <div className="form-actions">
                <button className="button button-primary" disabled={isSaving || isLoadingSlots}>
                  <Save size={16} /> {isSaving ? "Saving…" : "Save changes"}
                </button>
                <button
                  className="button button-quiet"
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setDate(appointment.date);
                    setTimeSlot(appointment.timeSlot);
                    setTitle(appointment.title ?? "");
                    setNotes(appointment.notes ?? "");
                    setError("");
                  }}
                >
                  <X size={16} /> Discard
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className="detail-date-block">
                <span className="summary-icon"><CalendarDays size={19} /></span>
                <div>
                  <span className="detail-label">DATE & TIME</span>
                  <strong>{formatAppointmentDate(appointment.date)}</strong>
                  <span>{appointment.timeSlot}</span>
                </div>
              </div>
              {appointment.notes && (
                <div className="detail-notes">
                  <span className="detail-label">NOTES</span>
                  <p>{appointment.notes}</p>
                </div>
              )}
              <div className="detail-actions">
                <button
                  className="button button-primary"
                  type="button"
                  disabled={!isEditable || isSaving}
                  onClick={() => setIsEditing(true)}
                >
                  <Pencil size={16} /> Edit appointment
                </button>
                <button
                  className="button button-danger"
                  type="button"
                  disabled={!isEditable || isSaving}
                  onClick={cancelAppointment}
                >
                  Cancel appointment
                </button>
              </div>
              {!isEditable && (
                <p className="field-hint">
                  Cancelled and completed appointments can no longer be changed.
                </p>
              )}
            </>
          )}
        </section>
      )}
    </div>
  );
}
