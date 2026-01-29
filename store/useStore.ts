
import { useState, useEffect, useCallback } from 'react';
import { Patient, FollowUp, StatusHistory, FollowUpStatus, PatientCategory, PaymentType, VisitRecord } from '../types';
import { INITIAL_PATIENTS } from '../constants';
import { calculatePriority } from '../utils/logic';

const STORAGE_KEY = 'smart_clinic_data_v5';

export const useStore = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [history, setHistory] = useState<StatusHistory[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
      const parsed = JSON.parse(savedData);
      setPatients(parsed.patients || []);
      setFollowUps(parsed.followUps || []);
      setHistory(parsed.history || []);
    } else {
      const initial = INITIAL_PATIENTS.map(p => ({
        ...p,
        isImportant: false,
        isArchived: false,
        totalFee: 0,
        amountPaid: 0,
        paymentType: PaymentType.FIXED,
        visitHistory: [] as VisitRecord[]
      }));
      setPatients(initial);
      const initialFollowUps: FollowUp[] = initial.map(p => ({
        id: `f-${p.id}`,
        patientId: p.id,
        status: FollowUpStatus.PENDING,
        priorityScore: calculatePriority(p as any),
        scheduledDate: new Date().toISOString(),
        notes: '',
        updatedAt: new Date().toISOString()
      }));
      setFollowUps(initialFollowUps);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ patients, followUps, history }));
    }
  }, [patients, followUps, history, isLoaded]);

  const addPatient = useCallback((patientData: any) => {
    const newPatient: Patient = {
      ...patientData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      isArchived: patientData.isArchived || false,
      isImportant: patientData.isImportant || false,
      totalFee: patientData.totalFee || 0,
      amountPaid: patientData.amountPaid || 0,
      paymentType: patientData.paymentType || PaymentType.FIXED,
      visitHistory: patientData.visitHistory || []
    };
    setPatients(prev => [...prev, newPatient]);
    setFollowUps(prev => [...prev, {
      id: crypto.randomUUID(),
      patientId: newPatient.id,
      status: FollowUpStatus.PENDING,
      priorityScore: calculatePriority(newPatient),
      scheduledDate: new Date().toISOString(),
      notes: '',
      updatedAt: new Date().toISOString()
    }]);
  }, []);

  const updatePatient = useCallback((id: string, updates: Partial<Patient>) => {
    setPatients(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  }, []);

  const deletePatient = useCallback((id: string) => {
    setPatients(prev => prev.filter(p => p.id !== id));
    setFollowUps(prev => prev.filter(f => f.patientId !== id));
  }, []);

  const updateFollowUpStatus = useCallback((id: string, status: FollowUpStatus, assistantName: string = 'Assistant') => {
    setFollowUps(prev => prev.map(f => {
      if (f.id === id) {
        setHistory(h => [{ id: crypto.randomUUID(), followUpId: id, oldStatus: f.status, newStatus: status, timestamp: new Date().toISOString(), changedBy: assistantName }, ...h]);
        return { ...f, status, updatedAt: new Date().toISOString() };
      }
      return f;
    }));
  }, []);

  const getStats = useCallback(() => {
    const activePatients = patients.filter(p => !p.isArchived);
    const revenue = patients.reduce((acc, p) => acc + (p.amountPaid || 0), 0);
    const remaining = patients.reduce((acc, p) => acc + ((p.totalFee || 0) - (p.amountPaid || 0)), 0);

    return {
      totalPatients: activePatients.length,
      pendingFollowUps: followUps.filter(f => {
        const p = patients.find(pat => pat.id === f.patientId);
        return p && !p.isArchived && f.status !== FollowUpStatus.COMPLETED;
      }).length,
      nonTechSavvyCount: activePatients.filter(p => p.category === PatientCategory.NON_TECH_SAVVY).length,
      completedToday: history.filter(h => h.newStatus === FollowUpStatus.COMPLETED && new Date(h.timestamp).toDateString() === new Date().toDateString()).length,
      importantCount: activePatients.filter(p => p.isImportant).length,
      totalRevenue: revenue,
      totalRemaining: remaining
    };
  }, [patients, followUps, history]);

  return { patients, followUps, history, addPatient, updatePatient, deletePatient, updateFollowUpStatus, getStats, isLoaded };
};
