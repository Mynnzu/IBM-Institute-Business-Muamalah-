import { useEffect } from 'react';
import { Mail, MapPin, Phone, X } from 'lucide-react';
import { INQ_IDENTITY } from '../data/instituteData';
import { useEnquiryDrawer } from '../lib/enquiryDrawer';
import { EnquiryFormContent } from './EnquiryFormContent';
import { SocialIcon } from './SocialIcon';

export function QuickEnquiryDrawer() {
  const { isOpen, prefillService, prefillSubject, prefillAudience, prefillMessage, closeEnquiry } =
    useEnquiryDrawer();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeEnquiry();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeEnquiry]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-enquiry-title"
      className="fixed inset-0 z-50 flex justify-end bg-[#182230]/60 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          closeEnquiry();
        }
      }}
    >
      <div className="drawer-slide-in w-full max-w-xl bg-white h-full border-l border-[#CBD5E1] shadow-2xl flex flex-col overflow-hidden">
        {/* Drawer Header */}
        <div className="px-6 py-5 bg-[#242F41] text-white border-b border-white/10 flex items-start justify-between gap-4 shrink-0">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#DEC084]">
              Direct Institutional Desk · Quick Enquiry
            </p>
            <h2 id="quick-enquiry-title" className="mt-1 font-serif text-xl sm:text-2xl font-semibold text-white">
              Discuss a Programme or Mandate
            </h2>
          </div>
          <button
            type="button"
            onClick={closeEnquiry}
            aria-label="Close quick enquiry drawer"
            className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-[4px] border border-white/20 text-white hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Contact Summary Ribbon */}
        <div className="px-6 py-3.5 bg-[#F8FAFC] border-b border-[#CBD5E1] flex flex-wrap items-center justify-between gap-3 text-xs text-[#242F41]/85 shrink-0">
          <div>
            <span className="font-semibold text-[#242F41]">{INQ_IDENTITY.contactPerson}</span>
            <span aria-hidden="true"> · </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-[#8A6D1D]" aria-hidden="true" />
              {INQ_IDENTITY.location}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <a
              href={`mailto:${INQ_IDENTITY.email}`}
              className="inline-flex items-center gap-1 font-medium text-[#1E3A5F] hover:text-[#242F41] underline underline-offset-4"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Email</span>
            </a>
            <a
              href={`tel:${INQ_IDENTITY.phone}`}
              className="inline-flex items-center gap-1 font-medium text-[#1E3A5F] hover:text-[#242F41] underline underline-offset-4"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Call</span>
            </a>
            <a
              href={INQ_IDENTITY.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#1E3A5F] hover:text-[#242F41] underline underline-offset-4"
            >
              <SocialIcon platform="whatsapp" className="h-3.5 w-3.5" />
              <span>WhatsApp</span>
            </a>
            <a
              href={INQ_IDENTITY.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="InQ LinkedIn"
              title="LinkedIn"
              className="inline-flex items-center text-[#1E3A5F] hover:text-[#8A6D1D]"
            >
              <SocialIcon platform="linkedin" className="h-3.5 w-3.5" />
            </a>
            <a
              href={INQ_IDENTITY.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="InQ YouTube"
              title="YouTube"
              className="inline-flex items-center text-[#1E3A5F] hover:text-[#8A6D1D]"
            >
              <SocialIcon platform="youtube" className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Scrollable 7-Field Form Body */}
        <div className="p-6 overflow-y-auto flex-1">
          <EnquiryFormContent
            idPrefix="drawer-enq"
            initialService={prefillService}
            initialSubject={prefillSubject}
            initialAudience={prefillAudience}
            initialMessage={prefillMessage}
            compact
          />
        </div>
      </div>
    </div>
  );
}
