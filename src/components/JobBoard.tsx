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
  BookOpen
} from "lucide-react";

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
      const formData = new URLSearchParams();
      formData.append("candidate_name", name);
      formData.append("candidate_email", email);
      formData.append("resume_text", resumeText);
      formData.append("scenario_answer", scenarioAnswer);

      const response = await fetch(`/api/jobs/${selectedJob?.id}/apply`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData.toString()
      });

      const data = await response.json();
      if (data.success) {
        setResult(data.data);
        if (onApplySuccess) onApplySuccess();
      } else {
        setErrorMsg(data.message || "حدث خطأ غير متوقع أثناء معالجة الطلب.");
      }
    } catch (err: any) {
      console.error("Error submitting application:", err);
      setErrorMsg("تعذر الاتصال بالخادم لتقييم الموقف. يرجى المحاولة لاحقاً.");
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
        <div className="bg-white rounded-2xl border border-slate-250 shadow-xs p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Briefcase className="text-indigo-650 h-5.5 w-5.5" />
                شواغر وظيفية تفاعلية بـ "تقييم المواقف العملي"
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                تصفح الفرص المتاحة في كبرى الشركات اليمنية، وقدم إثبات مهارتك الفني الميداني للعبور المباشر والموثوق لأصحاب العمل.
              </p>
            </div>
            
            {/* Search Box */}
            <div className="relative w-full sm:w-72">
              <span className="absolute right-3 top-2.5 text-slate-400">
                <Search className="h-4 w-4" />
              </span>
              <input
                type="text"
                placeholder="ابحث عن وظيفة، شركة، أو مهارة..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-9 pl-3 py-1.5 text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredJobs.length === 0 ? (
              <div className="col-span-1 md:col-span-2 text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <Briefcase className="h-10 w-10 text-slate-350 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-500">لا توجد وظائف شاغرة توافق بحثك حالياً.</p>
                <p className="text-xs text-slate-400 mt-1">تفضل بزيارة دليل أصحاب العمل لتسجيل شركتك ونشر سيناريوهاتك.</p>
              </div>
            ) : (
              filteredJobs.map(job => (
                <div 
                  key={job.id} 
                  className="bg-white border border-slate-200/90 hover:border-indigo-600 rounded-2xl p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between group"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <span className="bg-indigo-50 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shrink-0 border border-indigo-100/40">
                        <Building2 className="h-3 w-3" />
                        {job.company_name || "شركة مسجلة"}
                      </span>
                      <span className="text-[10px] text-slate-400 flex items-center gap-1 font-semibold">
                        <Clock className="h-3 w-3" />
                        {new Date(job.created_at).toLocaleDateString("ar-YE")}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-sm sm:text-base font-black text-slate-900 group-hover:text-indigo-650 transition">
                        {job.title}
                      </h4>
                      <p className="text-xs text-slate-550 line-clamp-3 leading-relaxed mt-1">
                        {job.description}
                      </p>
                    </div>

                    {/* Requirements Tags */}
                    <div className="flex flex-wrap gap-1 pt-1">
                      {job.requirements_json.map((req, idx) => (
                        <span key={idx} className="bg-slate-100 text-slate-600 border border-slate-150 text-[9px] font-bold px-2 py-0.5 rounded">
                          {req}
                        </span>
                      ))}
                    </div>

                    {/* Practical Scenario Teaser Banner */}
                    <div className="bg-amber-50/50 border border-amber-150/50 rounded-xl p-3 text-[11px] leading-relaxed">
                      <p className="font-extrabold text-amber-900 flex items-center gap-1 mb-0.5">
                        <HelpCircle className="h-3.5 w-3.5 text-amber-500 shrink-0 animate-pulse" />
                        <span>تقييم الموقف الميداني المتاح:</span>
                      </p>
                      <p className="text-slate-600 line-clamp-2">
                        {job.scenario_problem}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 font-bold">
                      الوزن: 60% سيرة | 40% كفاءة
                    </span>
                    <button
                      onClick={() => handleApplyClick(job)}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-1.5 rounded-xl transition shadow-xs flex items-center gap-1"
                    >
                      <span>تفاصيل والتقديم المباشر</span>
                      <ArrowLeft className="h-3.5 w-3.5 rotate-180" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        // ================= EXPERIMENTAL STEPPED INTERACTIVE APPLY SHEET =================
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xl p-6 max-w-4xl mx-auto space-y-6">
          
          {/* Header */}
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-150">
            <div className="flex items-center gap-3">
              <button 
                onClick={handleBackToJobs}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
                title="الرجوع للوظائف"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div>
                <span className="bg-indigo-50 text-indigo-805 text-[10px] font-bold px-2 py-0.5 rounded border border-indigo-100">
                  {selectedJob?.company_name}
                </span>
                <h3 className="text-md sm:text-lg font-black text-slate-900 mt-0.5">
                  طلب تقديم مخصص على: {selectedJob?.title}
                </h3>
              </div>
            </div>
            
            <div className="hidden sm:block text-left">
              <span className="text-[10px] bg-amber-50 border border-amber-200 text-amber-800 font-bold px-2.5 py-1 rounded-full">
                🔥 تصفية ذكية قائمة على الميدان
              </span>
            </div>
          </div>

          {!result ? (
            // Form interface
            <form onSubmit={handleApplySubmit} className="space-y-6">
              
              {errorMsg && (
                <div className="bg-rose-50 border-r-4 border-rose-500 text-rose-900 p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2">
                  <ShieldAlert className="h-4.5 w-4.5 text-rose-600 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Full name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">الاسم الكامل للمرشح (برباعي):</label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="مثال: يوسف صالح سعيد العمودي"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>

                {/* Email address */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">البريد الإلكتروني للاتصال والمقابلة:</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="example@yourdomain.com"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Parsed / Pasted Resume Section */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-bold text-slate-700">محتوى السيرة الذاتية (نص):</label>
                  {currentResumeText && (
                    <button
                      type="button"
                      onClick={() => setResumeText(currentResumeText)}
                      className="text-[10px] text-indigo-650 hover:underline font-bold flex items-center gap-1"
                    >
                      🚀 مزامنة وتعبئة السيرة التي رفعتها حديثاً
                    </button>
                  )}
                </div>
                <textarea
                  value={resumeText}
                  onChange={e => setResumeText(e.target.value)}
                  placeholder="انسخ محتوى سيرتك الذاتية هنا أو اضغط على الرابط أعلاه لتعبئتها بالتوازي مع ما رفعت..."
                  className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs text-slate-800 h-28 focus:outline-none focus:border-indigo-500 leading-relaxed font-sans"
                  required
                />
              </div>

              {/* The Innovation: Practical Scenario assessment segment */}
              <div className="bg-linear-to-b from-slate-50 to-amber-50/20 border border-slate-200 rounded-2xl p-5 space-y-4">
                <div className="flex items-start gap-2.5">
                  <div className="bg-amber-100 text-amber-700 rounded-lg p-2 shrink-0">
                    <PenTool className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-black text-amber-950">
                      اختبار الكفاءة الميدانية العملي (Practical Assessment)
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      يُرجى قراءة سيناريو المشكلة الحقيقي المحدد من شركة <strong className="text-slate-800">{selectedJob?.company_name}</strong> بعناية، وصياغة الخطوات الميدانية الثلاث التي ستفعلها فوراً. تذكر أن النظام يكشف الإجابات الإنشائية المنسوخة ويطابقها بنقاط الحل الميدانية المعتمدة.
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-amber-200 rounded-xl p-4 shadow-xs">
                  <span className="text-[9px] bg-amber-100 text-amber-800 font-black px-2 py-0.5 rounded">السيناريو التقني المطروح</span>
                  <p className="text-xs text-slate-800 font-bold mt-2 leading-relaxed">
                    "{selectedJob?.scenario_problem}"
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">خطوات الحل واقتراحك الفني لمعالجة المشكلة:</label>
                  <textarea
                    value={scenarioAnswer}
                    onChange={e => setScenarioAnswer(e.target.value)}
                    placeholder="اكتب ردك بشكل نقاط تقنية واضحة ومباشرة (مثلاً: 1. القيام بفحص... 2. تفعيل... 3. التحقق من...). منطق الفحص الذي صممت به خطواتك هو مفتاح النجاح."
                    className="w-full bg-white border border-amber-200 rounded-xl p-3 text-xs text-slate-800 h-36 focus:outline-none focus:border-indigo-500 leading-relaxed"
                    required
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleBackToJobs}
                  className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition text-xs font-bold"
                >
                  إلغاء التقديم
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 text-white transition text-xs font-bold flex items-center gap-1.5 shadow-md shadow-indigo-100"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>جاري التقييم الفوري بالذكاء الاصطناعي...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <span>إرسال وتطبيق التقييم الذكي</span>
                    </>
                  )}
                </button>
              </div>

            </form>
          ) : (
            // ================= REVEAL IMMEDIATE EVALUATION REPORT =================
            <div className="space-y-6 animate-fade-in text-slate-800">
              
              <div className="bg-emerald-50 border border-emerald-150 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="bg-emerald-500 text-white rounded-full p-2.5 shrink-0 shadow-lg shadow-emerald-100">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="text-base font-black text-emerald-950">🎉 اكتمل التقييم والتقديم المباشر بنجاح!</h4>
                    <p className="text-xs text-slate-600 mt-1">
                      تم استلام طلبك وملاءمته بنجاح. أُرسلت البيانات الكاملة لجهة التوظيف بنجاح.
                    </p>
                  </div>
                </div>

                <div className="text-center bg-white border border-emerald-200 px-4 py-2.5 rounded-2xl min-w-28 shadow-xs">
                  <span className="text-[10px] text-slate-400 font-bold leading-none block mb-0.5">درجة التقييم الكلية</span>
                  <span className="text-2xl font-black text-emerald-700">{result.overall_score}%</span>
                </div>
              </div>

              {/* Evaluation bento Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                
                {/* Resume Match Card */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
                  <h4 className="font-extrabold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                    <BookOpen className="text-indigo-600 h-4.5 w-4.5" />
                    <span>مطابقة وتوافق السيرة الذاتية (60%)</span>
                  </h4>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-semibold">نسبة توافق المهارات والخبرة:</span>
                    <span className="text-sm font-bold bg-indigo-50 text-indigo-750 px-2.5 py-0.5 rounded-full border border-indigo-100/60">
                      {result.match_score}%
                    </span>
                  </div>

                  <div className="space-y-2.5 pt-1">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">المهارات المكتشفة المطابقة الشروط:</span>
                      <div className="flex flex-wrap gap-1">
                        {result.matched_skills.length === 0 ? (
                          <span className="text-[10px] text-slate-450 italic">لا توجد مهارات متطابقة معلنة.</span>
                        ) : (
                          result.matched_skills.map((s, i) => (
                            <span key={i} className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-100/40 px-2 py-0.5 rounded font-bold">✔ {s}</span>
                          ))
                        )}
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">المهارات والخبرات الناقصة:</span>
                      <div className="flex flex-wrap gap-1">
                        {result.missing_skills.length === 0 ? (
                          <span className="text-[9px] bg-teal-50 text-teal-800 px-2 py-0.5 rounded font-bold">كل المهارات المطلوبة متوفرة! 🚀</span>
                        ) : (
                          result.missing_skills.map((s, i) => (
                            <span key={i} className="text-[10px] bg-amber-50 text-amber-800 border border-amber-100/40 px-2 py-0.5 rounded font-bold">⚠ {s}</span>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="bg-indigo-50/30 border border-indigo-100/40 rounded-xl p-3 text-[11px] leading-relaxed">
                    <p className="font-extrabold text-indigo-950 mb-0.5">توصية المستشار المهني الذكي:</p>
                    <p className="text-slate-650">{result.recommendation}</p>
                  </div>
                </div>

                {/* Scenario Match Card */}
                <div className="bg-white border border-slate-250 rounded-2xl p-5 space-y-4 shadow-xs">
                  <h4 className="font-extrabold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                    <Cpu className="text-amber-600 h-4.5 w-4.5 animate-pulse" />
                    <span>تقييم الموقف الفني الميداني (40%)</span>
                  </h4>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-semibold">الدرجة الفنية للموقف:</span>
                    <span className="text-sm font-bold bg-amber-50 text-amber-80 * 20 px-2.5 py-0.5 rounded-full border border-amber-150">
                      {result.scenario_score}/10
                    </span>
                  </div>

                  <div className="bg-slate-50 border border-slate-150 p-2.5 rounded-xl text-[11px]">
                    <span className="font-extrabold text-slate-500 block mb-1">النقاط أو الحلول الأساسية التي ذكرتها:</span>
                    <div className="bg-white rounded p-1.5 min-h-12 border border-slate-100">
                      <span className="text-xs font-bold text-indigo-700">
                        {result.scenario_points_matchedCount > 0 
                          ? `رائع! أشرت بنجاح إلى ${result.scenario_points_matchedCount} من أصل النقاط الميدانية المعتمدة لمنع تحايل الإجابات العامة.` 
                          : "لم يتم رصد النقاط الجوهرية المحددة للخلل. يبدو الرد عاماً أو تعميمياً."}
                      </span>
                    </div>
                  </div>

                  <div className="bg-amber-50/30 border border-amber-100 rounded-xl p-3 text-[11px] leading-relaxed">
                    <p className="font-extrabold text-amber-950 mb-0.5">تقرير تقييم الحل الميداني (AI Critic):</p>
                    <p className="text-slate-650 italic">{result.scenario_feedback}</p>
                  </div>
                </div>

              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center">
                <p className="text-xs text-slate-500 font-medium">
                  تم تسجيل ملفك بنجاح في قاعدة بيانات الشركة. سيقوم مسؤولو التوظيف في <strong className="text-slate-800">{selectedJob?.company_name}</strong> بمراجعة منطق حلّك الميداني وتنسيق الخطوة التالية.
                </p>
                <button
                  onClick={handleBackToJobs}
                  className="mt-3 bg-indigo-600 hover:bg-indigo-700 text-white py-1.5 px-4 rounded-xl text-xs font-bold transition"
                >
                  العودة لقائمة الشواغر الوظيفية
                </button>
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
}
