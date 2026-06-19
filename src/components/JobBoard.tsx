import React, { useState, useEffect } from "react";
import { JobPosting, Application } from "../types";
import { 
  Briefcase, 
  MapPin, 
  Building2, 
  Cpu, 
  Sparkles, 
  CheckCircle2, 
  PenTool, 
  HelpCircle, 
  ShieldAlert, 
  ArrowLeft, 
  Clock, 
  Search,
  BookOpen,
  Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { SpotlightCard } from "./ui/spotlight-card";

interface JobBoardProps {
  currentResumeText: string;
  candidateName: string;
  onApplySuccess?: () => void;
}

export default function JobBoard({ currentResumeText, candidateName, onApplySuccess }: JobBoardProps) {
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedJob, setSelectedJob] = useState<JobPosting | null>(null);
  const [isApplying, setIsApplying] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Application Form State
  const [name, setName] = useState(candidateName || "");
  const [email, setEmail] = useState("");
  const [resumeText, setResumeText] = useState(currentResumeText || "");
  const [scenarioAnswer, setScenarioAnswer] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  
  // Completed Application Result
  const [result, setResult] = useState<Application | null>(null);

  useEffect(() => {
    async function fetchJobs() {
      try {
        const res = await fetch("/api/jobs");
        if (!res.ok) {
          throw new Error(`مشكلة في استرجاع الوظائف: كود الحالة ${res.status}`);
        }
        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          throw new Error("البيانات الراجعة للوظائف من السيرفر ليست بصيغة JSON صالحة.");
        }
        const data = await res.json();
        if (data.success) {
          setJobs(data.data);
        }
      } catch (err) {
        console.error("Error fetching jobs:", err);
      }
    }
    fetchJobs();
  }, []);

  // Update states when props change
  useEffect(() => {
    if (currentResumeText && !resumeText) {
      setResumeText(currentResumeText);
    }
    if (candidateName && !name) {
      setName(candidateName);
    }
  }, [currentResumeText, candidateName]);

  const filteredJobs = jobs.filter(job => 
    job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (job.company_name && job.company_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
    job.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleApplyClick = (job: JobPosting) => {
    setSelectedJob(job);
    setIsApplying(true);
    setResult(null);
    setErrorMsg("");
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setErrorMsg("الرجاء إدخال اسمك الكامل قبل التقديم.");
    if (!resumeText.trim()) return setErrorMsg("الرجاء توفير نص السيرة الذاتية (يمكن استخدام نتيجة التحليل السابقة).");
    if (!scenarioAnswer.trim()) return setErrorMsg("الرجاء كتابة خطوات الحل العملي للسيناريو بالتفصيل لتأكيد كفاءتك الميدانية.");

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      if (!selectedJob) {
        throw new Error("الرجاء اختيار وظيفة صالحة للتقديم أولاً.");
      }
      const formData = new URLSearchParams();
      formData.append("candidate_name", name);
      formData.append("candidate_email", email);
      formData.append("resume_text", resumeText);
      formData.append("scenario_answer", scenarioAnswer);

      const response = await fetch(`/api/jobs/${selectedJob.id}/apply`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData.toString()
      });

      if (!response.ok) {
        throw new Error(`تعذر معالجة الطلب: كود الحالة من السيرفر ${response.status}`);
      }
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("الرد من الخادم ليس بصيغة JSON صالحة.");
      }

      const data = await response.json();
      if (data.success) {
        setResult(data.data);
        if (onApplySuccess) onApplySuccess();
      } else {
        setErrorMsg(data.message || "حدث خطأ غير متوقع أثناء معالجة الطلب.");
      }
    } catch (err: any) {
      console.error("Error submitting application:", err);
      setErrorMsg(err.message || "تعذر الاتصال بالخادم لتقييم الموقف. يرجى المحاولة لاحقاً.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBackToJobs = () => {
    setIsApplying(false);
    setSelectedJob(null);
    setResult(null);
    setScenarioAnswer("");
    setErrorMsg("");
  };

  return (
    <div className="space-y-6">
      
      {!isApplying ? (
        // ================= LIST OF VACANCIES =================
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border border-slate-200 shadow-[0_0_40px_rgba(99,102,241,0.05)] p-6 space-y-6 relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/10 to-transparent pointer-events-none"></div>
          
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 relative z-10">
            <div>
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Briefcase className="text-indigo-600 h-5.5 w-5.5" />
                شواغر وظيفية تفاعلية بـ "تقييم المواقف العملي"
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                تصفح الفرص المتاحة في كبرى الشركات، وقدم إثبات مهارتك الفني الميداني للعبور المباشر.
              </p>
            </div>
            
            {/* Search Box */}
            <div className="relative w-full sm:w-72">
              <span className="absolute right-3 top-3 text-slate-500">
                <Search className="h-4 w-4" />
              </span>
              <input
                type="text"
                placeholder="ابحث عن وظيفة، شركة، أو مهارة..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-9 pl-4 py-2.5 text-xs text-slate-900 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-sans"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 relative z-10">
            {filteredJobs.length === 0 ? (
              <div className="col-span-1 md:col-span-2 text-center py-12 bg-slate-100 rounded-xl border border-dashed border-slate-200">
                <Briefcase className="h-10 w-10 text-slate-600 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-600">لا توجد وظائف شاغرة توافق بحثك حالياً.</p>
                <p className="text-xs text-slate-500 mt-1">تفضل بزيارة دليل أصحاب العمل لتسجيل شركتك ونشر سيناريوهاتك.</p>
              </div>
            ) : (
              filteredJobs.map((job, idx) => (
                <SpotlightCard 
                  key={job.id} 
                  spotlightColor="rgba(99,102,241,0.15)"
                  className="bg-slate-50 border-slate-200 hover:border-indigo-500/50 rounded-2xl p-6 transition-all flex flex-col justify-between group"
                >
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="space-y-4"
                  >
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <span className="bg-indigo-500/10 text-indigo-600 text-[10px] font-bold px-2.5 py-1 rounded-md flex items-center gap-1.5 shrink-0 border border-indigo-500/20">
                        <Building2 className="h-3.5 w-3.5" />
                        {job.company_name || "شركة مسجلة"}
                      </span>
                      <span className="text-[10px] text-slate-500 flex items-center gap-1.5 font-semibold">
                        <Clock className="h-3 w-3" />
                        {new Date(job.created_at).toLocaleDateString("ar-YE")}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-sm sm:text-base font-black text-slate-900 group-hover:text-indigo-600 transition-colors">
                        {job.title}
                      </h4>
                      <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed mt-2">
                        {job.description}
                      </p>
                    </div>

                    {/* Requirements Tags */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {job.requirements_json.map((req, idx) => (
                        <span key={idx} className="bg-slate-100 text-slate-700 border border-slate-200 text-[9px] font-bold px-2 py-0.5 rounded-full">
                          {req}
                        </span>
                      ))}
                    </div>

                    {/* Practical Scenario Teaser Banner */}
                    <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3.5 text-[11px] leading-relaxed relative overflow-hidden">
                      <div className="absolute -right-4 -top-4 w-12 h-12 bg-amber-500/20 blur-xl rounded-full"></div>
                      <p className="font-extrabold text-amber-700 flex items-center gap-1.5 mb-1 relative z-10">
                        <HelpCircle className="h-3.5 w-3.5 text-amber-700 shrink-0 animate-pulse" />
                        <span>تقييم الموقف الميداني المتاح:</span>
                      </p>
                      <p className="text-slate-700 line-clamp-2 relative z-10">
                        {job.scenario_problem}
                      </p>
                    </div>
                  </motion.div>

                  <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between">
                    <span className="text-[10px] text-indigo-600/80 font-bold tracking-wide">
                      الوزن: 60% سيرة | 40% كفاءة
                    </span>
                    <button
                      onClick={() => handleApplyClick(job)}
                      className="bg-indigo-600 text-white border border-indigo-500/30 hover:border-indigo-500 font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-xs flex items-center gap-1.5"
                    >
                      <span>تفاصيل والتقديم المباشر</span>
                      <ArrowLeft className="h-3.5 w-3.5 rotate-180" />
                    </button>
                  </div>
                </SpotlightCard>
              ))
            )}
          </div>
        </motion.div>
      ) : (
        // ================= EXPERIMENTAL STEPPED INTERACTIVE APPLY SHEET =================
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl border border-slate-200 shadow-[0_0_50px_rgba(99,102,241,0.1)] p-6 max-w-4xl mx-auto space-y-6 relative overflow-hidden"
        >
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent"></div>
          
          {/* Header */}
          <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-200 relative z-10">
            <div className="flex items-center gap-4">
              <button 
                onClick={handleBackToJobs}
                className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 hover:border-indigo-150 transition-all"
                title="الرجوع للوظائف"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div>
                <span className="bg-indigo-500/20 text-indigo-600 text-[10px] font-bold px-2.5 py-0.5 rounded border border-indigo-500/30">
                  {selectedJob?.company_name}
                </span>
                <h3 className="text-md sm:text-lg font-black text-slate-900 mt-1.5">
                  طلب تقديم مخصص على: {selectedJob?.title}
                </h3>
              </div>
            </div>
            
            <div className="hidden sm:block text-left">
              <span className="text-[10px] bg-amber-500/20 border border-amber-500/30 text-amber-700 font-bold px-3 py-1 rounded-full flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                تصفية ذكية قائمة على الميدان
              </span>
            </div>
          </div>

          {!result ? (
            // Form interface
            <motion.form 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onSubmit={handleApplySubmit} 
              className="space-y-6 relative z-10"
            >
              <AnimatePresence>
                {errorMsg && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-red-950/40 border-r-4 border-red-500 text-red-300 p-4 rounded-xl text-xs font-semibold flex items-center gap-3 overflow-hidden"
                  >
                    <ShieldAlert className="h-5 w-5 text-red-500 shrink-0" />
                    <span>{errorMsg}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Full name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">الاسم الكامل للمرشح (برباعي):</label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="مثال: يوسف صالح سعيد العمودي"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-sans"
                    required
                  />
                </div>

                {/* Email address */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">البريد الإلكتروني للاتصال والمقابلة:</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="example@yourdomain.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-sans"
                  />
                </div>
              </div>

              {/* Parsed / Pasted Resume Section */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-bold text-slate-700">محتوى السيرة الذاتية (نص):</label>
                  {currentResumeText && (
                    <button
                      type="button"
                      onClick={() => setResumeText(currentResumeText)}
                      className="text-[10px] text-indigo-600 hover:text-indigo-700 font-bold flex items-center gap-1 transition-colors bg-indigo-500/10 px-2 py-1 rounded-md"
                    >
                      🚀 مزامنة وتعبئة السيرة المرفوعة حديثاً
                    </button>
                  )}
                </div>
                <textarea
                  value={resumeText}
                  onChange={e => setResumeText(e.target.value)}
                  placeholder="انسخ محتوى سيرتك الذاتية هنا لتعبئتها..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-700 h-28 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-sans leading-relaxed"
                  required
                />
              </div>

              {/* The Innovation: Practical Scenario assessment segment */}
              <SpotlightCard spotlightColor="rgba(245,158,11,0.15)" className="bg-gradient-to-b from-amber-900/10 to-[#0a0a0a] border border-amber-500/20 rounded-2xl p-6 space-y-5">
                <div className="flex items-start gap-4">
                  <div className="bg-amber-500/20 text-amber-600 rounded-xl p-3 shrink-0 border border-amber-500/30">
                    <PenTool className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-amber-700 tracking-wide">
                      تحدي الكفاءة الميداني (Practical Assessment)
                    </h4>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                      يُرجى قراءة سيناريو المشكلة المقدم من شركة <strong className="text-slate-900">{selectedJob?.company_name}</strong> بعناية، وصياغة الخطوات الميدانية التي ستفعلها فوراً. يكشف النظام الإجابات المنسوخة ويطابقها بالحل الميداني.
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-amber-500/20 rounded-xl p-5 shadow-inner">
                  <span className="text-[10px] bg-amber-500/20 text-amber-600 font-black px-2.5 py-1 rounded uppercase tracking-wider">السيناريو التقني المطروح</span>
                  <p className="text-sm text-slate-200 font-bold mt-3 leading-relaxed">
                    "{selectedJob?.scenario_problem}"
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">خطوات الحل واقتراحك الفني لمعالجة المشكلة:</label>
                  <div className="relative">
                     <textarea
                       value={scenarioAnswer}
                       onChange={e => setScenarioAnswer(e.target.value)}
                       placeholder="اكتب ردك بشكل نقاط تقنية واضحة ومباشرة (مثلاً: 1. فحص... 2. تفعيل... 3. التحقق...). الكفاءة بالمنطق وليست بالإنشاء."
                       className="w-full bg-white border border-slate-300 rounded-xl p-4 text-sm text-slate-900 h-36 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 transition-all leading-relaxed font-medium"
                       required
                     />
                  </div>
                </div>
              </SpotlightCard>

              <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleBackToJobs}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-transparent border border-slate-200 hover:bg-slate-100 text-slate-700 transition-colors text-sm font-bold order-2 sm:order-1"
                >
                  إلغاء التقديم
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-8 py-3 rounded-xl bg-indigo-600 text-white transition-colors text-sm font-bold flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(79,70,229,0.3)] order-1 sm:order-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>جاري التقييم الفوري بالـ AI...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <span>إرسال وتطبيق التقييم الذكي</span>
                    </>
                  )}
                </button>
              </div>

            </motion.form>
          ) : (
            // ================= REVEAL IMMEDIATE EVALUATION REPORT =================
            <motion.div 
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               className="space-y-6 relative z-10"
            >
              
              <div className="bg-white border border-emerald-500/30 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-[0_0_30px_rgba(16,185,129,0.1)] relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-900/20 to-transparent pointer-events-none"></div>
                <div className="flex items-center gap-4 relative z-10">
                  <div className="bg-emerald-500 text-black rounded-full p-3 shrink-0 shadow-[0_0_15px_rgba(16,185,129,0.5)]">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="text-lg font-black text-emerald-700">🎉 اكتمل التقييم والتقديم المباشر بنجاح!</h4>
                    <p className="text-xs text-slate-600 mt-1">
                      تم استلام طلبك وملاءمته بنجاح. أُرسلت البيانات الكاملة لجهة التوظيف لتسريع فرزك.
                    </p>
                  </div>
                </div>

                <div className="text-center bg-slate-50 border border-emerald-500/20 px-5 py-3 rounded-2xl min-w-32 shadow-inner relative z-10">
                  <span className="text-[10px] text-emerald-600/70 font-bold uppercase tracking-widest block mb-1">الدرجة الكلية</span>
                  <span className="text-3xl font-black text-emerald-700 drop-shadow-md">{result.overall_score}%</span>
                </div>
              </div>

              {/* Evaluation bento Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                
                {/* Resume Match Card */}
                <SpotlightCard className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-5" spotlightColor="rgba(99,102,241,0.15)">
                  <h4 className="font-extrabold text-slate-900 border-b border-slate-200 pb-3 flex items-center gap-2">
                    <BookOpen className="text-indigo-600 h-5 w-5" />
                    <span>مطابقة السيرة الذاتية (60%)</span>
                  </h4>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-600 font-semibold">نسبة توافق المهارات والخبرة:</span>
                    <span className="text-sm font-bold bg-indigo-500/20 text-indigo-700 px-3 py-1 rounded-full border border-indigo-500/30">
                      {result.match_score}%
                    </span>
                  </div>

                  <div className="space-y-4 pt-2">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500 block mb-2 tracking-wider">المهارات المكتشفة المطابقة الشروط:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {result.matched_skills.length === 0 ? (
                          <span className="text-[10px] text-slate-600 italic">لا توجد مهارات متطابقة معلنة.</span>
                        ) : (
                          result.matched_skills.map((s, i) => (
                            <span key={i} className="text-[10px] bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 px-2.5 py-1 rounded-md font-bold">✔ {s}</span>
                          ))
                        )}
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500 block mb-2 tracking-wider">المهارات والخبرات الناقصة:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {result.missing_skills.length === 0 ? (
                          <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2.5 py-1 rounded-md font-bold border border-emerald-500/30">كل المهارات المطلوبة متوفرة! 🚀</span>
                        ) : (
                          result.missing_skills.map((s, i) => (
                            <span key={i} className="text-[10px] bg-amber-500/10 text-amber-700 border border-amber-500/20 px-2.5 py-1 rounded-md font-bold">⚠ {s}</span>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="bg-indigo-900/20 border border-indigo-500/20 rounded-xl p-4 text-xs leading-relaxed mt-4">
                    <p className="font-black text-indigo-700 mb-1">توصية المستشار المهني الذكي:</p>
                    <p className="text-indigo-100/70">{result.recommendation}</p>
                  </div>
                </SpotlightCard>

                {/* Scenario Match Card */}
                <SpotlightCard className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-5" spotlightColor="rgba(245,158,11,0.15)">
                  <h4 className="font-extrabold text-slate-900 border-b border-slate-200 pb-3 flex items-center gap-2">
                    <Cpu className="text-amber-600 h-5 w-5 animate-pulse" />
                    <span>تقييم الموقف الميداني (40%)</span>
                  </h4>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-600 font-semibold">الدرجة الفنية للموقف:</span>
                    <span className="text-sm font-bold bg-amber-500/20 text-amber-700 px-3 py-1 rounded-full border border-amber-500/30">
                      {result.scenario_score}/10
                    </span>
                  </div>

                  <div className="bg-white border border-slate-200 p-4 rounded-xl text-xs shadow-inner">
                    <span className="font-black text-slate-500 block mb-2 tracking-wide uppercase text-[10px]">النقاط الأساسية التي ذكرتها:</span>
                    <div className="bg-slate-100 rounded-lg p-3 min-h-12 border border-slate-200">
                      <span className="text-xs font-bold text-indigo-700">
                        {result.scenario_points_matchedCount > 0 
                          ? `رائع! أشرت بنجاح إلى ${result.scenario_points_matchedCount} من أصل النقاط الميدانية المعتمدة لمنع الإجابات العامة.` 
                          : "لم يتم رصد النقاط الجوهرية المحددة للخلل. يبدو الرد عاماً جداً."}
                      </span>
                    </div>
                  </div>

                  <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 text-xs leading-relaxed">
                    <p className="font-black text-amber-700 mb-1">تقرير تقييم الحل الميداني (AI Critic):</p>
                    <p className="text-slate-800 font-medium italic">{result.scenario_feedback}</p>
                  </div>
                </SpotlightCard>

              </div>

              <div className="p-5 bg-slate-100 rounded-2xl border border-slate-200 text-center mt-6 shadow-inner">
                <p className="text-sm text-slate-600 font-medium max-w-2xl mx-auto leading-relaxed">
                  تم تسجيل ملفك بنجاح. سيقوم مسؤولو التوظيف في <strong className="text-slate-900">{selectedJob?.company_name}</strong> بمراجعة منطق حلّك وتنسيق الخطوة التالية.
                </p>
                <button
                  onClick={handleBackToJobs}
                  className="mt-5 bg-white hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 active:bg-indigo-100 text-slate-900 py-2.5 px-6 rounded-xl text-xs sm:text-sm font-black transition-all border border-slate-200 shadow-sm"
                >
                  العودة لقائمة الشواغر الوظيفية
                </button>
              </div>

            </motion.div>
          )}

        </motion.div>
      )}

    </div>
  );
}
