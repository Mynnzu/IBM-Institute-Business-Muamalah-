import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Users, X } from 'lucide-react';
import type { EventItem } from '../data/instituteData';
import { useContentStore } from '../lib/contentStore';
import { formatMyr } from '../lib/phase2Utils';

interface EventBookingModalProps {
  event: EventItem | null;
  onClose: () => void;
}

export function EventBookingModal({ event, onClose }: EventBookingModalProps) {
  const { submitEventBooking } = useContentStore();

  const [attendeeName, setAttendeeName] = useState('');
  const [organisation, setOrganisation] = useState('');
  const [email, setEmail] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [seats, setSeats] = useState(1);
  const [dietaryOrNotes, setDietaryOrNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<{ referenceCode: string; seats: number } | null>(null);

  useEffect(() => {
    if (!event) return;
    setError(null);
    setConfirmed(null);
    setSeats(1);
  }, [event?.id]);

  useEffect(() => {
    if (!event) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [event, onClose]);

  if (!event) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (
      attendeeName.trim().length < 2 ||
      organisation.trim().length < 2 ||
      !email.includes('@') ||
      contactNumber.trim().length < 5
    ) {
      setError('Please fill in your name, organisation, valid email, and contact number.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitEventBooking({
        eventId: event.id,
        eventTitle: event.programmeTitle,
        eventDateTime: event.dateTime,
        attendeeName,
        organisation,
        email,
        contactNumber,
        seats,
        dietaryOrNotes,
      });
      setConfirmed({ referenceCode: res.referenceCode, seats });
    } catch {
      setError('Could not complete your seat reservation right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-booking-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#182230]/65 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white border border-[#CBD5E1] rounded-[4px] w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        <div className="px-6 py-4 bg-[#0B2545] text-white flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#DEC084]">
              Online Seat Reservation
            </p>
            <h2 id="event-booking-title" className="mt-1 font-serif text-xl font-semibold text-white">
              {event.programmeTitle}
            </h2>
            <p className="mt-1 text-xs text-white/80 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-[#DEC084]" aria-hidden="true" />
                {event.dateTime}
              </span>
              <span>· {event.venue}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close seat booking modal"
            className="p-2 rounded-[4px] border border-white/25 text-white hover:bg-white/10 shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {confirmed ? (
            <div className="border border-[#166534]/35 bg-[#F0FDF4] rounded-[4px] p-6 space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-6 w-6 text-[#166534] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#166534]">
                    Seat Reservation Recorded
                  </p>
                  <h3 className="mt-1 font-serif text-xl font-semibold text-[#0B2545]">
                    Booking Reference: <span className="font-mono">{confirmed.referenceCode}</span>
                  </h3>
                  <p className="mt-2 text-sm text-[#242F41]/85 leading-relaxed">
                    We have reserved <strong>{confirmed.seats}</strong>{' '}
                    {confirmed.seats === 1 ? 'seat' : 'seats'} for{' '}
                    <strong>{attendeeName}</strong> ({organisation}). The InQ Secretariat will confirm
                    joining instructions and venue/Zoom links ahead of the session.
                  </p>
                </div>
              </div>
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-[#0B2545] hover:bg-[#182230] text-white text-sm font-semibold px-4 py-2.5 rounded-[4px]"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-[4px] px-4 py-2.5 text-[#242F41]">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Users className="h-3.5 w-3.5 text-[#8A6D1D]" aria-hidden="true" />
                  Capacity: {event.seatCapacity ?? 40} seats
                </span>
                <span className="font-semibold text-[#0B2545]">
                  Fee: {formatMyr(event.feeMyr ?? 0)}
                </span>
              </div>

              {error && (
                <div
                  role="alert"
                  className="border border-[#991B1B]/40 bg-[#FEF2F2] text-[#991B1B] rounded-[4px] px-3.5 py-2.5 text-sm"
                >
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="bkg-name"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
                  >
                    Attendee Name *
                  </label>
                  <input
                    id="bkg-name"
                    type="text"
                    required
                    value={attendeeName}
                    onChange={(e) => setAttendeeName(e.target.value)}
                    placeholder="Full name"
                    className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="bkg-org"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
                  >
                    Organisation *
                  </label>
                  <input
                    id="bkg-org"
                    type="text"
                    required
                    value={organisation}
                    onChange={(e) => setOrganisation(e.target.value)}
                    placeholder="Institution / Company / NGO"
                    className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="bkg-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
                  >
                    Official Email *
                  </label>
                  <input
                    id="bkg-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@organisation.org.my"
                    className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="bkg-phone"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
                  >
                    Phone / WhatsApp *
                  </label>
                  <input
                    id="bkg-phone"
                    type="tel"
                    required
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    placeholder="+60 12-345 6789"
                    className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="bkg-seats"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
                  >
                    Seats (1–50) *
                  </label>
                  <input
                    id="bkg-seats"
                    type="number"
                    min={1}
                    max={50}
                    required
                    value={seats}
                    onChange={(e) => setSeats(Math.max(1, Math.min(50, Number(e.target.value) || 1)))}
                    className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2.5 text-sm tabular-nums"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="bkg-notes"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
                  >
                    Dietary or Accessibility Notes (Optional)
                  </label>
                  <input
                    id="bkg-notes"
                    type="text"
                    value={dietaryOrNotes}
                    onChange={(e) => setDietaryOrNotes(e.target.value)}
                    placeholder="e.g. Vegetarian meal, group invoice required"
                    className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="border border-[#CBD5E1] bg-white hover:border-[#242F41] text-[#242F41] text-sm font-medium px-4 py-2.5 rounded-[4px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-[#8A6D1D] hover:bg-[#725916] disabled:opacity-60 text-white text-sm font-semibold px-5 py-2.5 rounded-[4px]"
                >
                  {submitting ? 'Reserving...' : 'Confirm Seat Reservation'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
