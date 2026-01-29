
import { Patient, PatientCategory } from '../types';
import { APP_CONFIG } from '../constants';

/**
 * Calculates a priority score for a patient based on their category, importance, and time.
 */
export const calculatePriority = (patient: Patient): number => {
  const lastVisit = new Date(patient.lastVisitDate);
  const today = new Date();
  const diffTime = Math.abs(today.getTime() - lastVisit.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  let score = diffDays * APP_CONFIG.BASE_SCORE_UNIT;
  
  // Multiplier for Non-Tech
  if (patient.category === PatientCategory.NON_TECH_SAVVY) {
    score *= APP_CONFIG.NON_TECH_MULTIPLIER;
  }

  // Massive boost for Important cases
  if (patient.isImportant) {
    score += 10000; 
  }

  return score;
};

export const formatDate = (dateStr: string) => {
  if (!dateStr) return '---';
  return new Date(dateStr).toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

export const generateCSV = (data: any[], headers: string[]) => {
  const csvRows = [];
  csvRows.push(headers.join(','));

  for (const row of data) {
    const values = headers.map(header => {
      const val = row[header] || '';
      const escaped = ('' + val).replace(/"/g, '\\"');
      return `"${escaped}"`;
    });
    csvRows.push(values.join(','));
  }

  return csvRows.join('\n');
};

export const downloadFile = (content: string, fileName: string, contentType: string) => {
  const a = document.createElement('a');
  const file = new Blob([content], { type: contentType });
  a.href = URL.createObjectURL(file);
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(a.href);
};
