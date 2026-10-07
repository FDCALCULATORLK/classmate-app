import React from 'react';
import { ArrowLeft, Shield, Mail } from 'lucide-react';

interface PrivacyViewProps {
  onBack: () => void;
}

export const PrivacyView: React.FC<PrivacyViewProps> = ({ onBack }) => {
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
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Privacy Policy
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Effective Date: October 2026 · ClassMate V1 Prototype Notice
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Card */}
      <div className="p-6 sm:p-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-6 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        
        {/* Section 1 */}
        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            1. Introduction &amp; Core Data Principles
          </h3>
          <p>
            Welcome to ClassMate (&quot;we&quot;, &quot;our&quot;, or &quot;the service&quot;). ClassMate is a lightweight class management application designed for private tuition teachers. We believe in transparent, straightforward explanations of how data is handled.
          </p>
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs sm:text-sm space-y-1.5 font-medium">
            <p>
              <strong>Core Privacy Principle:</strong> ClassMate is designed to use your information only to provide, maintain, and improve the service. We do not intentionally sell personal information, and we do not use student or parent information for third-party advertising or marketing.
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-normal">
              ClassMate does not personally collect student information from teachers through any separate manual or offline process. Rather, teachers input this information directly into the web application to organize their private classes.
            </p>
          </div>
        </section>

        {/* Section 2 */}
        <section className="space-y-3">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            2. Three-Tier Data Distinction
          </h3>
          <p>
            To understand how information flows through ClassMate, we clearly distinguish between three categories:
          </p>
          
          <div className="space-y-3 pl-1">
            <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-xs sm:text-sm">
                Tier 1: Information Provided Directly by the Teacher
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Teachers type and enter records directly into the ClassMate user interface. This includes:
              </p>
              <ul className="list-disc list-inside text-xs text-slate-600 dark:text-slate-400 mt-1 space-y-0.5 pl-1">
                <li>Teacher profile details (name, email, phone number, subject, tuition center).</li>
                <li>Student names and contact phone numbers.</li>
                <li>Parent/guardian names and contact phone numbers.</li>
                <li>Class schedules, grade levels, and monthly fee structures.</li>
                <li>Daily session attendance marks (present/absent roll call).</li>
                <li>Monthly tuition fee statuses, payment dates, and receipt numbers.</li>
                <li>User ratings and qualitative feedback submitted through in-app feedback.</li>
              </ul>
            </div>

            <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-xs sm:text-sm">
                Tier 2: Information Technically Processed &amp; Stored by ClassMate
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                We do not claim that ClassMate collects &quot;no student data&quot;; student names, attendance history, and payment statuses are technical records transmitted and processed by our software to deliver dashboard summaries, compute attendance percentages, calculate outstanding dues, and generate receipts.
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                ClassMate personnel do not routinely read, inspect, or monitor individual student records. Information is processed programmatically as necessary to provide the service and resolve specific technical support requests initiated by the teacher.
              </p>
            </div>

            <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-xs sm:text-sm">
                Tier 3: Third-Party Infrastructure Providers (Firebase &amp; Google Cloud)
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                When the production backend is connected, data entered by teachers will be transmitted and stored using Google Cloud and Firebase infrastructure (such as Firestore databases and Firebase Authentication). These infrastructure providers store and host encrypted data on our behalf under rigorous, enterprise-grade cloud service and privacy agreements.
              </p>
            </div>
          </div>
        </section>

        {/* Section 3 */}
        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            3. How We Use Information
          </h3>
          <p>We use the processed information strictly to:</p>
          <ul className="list-disc list-inside space-y-1 pl-2 text-slate-600 dark:text-slate-400 text-xs sm:text-sm">
            <li>Authenticate teachers and render their private class rosters.</li>
            <li>Calculate attendance averages and identify absent student patterns.</li>
            <li>Reconcile monthly collected fees versus outstanding dues.</li>
            <li>Maintain session settings, active themes, and plan tier limits.</li>
            <li>Provide diagnostic support when requested by the teacher.</li>
            <li>Protect the platform against security vulnerabilities and denial-of-service attempts.</li>
          </ul>
        </section>

        {/* Section 4 */}
        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            4. Teacher Responsibility for Student &amp; Parent Data
          </h3>
          <p>
            Because student and parent information is supplied directly by the teacher, teachers are responsible for ensuring they have the proper authorization, parental consent, or lawful basis under applicable local regulations to enter names and telephone numbers into the software.
          </p>
          <p>
            Teachers should only input information necessary for class management. ClassMate does not request or require sensitive government identity records, medical records, or banking credentials for students.
          </p>
        </section>

        {/* Section 5 */}
        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            5. Backend Architecture &amp; Data Storage
          </h3>
          <p>
            In this Version 1 prototype, state is stored in your local browser storage. When Version 2 connects to persistent cloud infrastructure, data will be stored in Google Cloud Firestore in accordance with Firebase security rules. We avoid absolute statements such as &quot;we can never access your data&quot; because authorized cloud system engineers may need access to server databases during rare maintenance, data migrations, or critical security reviews.
          </p>
        </section>

        {/* Section 6 */}
        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            6. Data Security
          </h3>
          <p>
            We implement industry-standard administrative, physical, and technical precautions to safeguard teacher and student information. While we strive to maintain robust defenses, no system connected to the internet can guarantee 100% absolute invulnerability.
          </p>
        </section>

        {/* Section 7 */}
        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            7. Data Sharing &amp; No Advertising Sales
          </h3>
          <p>
            ClassMate does not sell, rent, or monetize personal information. We do not use student or parent contact details for advertising, profiling, or lead generation. Data is only shared with essential infrastructure partners (such as Google Cloud/Firebase) strictly as needed to host and run the application.
          </p>
        </section>

        {/* Section 8 */}
        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            8. User Rights &amp; Access
          </h3>
          <p>
            Teachers retain access to review, modify, and delete the student, class, and fee records stored in their account. If you believe inaccurate data exists, you can edit it immediately via the Students and Classes management views.
          </p>
        </section>

        {/* Section 9 */}
        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            9. Account Deletion
          </h3>
          <p>
            Teachers can request permanent removal of their account through the Account &amp; Data Controls in Settings. When persistent backend infrastructure is active, account deletion permanently removes the teacher&apos;s authentication record, classes, student rosters, attendance logs, and fee ledgers.
          </p>
        </section>

        {/* Section 10 */}
        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            10. Cookies &amp; Local Storage
          </h3>
          <p>
            ClassMate utilizes browser LocalStorage for essential functional capabilities, such as preserving your login session state, active theme preference (Light/Dark mode), and subscription plan tier. We do not utilize third-party behavioral tracking cookies.
          </p>
        </section>

        {/* Section 11 */}
        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            11. Third-Party Cloud Services
          </h3>
          <p>
            Google Cloud Platform / Firebase: Provides hosted cloud database (Firestore), authentication services, and hosting infrastructure when production backend connectivity is established.
          </p>
        </section>

        {/* Section 12 */}
        <section className="space-y-2">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            12. Changes to This Privacy Policy
          </h3>
          <p>
            We may revise this policy as new product capabilities are introduced. Any substantial changes will be reflected within this page alongside an updated effective date.
          </p>
        </section>

        {/* Section 13 */}
        <section className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            13. Contact
          </h3>
          <p>
            If you have questions about this policy or your data, please contact:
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
