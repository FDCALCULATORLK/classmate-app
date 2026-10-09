import React, { useState, useEffect } from 'react';
import {
  Shield,
  Search,
  Sparkles,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Copy,
  Check,
  UserCheck,
  Calendar,
  CreditCard,
  ArrowLeft,
  X,
  Loader2,
  Users,
} from 'lucide-react';
import { AdminTeacherRecord, SubscriptionPlan } from '../types';
import {
  adminGetAllTeachers,
  adminActivateOrRenewPro,
  adminRevertToFree,
} from '../firebase/firestoreService';
import { ADMIN_CONFIG } from '../config/subscriptionConfig';
import { formatLKR } from '../data/mockData';

interface AdminViewProps {
  currentUserEmail: string | null;
  onBackToDashboard: () => void;
  onShowNotice: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export const AdminView: React.FC<AdminViewProps> = ({
  currentUserEmail,
  onBackToDashboard,
  onShowNotice,
}) => {
  const isAdmin = currentUserEmail === ADMIN_CONFIG.ADMIN_EMAIL;

  const [teachers, setTeachers] = useState<AdminTeacherRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterTab, setFilterTab] = useState<'all' | 'active_pro' | 'expired' | 'free'>('all');
  const [copiedUid, setCopiedUid] = useState<string | null>(null);

  // Modal State for Confirming Manual Payment & Pro Activation
  const [selectedTeacherForAction, setSelectedTeacherForAction] = useState<AdminTeacherRecord | null>(null);
  const [actionType, setActionType] = useState<'activate' | 'renew' | 'revert' | null>(null);
  const [paymentVerifiedChecked, setPaymentVerifiedChecked] = useState<boolean>(false);

  const fetchTeachers = async () => {
    if (!isAdmin) return;
    setIsLoading(true);
    try {
      const records = await adminGetAllTeachers();
      setTeachers(records);
    } catch (err: any) {
      console.error('Failed to load teachers list for admin:', err);
      onShowNotice('Failed to fetch teachers: ' + (err?.message || 'Access denied'), 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchTeachers();
    }
  }, [isAdmin]);

  const handleCopyUid = (uid: string) => {
    navigator.clipboard.writeText(uid);
    setCopiedUid(uid);
    onShowNotice('Copied Teacher UID to clipboard', 'info');
    setTimeout(() => {
      setCopiedUid(null);
    }, 2000);
  };

  // Open confirmation modal
  const handleOpenActionModal = (teacher: AdminTeacherRecord, type: 'activate' | 'renew' | 'revert') => {
    setSelectedTeacherForAction(teacher);
    setActionType(type);
    setPaymentVerifiedChecked(false);
  };

  const handleCloseModal = () => {
    setSelectedTeacherForAction(null);
    setActionType(null);
    setPaymentVerifiedChecked(false);
  };

  // Confirm and execute activation/renewal/reversion
  const handleExecuteAction = async () => {
    if (!selectedTeacherForAction || !actionType) return;
    setIsProcessing(true);

    try {
      if (actionType === 'activate' || actionType === 'renew') {
        const result = await adminActivateOrRenewPro(selectedTeacherForAction.uid, {
          durationDays: ADMIN_CONFIG.PRO_DURATION_DAYS,
          paymentAmountLkr: ADMIN_CONFIG.PRO_PRICE_LKR,
          adminEmail: currentUserEmail || ADMIN_CONFIG.ADMIN_EMAIL,
        });

        const formattedExpiry = new Date(result.newExpiresAt).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        });

        onShowNotice(
          `Pro Plan ${actionType === 'renew' ? 'renewed' : 'activated'} for ${selectedTeacherForAction.email}. Expires: ${formattedExpiry}`,
          'success'
        );
      } else if (actionType === 'revert') {
        await adminRevertToFree(
          selectedTeacherForAction.uid,
          currentUserEmail || ADMIN_CONFIG.ADMIN_EMAIL
        );
        onShowNotice(`Reverted ${selectedTeacherForAction.email} to Free Plan.`, 'info');
      }

