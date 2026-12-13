import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import heroBriefingImg from '../assets/images/inq_hero_briefing_1797153487603.jpg';
import type { EventItem } from '../data/instituteData';
import { Link } from '../lib/router';

interface HomeHeroShowcaseProps {
  leadEvent?: EventItem;
  siteLocation: string;
}

export function HomeHeroShowcase({ leadEvent, siteLocation }: HomeHeroShowcaseProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const dateHeadline = leadEvent
    ? leadEvent.dateTime.split('·')[0]?.trim() || leadEvent.dateTime
    : '2027 Cohort Schedule';

  const shortLocation = siteLocation.split(',')[0]?.trim() || 'Shah Alam';

  return (
    <aside
      aria-label="Featured Executive Briefing"
      className="bg-[#0F1D30] text-white border border-[#0F1D30] rounded-[3px] overflow-hidden flex flex-col justify-between shadow-[0_20px_48px_rgba(15,29,48,0.14)]"
    >
      {/* Editorial Photograph with Zero-Broken-Image Fallback */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#15253A]">
        {!imageFailed ? (
          <img
            src={heroBriefingImg}
            alt="Sunlit InQ executive seminar room and research library featuring brass geometric latticework and bound policy monographs"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover object-center"
          />
        ) : (
          <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center bg-[#15253A]">
            <svg
              aria-hidden="true"
              viewBox="0 0 80 80"
              className="h-12 w-12 text-[#DEC084]/45"
              fill="none"
            >
              <rect x="16" y="16" width="48" height="48" stroke="currentColor" strokeWidth="1.4" />
              <rect
                x="16"
                y="16"
                width="48"
                height="48"
                stroke="currentColor"
                strokeWidth="1.4"
                transform="rotate(45 40 40)"
              />
            </svg>
            <p className="mt-3 font-serif text-sm text-white/75">
              InQ Executive Seminar &amp; Research Desk
            </p>
          </div>
        )}

        {/* Measured bottom scrim for seamless tonal transition & crisp caption legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F1D30] via-[#0F1D30]/20 to-transparent"
        />
        <p className="absolute bottom-3 left-5 right-5 text-[11px] font-medium tracking-[0.12em] uppercase text-white/85">
          {shortLocation} Secretariat · Executive Briefings &amp; Research
        </p>
      </div>

      {/* Live Upcoming Executive Briefing Dossier */}
      <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
        {leadEvent ? (
          <>
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-white/12">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#DEC084]">
                  Next Executive Briefing
                </span>
                <span className="font-mono text-xs tabular-nums text-white/75">
                  {dateHeadline}
                </span>
              </div>

              <h2 className="mt-4 font-serif text-[21px] sm:text-[22px] font-semibold leading-[1.28] text-white [text-wrap:balance]">
                {leadEvent.programmeTitle}
              </h2>

              <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-white/72">
                <span>{leadEvent.venue}</span>
                {typeof leadEvent.seatCapacity === 'number' && leadEvent.seatCapacity > 0 && (
                  <>
                    <span aria-hidden="true" className="text-white/35">
                      ·
                    </span>
                    <span className="tabular-nums">{leadEvent.seatCapacity} seats</span>
                  </>
                )}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/12 flex flex-wrap items-center justify-between gap-3">
              <Link
                to={`/knowledge-hub?service=Event+Registration+%2F+Enquiry&subject=${encodeURIComponent(
                  leadEvent.programmeTitle
                )}#enquiry-form`}
                className="inline-flex items-center gap-2 bg-[#8A6D1D] hover:bg-[#9D7C22] text-white font-semibold text-[13.5px] px-4 py-2.5 min-h-[42px] rounded-[3px] transition-colors duration-150 whitespace-nowrap"
              >
                <span>Register Interest</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                to="/knowledge-hub#events"
                className="inline-flex items-center min-h-[40px] text-[13px] font-medium text-white/80 hover:text-[#DEC084] underline underline-offset-4 decoration-white/30 hover:decoration-[#DEC084] transition-colors whitespace-nowrap"
              >
                Full schedule
              </Link>
            </div>
          </>
        ) : (
          <>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#DEC084]">
                Structured Learning Delivery
              </p>
              <h2 className="mt-3 font-serif text-2xl font-semibold leading-snug text-white">
                Executive Cohorts, Workshops &amp; Applied Research
              </h2>
              <p className="mt-2.5 text-[14.5px] leading-relaxed text-white/75">
                Delivered via Moodle, Google Classroom, and tailored institutional workshops for
                Islamic Finance and Halal sector teams.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-white/12">
              <Link
                to="/training"
                className="inline-flex items-center gap-2 bg-[#8A6D1D] hover:bg-[#9D7C22] text-white font-semibold text-[13.5px] px-4 py-2.5 min-h-[42px] rounded-[3px] transition-colors whitespace-nowrap"
              >
                <span>Browse Training Catalogue</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
