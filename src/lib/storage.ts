"use client";

export interface UserProfile {
  name: string;
  examType: string;
  examDate: string;
  studyHours: number;
}

export interface CheckinAnalysis {
  primaryEmotion: string;
  burnoutRisk: 'Low' | 'Medium' | 'High';
  confidenceScore: number;
  triggers: string[];
  positiveSignals: string[];
  aiInsight: string;
}

export interface CheckinLog {
  id: string;
  timestamp: string;
  moodRating: number;
  stressRating: number;
  journalText: string;
  analysis: CheckinAnalysis;
}

const PROFILE_KEY = "examsaathi_profile";
const CHECKINS_KEY = "examsaathi_checkins";

export function isLocalStorageAvailable(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const test = "__storage_test__";
    window.localStorage.setItem(test, test);
    window.localStorage.removeItem(test);
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * saveProfile - Persists onboarding data to Firebase or localStorage.
 * @param profile - StudentProfile object with name, exam, date, hours
 */
export function saveUserProfile(profile: UserProfile): void {
  if (!isLocalStorageAvailable()) return;
  window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

/**
 * getProfile - Retrieves saved student profile.
 * @returns StudentProfile or null if not found
 */
export function getUserProfile(): UserProfile | null {
  if (!isLocalStorageAvailable()) return null;
  const data = window.localStorage.getItem(PROFILE_KEY);
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch (e) {
    return null;
  }
}

/**
 * saveLog - Saves a daily check-in log entry.
 * @param log - CheckinLog with moodScore, stressLevel, journalText, 
 *   analysisResult
 */
export function saveCheckin(log: Omit<CheckinLog, "id" | "timestamp">): CheckinLog | null {
  if (!isLocalStorageAvailable()) return null;
  
  const newLog: CheckinLog = {
    ...log,
    id: Math.random().toString(36).substring(2, 9),
    timestamp: new Date().toISOString(),
  };

  const logs = getCheckins();
  logs.unshift(newLog); // Put new logs at the beginning
  window.localStorage.setItem(CHECKINS_KEY, JSON.stringify(logs));
  
  // Also sync with sessionStorage for immediate page consumption if needed
  window.sessionStorage.setItem("latestAnalysis", JSON.stringify(newLog.analysis));
  
  return newLog;
}

/**
 * getLogs - Retrieves last N check-in logs.
 * @param count - Number of recent logs to return (default 7)
 */
export function getCheckins(): CheckinLog[] {
  if (!isLocalStorageAvailable()) return [];
  const data = window.localStorage.getItem(CHECKINS_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch (e) {
    return [];
  }
}

export function getDaysRemaining(examDateStr: string): number {
  if (!examDateStr) return 0;
  const targetDate = new Date(examDateStr);
  const today = new Date();
  // Clear times to compare days only
  targetDate.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  
  const diffTime = targetDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 0;
}

/**
 * Calculates Exam Wellness Score out of 100 based on recent check-ins
 * Formula uses:
 * - moodRating (1-5 scaled to 0-100) -> 40% weight
 * - stressRating (1-10 inverted to 0-100) -> 40% weight
 * - confidenceScore (1-10 scaled to 0-100) -> 20% weight
 */
export function calculateWellnessScore(checkins: CheckinLog[]): number {
  if (checkins.length === 0) return 80; // Baseline default
  
  // Look at up to the 5 most recent checkins
  const recentLogs = checkins.slice(0, 5);
  let totalScore = 0;
  
  recentLogs.forEach((log) => {
    // Mood: 1-5 scale -> (moodRating / 5) * 100
    const moodVal = (log.moodRating / 5) * 100;
    
    // Stress: 1-10 scale -> ((11 - stressRating) / 10) * 100 (Inverted, lower stress is better score)
    const stressVal = ((11 - log.stressRating) / 10) * 100;
    
    // Confidence: 1-10 scale -> (confidenceScore / 10) * 100
    const confidenceVal = ((log.analysis?.confidenceScore || 5) / 10) * 100;
    
    const checkinScore = (moodVal * 0.4) + (stressVal * 0.4) + (confidenceVal * 0.2);
    totalScore += checkinScore;
  });
  
  return Math.round(totalScore / recentLogs.length);
}
