export type NavigationTab = 
  | 'dashboard' 
  | 'students' 
  | 'classes' 
  | 'attendance' 
  | 'fees' 
  | 'settings'
  | 'plans'
  | 'admin'
  | 'privacy'
  | 'terms'
  | 'contact';

export type PaymentStatus = 'paid' | 'unpaid';

export type SubscriptionPlan = 'free' | 'pro';

export type SubscriptionStatus = 'active' | 'expired' | 'inactive';

export interface SubscriptionDetails {
  plan: SubscriptionPlan; // Effective plan taking expiry into account ('free' if expired or never activated)
  rawPlan: SubscriptionPlan; // Stored plan in Firestore ('free' or 'pro')
  status: SubscriptionStatus;
  expiresAt: string | null; // ISO 8601 string
  activatedAt?: string | null;
  daysRemaining: number;
  isExpired: boolean;
  lastPaymentAmount?: number;
  lastPaymentVerifiedAt?: string;
  lastRenewedBy?: string;
}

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

export interface AdminTeacherRecord extends TeacherProfile {
  uid: string;
  plan: SubscriptionPlan;
  effectivePlan: SubscriptionPlan;
  subscriptionStatus: SubscriptionStatus;
  subscriptionExpiresAt?: string | null;
  subscriptionActivatedAt?: string | null;
  subscriptionDays?: number;
  lastPaymentAmount?: number;
  lastPaymentVerifiedAt?: string;
  lastRenewedBy?: string;
  createdAt?: string;
  classesCount?: number;
  studentsCount?: number;
  isExpired: boolean;
  daysRemaining: number;
}

export interface ToastNotification {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
