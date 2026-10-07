export type NavigationTab = 
  | 'dashboard' 
  | 'students' 
  | 'classes' 
  | 'attendance' 
  | 'fees' 
  | 'settings'
  | 'plans'
  | 'privacy'
  | 'terms'
  | 'contact';

export type PaymentStatus = 'paid' | 'unpaid';

export type SubscriptionPlan = 'free' | 'pro';

export interface SubscriptionInfo {
  plan: SubscriptionPlan;
  classLimit: number | 'unlimited';
  classesUsed: number;
}

export interface UserFeedback {
  id: string;
  rating: number; // 1 to 5 stars
  comment: string;
  email?: string;
  createdAt: string;
}

export interface Student {
  id: string;
  studentId?: string;
  name: string;
  phone: string;
  parentName: string;
  parentPhone: string;
  classId: string;
  monthlyFee: number;
  joinedDate: string;
  avatarColor: string;
  attendancePresent: number;
  attendanceAbsent: number;
}

export interface TuitionClass {
  id: string;
  name: string;
  subject: string;
  grade: string;
  day: string;
  time: string;
  monthlyFee: number;
  roomOrLocation?: string;
  accentColor?: string;
}

export interface AttendanceRecord {
  id: string;
  date: string; // YYYY-MM-DD
  classId: string;
  records: Record<string, 'present' | 'absent'>; // studentId -> status
}

export interface FeePayment {
  id: string;
  studentId: string;
  classId: string;
  month: string; // e.g., 'October 2026'
  amount: number;
  status: PaymentStatus;
  paidDate?: string;
  receiptNumber?: string;
}

export interface TeacherProfile {
  name: string;
  email: string;
  phone: string;
  subject: string;
  centerName: string;
  onboardingCompleted?: boolean;
}

export interface ToastNotification {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
