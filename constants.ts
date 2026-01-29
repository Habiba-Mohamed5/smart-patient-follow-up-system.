
import { Patient, PatientCategory, FollowUp, FollowUpStatus, PaymentType } from './types';

export const INITIAL_PATIENTS: Patient[] = [
  {
    id: 'p1',
    name: 'أحمد محمد علي',
    phone: '01012345678',
    category: PatientCategory.CHRONIC,
    lastVisitDate: '2023-11-20',
    isImportant: true,
    isArchived: false,
    nextFollowUpDate: '',
    needsRecurring: true,
    frequencyDays: 15,
    treatmentPlan: 'متابعة ضغط وسكر مزمن',
    notes: 'يحتاج اتصال لتذكيره بمواعيد الأنسولين.',
    createdAt: new Date().toISOString(),
    visitHistory: [],
    totalFee: 1500,
    amountPaid: 500,
    paymentType: PaymentType.FIXED,
    // Added missing attachments property to comply with Patient interface
    attachments: []
  },
  {
    id: 'p2',
    name: 'سارة محمود حسن',
    phone: '01298765432',
    category: PatientCategory.ROUTINE,
    lastVisitDate: '2023-12-01',
    isImportant: false,
    isArchived: false,
    nextFollowUpDate: '',
    needsRecurring: false,
    frequencyDays: 30,
    treatmentPlan: 'جلسات علاج طبيعي روتينية',
    notes: 'تفضل التواصل هاتفياً لتأكيد الحجز.',
    createdAt: new Date().toISOString(),
    visitHistory: [],
    totalFee: 200,
    amountPaid: 200,
    paymentType: PaymentType.PER_VISIT,
    // Added missing attachments property to comply with Patient interface
    attachments: []
  }
];

export const APP_CONFIG = {
  FOLLOW_UP_WINDOW_DAYS: 7,
  NON_TECH_MULTIPLIER: 2.5,
  BASE_SCORE_UNIT: 10
};
