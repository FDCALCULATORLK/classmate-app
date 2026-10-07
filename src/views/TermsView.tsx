import React from 'react';
import { ArrowLeft, FileText, Mail, AlertCircle } from 'lucide-react';

interface TermsViewProps {
  onBack: () => void;
}

export const TermsView: React.FC<TermsViewProps> = ({ onBack }) => {
  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header & Back Button */}
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 mb-2 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Terms of Service
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Effective Date: October 2026 · ClassMate V1 Terms
            </p>
          </div>
        </div>
      </div>

      {/* Legal disclaimer banner */}
      <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400">
        <AlertCircle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
        <p>
          <strong>Notice:</strong> These terms are a product template and should be reviewed by a qualified legal professional before commercial launch. This page does not constitute formal legal advice.
        </p>
      </div>

      {/* Main Content Card */}
      <div className="p-6 sm:p-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-6 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            1. Acceptance of Terms
          </h3>
          <p>
            By accessing or using ClassMate, you agree to be bound by these Terms of Service. If you do not agree to these terms, you must not access or use the application.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            2. Using ClassMate
          </h3>
          <p>
            ClassMate provides tuition teachers with tools to organize student rosters, schedule classes, track attendance, and log monthly fee payments. You agree to use the service in compliance with all applicable local laws and regulations.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            3. User Responsibilities &amp; Account Security
          </h3>
          <p>
            You are responsible for safeguarding your account credentials and for any activity that occurs under your account. You agree to notify us immediately if you discover any unauthorized use of your credentials.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            4. Student and Parent Information
          </h3>
          <p>
            Teachers frequently manage information relating to minors (students) and their parents. You represent and warrant that you hold the necessary rights, parental permissions, and legal basis to input and process student names, attendance records, and contact details within ClassMate.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            5. Acceptable Use
          </h3>
          <p>
            You agree not to misuse ClassMate, including but not limited to attempting to compromise system security, reverse-engineering software components, distributing unsolicited spam, or storing prohibited, unlawful, or offensive materials.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            6. Free and Paid Plans
          </h3>
          <p>
            ClassMate offers both Free and Paid (Pro) tiers:
          </p>
          <ul className="list-disc list-inside space-y-1 pl-2 text-slate-600 dark:text-slate-400">
            <li><strong>Free Plan:</strong> Allows the creation and management of up to two (2) active classes without charge.</li>
            <li><strong>Pro Plan:</strong> Allows the creation of unlimited classes along with future premium tools for a recurring subscription fee.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            7. Subscription &amp; Payment Terms
          </h3>
          <p>
            In the prototype phase, all billing and payments are simulated. When commercial billing is activated, paid subscriptions will be billed in advance on a recurring monthly or annual schedule in Sri Lankan Rupees (LKR) or other designated currency.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            8. Cancellation
          </h3>
          <p>
            You may cancel your subscription at any time. Upon cancellation, your account will remain active through the end of the paid billing period, after which your account limits will transition to the Free Plan.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            9. Service Availability
          </h3>
          <p>
            We strive to provide dependable availability; however, we do not guarantee uninterrupted uptime. Maintenance, software updates, or network conditions may cause occasional temporary interruptions.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            10. Intellectual Property
          </h3>
          <p>
            ClassMate, its design, logos, user interface, and code are the intellectual property of the service creators. You retain ownership of the roster and attendance data you input into your account.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            11. Limitation of Liability
          </h3>
          <p>
            To the maximum extent permitted by applicable law, ClassMate is provided on an &quot;AS IS&quot; and &quot;AS AVAILABLE&quot; basis without warranties of any kind. We are not liable for incidental, indirect, or consequential damages resulting from your use of the application.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            12. Changes to the Service
          </h3>
          <p>
            We reserve the right to modify, add, or discontinue features to improve the software. We will provide reasonable notice for substantial alterations to paid plan structures.
          </p>
        </section>

        <section className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            13. Contact
          </h3>
          <p>
            For questions regarding these terms, reach our support team at:
          </p>
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 flex items-center gap-3">
            <Mail className="w-4 h-4 text-slate-500" />
            <div>
              <span className="font-mono text-xs text-slate-900 dark:text-slate-100">
                support@classmate.example
              </span>
              <span className="text-[11px] text-amber-600 dark:text-amber-400 block font-medium">
                (PLACEHOLDER — replace before commercial launch)
              </span>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
};