      handleCloseModal();
      await fetchTeachers();
    } catch (err: any) {
      console.error('Error executing admin action:', err);
      onShowNotice(`Operation failed: ${err?.message || 'Permission denied'}`, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  // Non-admin security wall
  if (!isAdmin) {
    return (
      <div className="max-w-2xl mx-auto p-6 sm:p-10 my-8 bg-white dark:bg-slate-900 rounded-2xl border border-rose-200 dark:border-rose-900/60 shadow-lg text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
          <Shield className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Access Restricted — Administrator Only
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
          You are signed in as <strong className="text-slate-800 dark:text-slate-200">{currentUserEmail || 'Guest'}</strong>.
          Only the authorized system administrator (<span className="font-mono text-xs text-rose-600 dark:text-rose-400">{ADMIN_CONFIG.ADMIN_EMAIL}</span>) has permission to view this control panel.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Dashboard</span>
          </button>
        </div>
      </div>
    );
  }

  // Filtered teachers list
  const filteredTeachers = teachers.filter((t) => {
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      t.name.toLowerCase().includes(query) ||
      t.email.toLowerCase().includes(query) ||
      t.uid.toLowerCase().includes(query) ||
      (t.subject && t.subject.toLowerCase().includes(query));

    if (!matchesSearch) return false;

    if (filterTab === 'active_pro') return t.effectivePlan === 'pro';
    if (filterTab === 'expired') return t.isExpired;
    if (filterTab === 'free') return t.effectivePlan === 'free' && !t.isExpired;
    return true;
  });

  const activeProCount = teachers.filter((t) => t.effectivePlan === 'pro').length;
  const expiredCount = teachers.filter((t) => t.isExpired).length;
  const freeCount = teachers.filter((t) => t.effectivePlan === 'free' && !t.isExpired).length;

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Top Header & Breadcrumb */}
      <div>
        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 mb-2 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Dashboard</span>
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  Administrator Portal
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800 uppercase tracking-wider">
                  Admin Active
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                Verify manual payments (LKR {ADMIN_CONFIG.PRO_PRICE_LKR.toLocaleString()}) and activate or renew 30-day Pro subscriptions.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={fetchTeachers}
            disabled={isLoading}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer self-start sm:self-auto disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh List</span>
          </button>
        </div>
      </div>

      {/* Overview Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Teachers</span>
            <Users className="w-4 h-4 text-slate-400" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-2 tabular-nums">
            {teachers.length}
          </p>
          <span className="text-[11px] text-slate-400 block mt-0.5">Registered accounts</span>
        </div>

        <div className="p-4 bg-emerald-50/60 dark:bg-emerald-950/30 rounded-xl border border-emerald-200 dark:border-emerald-800/60 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-emerald-800 dark:text-emerald-300">Active Pro</span>
            <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-300 mt-2 tabular-nums">
            {activeProCount}
          </p>
          <span className="text-[11px] text-emerald-600/80 dark:text-emerald-400/80 block mt-0.5">
            LKR {ADMIN_CONFIG.PRO_PRICE_LKR.toLocaleString()} / 30 days
          </span>
        </div>

        <div className="p-4 bg-amber-50/60 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-800/60 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-amber-800 dark:text-amber-300">Expired Pro</span>
            <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <p className="text-2xl font-extrabold text-amber-700 dark:text-amber-300 mt-2 tabular-nums">
            {expiredCount}
          </p>
          <span className="text-[11px] text-amber-600/80 dark:text-amber-400/80 block mt-0.5">
            Reverted to Free limits
          </span>
        </div>

        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Free Tier</span>
            <UserCheck className="w-4 h-4 text-slate-400" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-2 tabular-nums">
            {freeCount}
          </p>
          <span className="text-[11px] text-slate-400 block mt-0.5">Max 2 classes limit</span>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by teacher name, email, or Firebase UID..."
            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-slate-900 dark:focus:ring-white transition-all placeholder:text-slate-400"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto text-xs pb-1 sm:pb-0">
          <button
            type="button"
            onClick={() => setFilterTab('all')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
              filterTab === 'all'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            All ({teachers.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterTab('active_pro')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
              filterTab === 'active_pro'
                ? 'bg-emerald-600 text-white font-semibold'
                : 'text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
            }`}
          >
            Active Pro ({activeProCount})
          </button>
          <button
            type="button"
            onClick={() => setFilterTab('expired')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
              filterTab === 'expired'
                ? 'bg-amber-600 text-white font-semibold'
                : 'text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40'
            }`}
          >
            Expired ({expiredCount})
          </button>
          <button
            type="button"
            onClick={() => setFilterTab('free')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
              filterTab === 'free'
                ? 'bg-slate-700 text-white font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Free ({freeCount})
          </button>
        </div>
      </div>

      {/* Teachers Directory List */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center space-y-3">
            <Loader2 className="w-6 h-6 animate-spin mx-auto text-slate-400" />
            <p className="text-xs sm:text-sm text-slate-500">Loading registered teachers from Firestore...</p>
          </div>
        ) : filteredTeachers.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              No registered teachers found
            </p>
            <p className="text-xs text-slate-400">
              {searchQuery ? 'Try clearing your search query.' : 'No teachers in this category yet.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredTeachers.map((teacher) => {
              const formattedExpiry = teacher.subscriptionExpiresAt
                ? new Date(teacher.subscriptionExpiresAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : null;

              return (
                <div
                  key={teacher.uid}
                  className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
                >
                  {/* Left: Teacher Info & UID */}
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                        {teacher.name}
                      </h4>

                      {/* Status Badges */}
                      {teacher.effectivePlan === 'pro' ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                          <Sparkles className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                          <span>PRO ACTIVE · {teacher.daysRemaining}d left</span>
                        </span>
                      ) : teacher.isExpired ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                          <Clock className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                          <span>PRO EXPIRED</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                          FREE PLAN
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                      <span className="font-medium text-slate-900 dark:text-slate-200">
                        {teacher.email}
                      </span>
                      {teacher.phone && (
                        <>
                          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                          <span>Tel: {teacher.phone}</span>
                        </>
                      )}
                      {teacher.subject && (
                        <>
                          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                          <span>Subject: {teacher.subject}</span>
                        </>
                      )}
                      {teacher.centerName && (
                        <>
                          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                          <span>{teacher.centerName}</span>
                        </>
                      )}
                    </div>

                    {/* Teacher Firebase Auth UID */}
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[11px] font-mono text-slate-400 shrink-0">UID:</span>
                      <span className="font-mono text-xs text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 select-all truncate max-w-xs sm:max-w-md">
                        {teacher.uid}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyUid(teacher.uid)}
                        className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        title="Copy UID"
                      >
                        {copiedUid === teacher.uid ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    {/* Expiry and Payment Verification Metadata */}
                    {teacher.subscriptionExpiresAt && (
                      <div className="pt-1 text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          <span>
                            {teacher.isExpired ? 'Expired on:' : 'Expires:'}{' '}
                            <strong className="text-slate-800 dark:text-slate-200">{formattedExpiry}</strong>
                          </span>
                        </span>
                        {teacher.lastPaymentVerifiedAt && (
                          <>
                            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                            <span>
                              Payment: {formatLKR(teacher.lastPaymentAmount || ADMIN_CONFIG.PRO_PRICE_LKR)} verified
                            </span>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-2 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100 dark:border-slate-800">
                    {teacher.effectivePlan === 'pro' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleOpenActionModal(teacher, 'renew')}
                          className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer shadow-xs flex items-center gap-1.5"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Renew (+30 Days)</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenActionModal(teacher, 'revert')}
                          className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400 text-slate-600 dark:text-slate-400 text-xs font-medium transition-colors cursor-pointer"
                        >
                          Revert to Free
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => handleOpenActionModal(teacher, 'activate')}
                          className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 text-xs font-semibold transition-colors cursor-pointer shadow-xs flex items-center gap-1.5"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                          <span>Activate Pro (30 Days)</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Confirmation Modal for Manual Payment & Subscription Changes */}
      {selectedTeacherForAction && actionType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-5 animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className={`p-2.5 rounded-xl ${
                  actionType === 'revert'
                    ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                    : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                }`}>
                  {actionType === 'revert' ? (
                    <AlertCircle className="w-5 h-5" />
                  ) : (
                    <Sparkles className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {actionType === 'activate' && 'Confirm Payment & Activate Pro'}
                    {actionType === 'renew' && 'Renew Pro Subscription (+30 Days)'}
                    {actionType === 'revert' && 'Revert to Free Tier'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Target Teacher: <strong className="text-slate-800 dark:text-slate-200">{selectedTeacherForAction.email}</strong>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCloseModal}
                disabled={isProcessing}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Teacher Details Summary Box */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Teacher Name:</span>
                <span className="font-semibold text-slate-900 dark:text-slate-100">{selectedTeacherForAction.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Firebase UID:</span>
                <span className="font-mono text-[11px] text-slate-700 dark:text-slate-300">{selectedTeacherForAction.uid}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Current Status:</span>
                <span className="font-bold uppercase text-slate-900 dark:text-slate-100">
                  {selectedTeacherForAction.effectivePlan} {selectedTeacherForAction.isExpired ? '(Expired)' : ''}
                </span>
              </div>

              {actionType !== 'revert' && (
                <>
                  <div className="flex justify-between border-t border-slate-200 dark:border-slate-700 pt-2">
                    <span className="text-slate-500">Subscription Period:</span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">30 Days</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Payment Amount:</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      LKR {ADMIN_CONFIG.PRO_PRICE_LKR.toLocaleString()}
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Manual Verification Checkbox for activate/renew */}
            {actionType !== 'revert' ? (
              <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 space-y-2">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={paymentVerifiedChecked}
                    onChange={(e) => setPaymentVerifiedChecked(e.target.checked)}
                    className="mt-0.5 rounded border-emerald-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                  />
                  <div className="text-xs space-y-0.5 select-none">
                    <p className="font-bold text-emerald-900 dark:text-emerald-200">
                      I confirm manual payment has been received
                    </p>
                    <p className="text-emerald-800 dark:text-emerald-300 text-[11px]">
                      The teacher has transferred LKR {ADMIN_CONFIG.PRO_PRICE_LKR.toLocaleString()} and the payment slip / transaction has been verified.
                    </p>
                  </div>
                </label>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 text-xs text-rose-800 dark:text-rose-300">
                <p className="font-bold">Are you sure you want to revert this teacher to Free Plan?</p>
                <p className="text-[11px] mt-0.5">
                  Their class creation will be restricted to maximum 2 classes immediately.
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={handleCloseModal}
                disabled={isProcessing}
                className="px-4 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleExecuteAction}
                disabled={isProcessing || (actionType !== 'revert' && !paymentVerifiedChecked)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer shadow-xs disabled:opacity-50 disabled:cursor-not-allowed ${
                  actionType === 'revert'
                    ? 'bg-rose-600 hover:bg-rose-700 text-white'
                    : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100'
                }`}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Updating Firestore...</span>
                  </>
                ) : actionType === 'revert' ? (
                  <span>Confirm Revert to Free</span>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Confirm &amp; Activate (30 Days)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
