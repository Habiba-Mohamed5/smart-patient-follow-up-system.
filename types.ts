
export enum PatientCategory {
  CHRONIC = 'Chronic Case',
  ROUTINE = 'Routine Case',
  NON_TECH_SAVVY = 'Non-Tech Savvy'
}

export enum FollowUpStatus {
  PENDING = 'Pending',
  CALLED = 'Called',
  LEFT_MESSAGE = 'Left Message',
  COMPLETED = 'Completed'
}

export enum PaymentType {
  FIXED = 'Fixed Total',
  PER_VISIT = 'Per Visit'
}

export interface Attachment {
  id: string;
  name: string;
  type: string; // 'image/jpeg', 'image/png', 'application/pdf', etc.
  data: string; // Base64 representation
  size: number;
}

export interface VisitRecord {
  id: string;
  date: string;
  notes: string;
  amountPaid: number;
  visitCost: number;
  attachments: Attachment[]; // مرفقات خاصة بالزيارة
}

export interface Patient {
  id: string;
  name: string;
  phone: string;
  category: PatientCategory;
  isImportant: boolean;
  isArchived: boolean;
  lastVisitDate: string;
  nextFollowUpDate: string;
  needsRecurring: boolean;
  frequencyDays: number;
  treatmentPlan: string;
  notes: string;
  createdAt: string;
  visitHistory: VisitRecord[];
  totalFee: number;         
  amountPaid: number;       
  paymentType: PaymentType; 
  attachments: Attachment[]; // مرفقات عامة للمريض
}

export interface FollowUp {
  id: string;
  patientId: string;
  status: FollowUpStatus;
  priorityScore: number;
  scheduledDate: string;
  notes: string;
  updatedAt: string;
}

export interface StatusHistory {
  id: string;
  followUpId: string;
  oldStatus: FollowUpStatus;
  newStatus: FollowUpStatus;
  timestamp: string;
  changedBy: string;
}

export interface DashboardStats {
  totalPatients: number;
  pendingFollowUps: number;
  nonTechSavvyCount: number;
  completedToday: number;
  dueTomorrowCount: number;
  importantCount: number;
  totalRevenue: number;     
  totalRemaining: number;   
}
