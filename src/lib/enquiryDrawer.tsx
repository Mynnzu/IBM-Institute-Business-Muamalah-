import React, { createContext, useCallback, useContext, useState } from 'react';
import type { EnquiryServiceInterest } from '../data/instituteData';

export interface EnquiryDrawerPrefill {
  serviceInterest?: EnquiryServiceInterest | '';
  subject?: string;
  audience?: string;
  message?: string;
}

interface EnquiryDrawerContextValue {
  isOpen: boolean;
  prefillService: EnquiryServiceInterest | '';
  prefillSubject: string;
  prefillAudience: string;
  prefillMessage: string;
  openEnquiry: (prefill?: EnquiryDrawerPrefill) => void;
  closeEnquiry: () => void;
}

const EnquiryDrawerContext = createContext<EnquiryDrawerContextValue | null>(null);

export function EnquiryDrawerProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [prefillService, setPrefillService] = useState<EnquiryServiceInterest | ''>('');
  const [prefillSubject, setPrefillSubject] = useState('');
  const [prefillAudience, setPrefillAudience] = useState('');
  const [prefillMessage, setPrefillMessage] = useState('');

  const openEnquiry = useCallback((prefill?: EnquiryDrawerPrefill) => {
    setPrefillService(prefill?.serviceInterest ?? '');
    setPrefillSubject(prefill?.subject ?? '');
    setPrefillAudience(prefill?.audience ?? '');
    setPrefillMessage(prefill?.message ?? '');
    setIsOpen(true);
  }, []);

  const closeEnquiry = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <EnquiryDrawerContext.Provider
      value={{
        isOpen,
        prefillService,
        prefillSubject,
        prefillAudience,
        prefillMessage,
        openEnquiry,
        closeEnquiry,
      }}
    >
      {children}
    </EnquiryDrawerContext.Provider>
  );
}

export function useEnquiryDrawer(): EnquiryDrawerContextValue {
  const ctx = useContext(EnquiryDrawerContext);
  if (!ctx) {
    throw new Error('useEnquiryDrawer must be used inside EnquiryDrawerProvider');
  }
  return ctx;
}
