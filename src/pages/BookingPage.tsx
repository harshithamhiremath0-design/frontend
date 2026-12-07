import { ArrowLeft, CalendarDays, Check, Clock3 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest, ApiError } from "../api";
import { ErrorMessage, LoadingState, SuccessMessage } from "../components/Feedback";
import { getLocalDateString } from "../date";
import type {
  AppointmentResponse,
  AvailableSlotsResponse,
} from "../types";

export default function BookingPage() {
  const navigate = useNavigate();
  const [date, setDate] = useState(getLocalDateString());
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [selectedTime, setSelectedTime] = useState("");
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    setSelectedTime("");
    setError("");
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
          setAvailableSlots([]);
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
  }, [date]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!selectedTime) {
      setError("Choose an available time slot before booking.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await apiRequest<AppointmentResponse>("/appointments", {
        method: "POST",
        body: {
          date,
          timeSlot: selectedTime,
          ...(title.trim() ? { title: title.trim() } : {}),
          ...(notes.trim() ? { notes: notes.trim() } : {}),
        },
      });
      setSuccess(result.message);
      navigate(`/appointments/${result.appointment.id}`, {
        replace: true,
        state: { message: result.message },
      });
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Could not book this appointment.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="page-stack">
      <Link className="back-link" to="/dashboard"><ArrowLeft size={16} /> Back to appointments</Link>
      <section className="page-heading">
        <p className="eyebrow">MAKE SOME ROOM</p>
        <h1>Book an appointment</h1>
        <p className="page-subtitle">Pick a date, find an open time, and you're all set.</p>
      </section>

      <section className="content-card booking-card">
        {error && <ErrorMessage>{error}</ErrorMessage>}
        {success && <SuccessMessage>{success}</SuccessMessage>}
        <form className="form-stack" onSubmit={handleSubmit}>
          <label className="field">
            <span><CalendarDays size={16} /> Choose a date</span>
            <input
              className="text-input"
              type="date"
              value={date}
              min={getLocalDateString()}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </label>

          <div className="field">
            <span><Clock3 size={16} /> Available times</span>
            {isLoadingSlots ? (
              <LoadingState label="Checking availability…" />
            ) : availableSlots.length === 0 ? (
              <p className="field-hint">There are no open times on this date. Try another day.</p>
            ) : (
              <div className="slot-grid" aria-label="Available appointment times">
                {availableSlots.map((time) => (
                  <button
                    className={`slot-button${selectedTime === time ? " selected" : ""}`}
                    type="button"
                    key={time}
                    aria-pressed={selectedTime === time}
                    onClick={() => setSelectedTime(time)}
                  >
                    {selectedTime === time && <Check size={14} />}
                    {time}
                  </button>
                ))}
              </div>
            )}
          </div>

          <label className="field">
            <span>Appointment title <small>Optional</small></span>
            <input
              className="text-input"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="What is this appointment for?"
              maxLength={120}
            />
          </label>
          <label className="field">
            <span>Notes <small>Optional</small></span>
            <textarea
              className="text-input textarea"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Anything you'd like to remember…"
              maxLength={1000}
              rows={3}
            />
          </label>
          <button
            className="button button-primary booking-submit"
            disabled={isSubmitting || isLoadingSlots || !selectedTime}
          >
            {isSubmitting ? "Booking…" : "Confirm appointment"}
          </button>
        </form>
      </section>
    </div>
  );
}
