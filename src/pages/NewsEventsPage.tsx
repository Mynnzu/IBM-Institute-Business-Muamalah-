import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, X } from 'lucide-react';
import { PAST_RECORDINGS, UPCOMING_EVENTS, type EventItem } from '../data/instituteData';
import { validateQuickEnquiry, type QuickEnquiryErrors, type QuickEnquiryValues } from '../lib/filters';
import { MediaPlaceholder, SampleTag } from '../components/SampleTag';

export function NewsEventsPage() {
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [values, setValues] = useState<QuickEnquiryValues>({
    name: '',
    organisation: '',
    email: '',
    notes: '',
  });
  const [errors, setErrors] = useState<QuickEnquiryErrors>({});
  const [registered, setRegistered] = useState(false);

  useEffect(() => {
    if (!selectedEvent) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedEvent(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedEvent]);

  const openModal = (eventItem: EventItem) => {
    setSelectedEvent(eventItem);
    setValues({ name: '', organisation: '', email: '', notes: '' });
    setErrors({});
    setRegistered(false);
  };

  const closeModal = () => {
    setSelectedEvent(null);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateQuickEnquiry(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length === 0) {
      setRegistered(true);
    }
  };

  return (
    <div>
      {/* Header */}
      <section className="border-b border-[#CBD5E1] bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-12 lg:py-14">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5D4F8A]">
            News and Events
          </p>
          <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-[#242F41] max-w-3xl leading-tight">
            Upcoming forums, intellectual discourse, and recorded briefings.
          </h1>
          <p className="mt-4 text-[18px] text-[#242F41]/85 max-w-[64ch] leading-relaxed">
            Browse scheduled institute gatherings in Malaysia and access archived recordings from
            recent seminars.
          </p>
        </div>
      </section>

      {/* Upcoming Events */}
      <section className="border-b border-[#CBD5E1] bg-[#F5F6F7]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14">
          <div className="flex items-center justify-between border-b border-[#CBD5E1] pb-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#242F41]">
              Upcoming Events
            </h2>
            <span className="text-sm text-[#242F41]/75 tabular-nums">
              {UPCOMING_EVENTS.length} scheduled sessions
            </span>
          </div>

          <div className="mt-6 space-y-5">
            {UPCOMING_EVENTS.map((evt) => (
              <article
                key={evt.id}
                className="border border-[#CBD5E1] bg-white rounded-[4px] p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
              >
                {/* Date Block */}
                <div className="lg:col-span-2 border border-[#CBD5E1] bg-[#F5F6F7] rounded-[4px] p-4 text-left">
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#5D4F8A]">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Date</span>
                  </div>
                  <p className="mt-2 font-serif text-3xl font-semibold text-[#242F41] tabular-nums">
                    {evt.day}
                  </p>
                  <p className="text-sm font-medium text-[#242F41]/80">{evt.monthYear}</p>
                </div>

                {/* Details */}
                <div className="lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#242F41]/75">
                    <span className="font-semibold text-[#3F6B80]">{evt.format}</span>
                    {evt.isSample && <SampleTag />}
                  </div>
                  <h3 className="mt-2 font-serif text-2xl font-semibold text-[#242F41] leading-snug">
                    {evt.title}
                  </h3>
                  <p className="mt-2.5 text-[16.5px] text-[#242F41]/85 leading-relaxed">
                    {evt.summary}
                  </p>
                  <p className="mt-2.5 text-sm font-medium text-[#242F41]/80">
                    Venue: {evt.venue}
                  </p>
                </div>

                {/* CTA */}
                <div className="lg:col-span-3 lg:text-right">
                  <button
                    type="button"
                    onClick={() => openModal(evt)}
                    className="inline-flex items-center justify-center bg-[#BE9A87] hover:bg-[#B18A75] text-[#242F41] font-semibold text-[15px] px-5 py-3 rounded-[4px] transition-colors duration-150 whitespace-nowrap"
                  >
                    Register interest
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Past Recordings */}
      <section id="recordings" className="bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14">
          <div className="border-b border-[#CBD5E1] pb-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#242F41]">
              Past Recordings
            </h2>
            <p className="mt-1.5 text-[16px] text-[#242F41]/80">
              Archived sessions marked as placeholders for client review.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
            {PAST_RECORDINGS.map((rec) => (
              <article
                key={rec.id}
                className="border border-[#CBD5E1] rounded-[4px] p-5 bg-[#F5F6F7]/50 flex flex-col justify-between gap-4"
              >
                <div>
                  <MediaPlaceholder
                    label={rec.placeholderLabel}
                    aspect="16/9"
                    variant="video"
                  />
                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#242F41]/75">
                    <span>{rec.date}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{rec.duration}</span>
                    {rec.isSample && <SampleTag />}
                  </div>
                  <h3 className="mt-2 font-serif text-xl font-semibold text-[#242F41]">
                    {rec.title}
                  </h3>
                  <p className="mt-2 text-[16px] text-[#242F41]/85 leading-relaxed">
                    {rec.summary}
                  </p>
                </div>
                <p className="text-sm text-[#242F41]/75">{rec.speakerPlaceholder}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Event Registration Modal */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#242F41]/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-modal-title"
        >
          <div className="w-full max-w-lg bg-white border border-[#E2E6E8] rounded-[6px] shadow-md p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={closeModal}
              aria-label="Close registration form"
              className="absolute right-4 top-4 min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-[4px] border border-[#E2E6E8] text-[#242F41] hover:bg-[#F5F6F7]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <p className="text-xs font-semibold uppercase tracking-wider text-[#5D4F8A]">
              Event Interest Registration · {selectedEvent.day} {selectedEvent.monthYear}
            </p>
            <h2
              id="event-modal-title"
              className="mt-2 pr-10 font-serif text-2xl font-semibold text-[#242F41] leading-snug"
            >
              {selectedEvent.title}
            </h2>
            <p className="mt-1.5 text-sm text-[#242F41]/75">{selectedEvent.venue}</p>

            {registered ? (
              <div
                role="status"
                className="mt-6 border border-[#3F6B80] bg-[#F5F6F7] rounded-[4px] p-5"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-[#3F6B80] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-[#242F41]">
                      Interest registered (Prototype)
                    </h3>
                    <p className="mt-1 text-[15.5px] text-[#242F41]/85">
                      Thank you, {values.name}. Your registration details for{' '}
                      <span className="font-medium">{selectedEvent.title}</span> were validated
                      locally. No external submission was sent.
                    </p>
                    <button
                      type="button"
                      onClick={closeModal}
                      className="mt-4 bg-[#242F41] text-white text-sm font-medium px-4 py-2 rounded-[4px]"
                    >
                      Done
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                <div>
                  <label htmlFor="evt-name" className="block text-sm font-semibold text-[#242F41]">
                    Full name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="evt-name"
                    type="text"
                    value={values.name}
                    onChange={(e) => setValues({ ...values, name: e.target.value })}
                    aria-invalid={Boolean(errors.name)}
                    className="mt-1 w-full border border-[#242F41]/30 rounded-[4px] px-3.5 py-2.5 text-[16px] text-[#242F41]"
                  />
                  {errors.name && (
                    <p className="mt-1 text-sm text-[#991B1B]" role="alert">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="evt-org" className="block text-sm font-semibold text-[#242F41]">
                    Organisation <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="evt-org"
                    type="text"
                    value={values.organisation}
                    onChange={(e) => setValues({ ...values, organisation: e.target.value })}
                    aria-invalid={Boolean(errors.organisation)}
                    className="mt-1 w-full border border-[#242F41]/30 rounded-[4px] px-3.5 py-2.5 text-[16px] text-[#242F41]"
                  />
                  {errors.organisation && (
                    <p className="mt-1 text-sm text-[#991B1B]" role="alert">
                      {errors.organisation}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="evt-email" className="block text-sm font-semibold text-[#242F41]">
                    Email address <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="evt-email"
                    type="email"
                    value={values.email}
                    onChange={(e) => setValues({ ...values, email: e.target.value })}
                    aria-invalid={Boolean(errors.email)}
                    className="mt-1 w-full border border-[#242F41]/30 rounded-[4px] px-3.5 py-2.5 text-[16px] text-[#242F41]"
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-[#991B1B]" role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2.5 text-sm font-medium text-[#242F41] border border-[#E2E6E8] rounded-[4px] hover:bg-[#F5F6F7]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-sm font-semibold bg-[#BE9A87] hover:bg-[#B18A75] text-[#242F41] rounded-[4px]"
                  >
                    Confirm interest
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
