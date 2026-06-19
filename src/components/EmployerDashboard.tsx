import React, { useState, useEffect } from "react";
import { Company, JobPosting, Application } from "../types";
import { 
  Building2, 
  MapPin, 
  PlusCircle, 
  Users, 
  Award, 
  TrendingUp, 
  Lightbulb, 
  CheckCircle2, 
  Clock, 
  Send, 
  BookOpen, 
  FileCheck, 
  ShieldAlert,
  Sliders,
  Sparkles,
  Search,
  Check
} from "lucide-react";

interface EmployerDashboardProps {
  companies: Company[];
  isSaaSMode?: boolean;
  tenantCompany?: Company | null;
  onEnableSaaS?: (comp: Company) => void;
}

export default function EmployerDashboard({ companies, isSaaSMode, tenantCompany, onEnableSaaS }: EmployerDashboardProps) {
  // SaaS Registration Form
  const [tenantName, setTenantName] = useState("");
  const [tenantIndustry, setTenantIndustry] = useState("");
  const [tenantLocation, setTenantLocation] = useState("");
  const [tenantDesc, setTenantDesc] = useState("");

  // SaaS tenant states
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>("");
  const [activeCompany, setActiveCompany] = useState<Company | null>(null);
  
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  
  const [showAddJobModal, setShowAddJobModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Job Post Form State
  const [jobTitle, setJobTitle] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [skillsCsv, setSkillsCsv] = useState("");
  const [scenarioProblem, setScenarioProblem] = useState("");
  const [scenarioPointsCsv, setScenarioPointsCsv] = useState("");
  const [experienceWeight, setExperienceWeight] = useState(80); // Default to 80% practical experience
  
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [activeJobFilter, setActiveJobFilter] = useState<string>("all");

  const [showDemo, setShowDemo] = useState(false);

  // Load active company on selector change
  useEffect(() => {
    if (isSaaSMode && tenantCompany) {
      setSelectedCompanyId(tenantCompany.id);
    } else if (showDemo && companies.length > 0 && !selectedCompanyId) {
      // Default to Al Kuraimi Bank or first company in Demo
      const defaultComp = companies.find(c => c.name.includes("الكريمي")) || companies[0];
      setSelectedCompanyId(defaultComp.id);
    }
  }, [isSaaSMode, tenantCompany, showDemo, companies, selectedCompanyId]);

  useEffect(() => {
    if (isSaaSMode && tenantCompany) {
      setActiveCompany(tenantCompany);
    } else {
      const comp = companies.find(c => c.id === selectedCompanyId) || null;
      setActiveCompany(comp);
    }
  }, [selectedCompanyId, companies, isSaaSMode, tenantCompany]);

  // Load jobs and applications for active company
  const loadCompanyData = async () => {
    if (!selectedCompanyId && (!isSaaSMode || !tenantCompany)) return;
    const cid = isSaaSMode && tenantCompany ? tenantCompany.id : selectedCompanyId;
    if (!cid) return;
    
    setIsLoading(true);
    try {
      // Step A: Fetch jobs for company
      const jobsRes = await fetch(`/api/jobs?company_id=${selectedCompanyId}`);
      const jobsData = await jobsRes.json();
      if (jobsData.success) {
        setJobs(jobsData.data);
      }

      // Step B: Fetch isolated applications for this company only
      const appsRes = await fetch(`/api/companies/${selectedCompanyId}/applications`);
      const appsData = await appsRes.json();
      if (appsData.success) {
        setApplications(appsData.data);
      }
    } catch (err) {
      console.error("Error loading employer data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCompanyData();
  }, [selectedCompanyId]);

  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobTitle || !jobDesc || !scenarioProblem || !scenarioPointsCsv) {
      setErrorMsg("الرجاء تعبئة كافة الحقول الفنية الجوهرية قبل نشر الإعلان.");
      return;
    }

    setIsLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const cid = isSaaSMode && tenantCompany ? tenantCompany.id : selectedCompanyId;
      const payload = {
        company_id: cid,
        title: jobTitle,
        description: jobDesc,
        requirements_json: skillsCsv.split(",").map(s => s.trim()).filter(Boolean),
        scenario_problem: scenarioProblem,
        scenario_key_points: scenarioPointsCsv.split(",").map(p => p.trim()).filter(Boolean),
        education_weight: 100 - experienceWeight,
        experience_weight: experienceWeight
      };

      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.success) {
        setSuccessMsg("تم تسجيل ونشر الوظيفة وسيناريو الكفاءة بنظام التوظيف المفتوح!");
        setJobTitle("");
        setJobDesc("");
        setSkillsCsv("");
        setScenarioProblem("");
        setScenarioPointsCsv("");
        setShowAddJobModal(false);
        // Refresh local listings
        loadCompanyData();
      } else {
        setErrorMsg(data.message || "فشلت عملية حفظ البيانات.");
      }
    } catch (err) {
      setErrorMsg("خطأ في الاتصال بالشبكة.");
    } finally {
      setIsLoading(false);
    }
  };

  // Filter candidates based on selected job filter
  const filteredApps = activeJobFilter === "all" 
    ? applications 
    : applications.filter(app => app.job_id === activeJobFilter);

  const handleSaaSSetup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenantName || !tenantIndustry || !tenantLocation) {
      setErrorMsg("الرجاء إدخال بيانات الشركة الأساسية");
      return;
    }
    const newTarget: Company = {
      id: `saas-${Date.now()}`,
      name: tenantName,
      industry: tenantIndustry,
      location: tenantLocation,
      description: tenantDesc || `نظام التوظيف والإدارة للكوادر بشركة ${tenantName}`,
      required_skills: [],
    };
    if (onEnableSaaS) {
      onEnableSaaS(newTarget);
    }
  };

  if (!isSaaSMode && !showDemo) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="glass-panel text-right rounded-3xl p-6 md:p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full blur-2xl opacity-60 -translate-y-1/2 translate-x-1/4 pointer-events-none"></div>
          <div className="flex items-center gap-4 mb-6 justify-start flex-row-reverse relative z-10">
             <div className="w-14 h-14 bg-gradient-to-br from-indigo-50 to-indigo-100 border border-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center shadow-sm">
                 <Building2 className="w-7 h-7 stroke-[2]" />
             </div>
             <div className="text-right">
                 <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">إعداد مساحة التوظيف الذكية <span className="bg-gradient-to-l from-indigo-700 to-indigo-500 bg-clip-text text-transparent font-bold">(SaaS)</span></h2>
                 <p className="text-xs text-slate-500 font-medium mt-1">بناءً على طلبك، يمكنك تجهيز النظام الآن ليصبح منصة توظيف حصرية تحمل اسم وهوية شركتك.</p>
             </div>
          </div>
          
          <form onSubmit={handleSaaSSetup} className="space-y-5 pt-5 border-t border-slate-200/60 relative z-10">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
               <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">اسم الشركة أو المؤسسة</label>
                  <input type="text" required value={tenantName} onChange={e => setTenantName(e.target.value)} placeholder="مثال: شركة النظم المتقدمة" className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 transition-all shadow-sm" />
               </div>
               <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">القطاع / المجال</label>
                  <input type="text" required value={tenantIndustry} onChange={e => setTenantIndustry(e.target.value)} placeholder="مثال: تقنية المعلومات" className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 transition-all shadow-sm" />
               </div>
               <div className="md:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">الموقع</label>
                  <input type="text" required value={tenantLocation} onChange={e => setTenantLocation(e.target.value)} placeholder="مثال: صنعاء، اليمن" className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 transition-all shadow-sm" />
               </div>
               <div className="md:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">وصف الشركة (اختياري)</label>
                  <textarea value={tenantDesc} onChange={e => setTenantDesc(e.target.value)} placeholder="نبذة مختصرة عن نشاط الشركة..." className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 transition-all shadow-sm min-h-[100px] resize-y" />
               </div>
             </div>
             
             <div className="pt-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
                <button type="submit" className="w-full sm:w-auto btn-elegant text-white font-bold px-8 py-3 rounded-xl transition-all flex items-center justify-center gap-2 text-sm">
                  <span>إعداد مساحة عمل الشركة وبدء التوظيف</span>
                  <span>🚀</span>
                </button>
                <button type="button" onClick={() => setShowDemo(true)} className="text-[11px] font-bold text-slate-500 hover:text-indigo-600 transition-colors underline underline-offset-4 decoration-slate-300 hover:decoration-indigo-300">
                  أو استمر كزائر لتجربة النظام بالاعتماد على شركات تجريبية (Demo)
                </button>
             </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in relative z-10">
      
      {/* SaaS Employer Select Bar */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-slate-800 shadow-xl text-white rounded-3xl p-6 md:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 mix-blend-overlay"></div>
        <div className="space-y-2 relative z-10">
          <span className="inline-block text-[9px] bg-indigo-500/20 text-indigo-300 font-extrabold px-2.5 py-1 rounded-md uppercase tracking-widest border border-indigo-400/20 backdrop-blur-sm shadow-inner">
            {isSaaSMode ? "منصة توظيف خاصة (White-Label)" : "بوابة أصحاب العمل المعروضة كـ (Demo)"}
          </span>
          <h2 className="text-lg sm:text-2xl font-black flex items-center gap-3 tracking-tight">
            <Building2 className="text-indigo-400 h-6 w-6 sm:h-7 sm:w-7 drop-shadow-md" />
            <span>{isSaaSMode && tenantCompany ? `لوحة توظيف مهندسي وموظفي ${tenantCompany.name}` : "لوحة تخطيط ومراقبة توظيف الشركات اليمنية"}</span>
          </h2>
          <p className="text-xs text-slate-400/90 font-medium max-w-xl leading-relaxed">
            {isSaaSMode ? "أدر شواغرك الخاصة وافحص مهارات المتقدمين لنظامك بكل استقلالية وخصوصية. النظام مدعوم بذكاء اصطناعي يحلل الكفاءات بحيادية تامة." : "اختر شركتك الوطنية لإدارة الشواغر، مراجعة حلول السيناريوهات العملية، وترتيب الكوادر المتقدمة بناءً على المواءمة الميدانية."}
          </p>
        </div>

        {/* Tenant Selector (Hide in SaaS Mode because there is only ONE tenant) */}
        {!isSaaSMode && (
          <div className="flex items-center gap-2 relative z-10">
            <label className="text-[11px] font-bold text-slate-300 shrink-0 uppercase tracking-wide">إدارة حساب شركة:</label>
            <select
              value={selectedCompanyId}
              onChange={e => {
                setSelectedCompanyId(e.target.value);
                setActiveJobFilter("all");
              }}
              className="bg-slate-800/80 text-white border border-slate-700/80 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-600 min-w-56 font-bold shadow-sm backdrop-blur-md transition-all cursor-pointer"
            >
              {companies.map(c => (
                <option key={c.id} value={c.id} className="bg-slate-800">{c.name}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {activeCompany && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          
          {/* Company Side Panel */}
          <div className="lg:col-span-1 bg-white border border-slate-200 rounded-3xl p-6 space-y-5 shadow-sm hover:shadow-xl hover:shadow-slate-200/40 transition-all glow-card">
            <div className="text-center pb-5 border-b border-slate-100">
              <div className="w-20 h-20 bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200/80 rounded-3xl flex items-center justify-center mx-auto text-slate-700 font-black text-2xl mb-3 shadow-inner">
                {activeCompany.name.slice(0, 2)}
              </div>
              <h3 className="text-base font-black text-slate-900 tracking-tight">{activeCompany.name}</h3>
              <p className="text-[11px] text-slate-500 font-medium mt-1">{activeCompany.location}</p>
            </div>

            <div className="space-y-4">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-extrabold block mb-1.5 flex items-center gap-1.5">
                  <Bookmark className="w-3 h-3 text-indigo-400" />
                  الرؤية والوصف
                </span>
                <p className="text-xs text-slate-600 leading-relaxed font-medium bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {activeCompany.description}
                </p>
              </div>

              <div>
                <span className="text-[9px] uppercase tracking-wider text-slate-450 font-bold block mb-1">شواغر الوظائف النشطة</span>
                <span className="inline-block bg-indigo-50 text-indigo-800 font-extrabold text-xs px-2.5 py-0.5 rounded-full">
                  {jobs.length} شواغر معلنة
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <button
                onClick={() => setShowAddJobModal(true)}
                className="w-full bg-indigo-650 hover:bg-indigo-700 text-white py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-md shadow-indigo-100"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                <span>إضافة وظيفة بموقف عملي</span>
              </button>
            </div>
          </div>

          {/* Core applications dashboard */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Quick Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              
              <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-3 shadow-xs">
                <div className="bg-indigo-50 text-indigo-600 rounded-xl p-2.5 shrink-0">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 font-bold block">إجمالي المتقدمين</span>
                  <span className="text-lg font-black text-slate-900">{applications.length}</span>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-3 shadow-xs">
                <div className="bg-amber-50 text-amber-655 rounded-xl p-2.5 shrink-0 animate-pulse">
                  <Award className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 font-bold block">متوسط كفاءة المتقدمين</span>
                  <span className="text-lg font-black text-slate-900 font-mono">
                    {applications.length > 0 
                      ? `${Math.round(applications.reduce((acc, curr) => acc + curr.overall_score, 0) / applications.length)}%` 
                      : "--"}
                  </span>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-3 shadow-xs">
                <div className="bg-emerald-50 text-emerald-600 rounded-xl p-2.5 shrink-0">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 font-bold block">معدل الفلترة الأوتوماتيكي</span>
                  <span className="text-lg font-black text-slate-900">100% مدعوم AI</span>
                </div>
              </div>

            </div>

            {/* Post Vacancy Form (Conditional Panel instead of complex modal for stability) */}
            {showAddJobModal && (
              <div className="bg-linear-to-b from-indigo-50/50 to-white rounded-2xl border border-indigo-200 p-6 space-y-5 animate-fade-in text-slate-800">
                <div className="flex items-center justify-between pb-3 border-b border-indigo-150">
                  <h3 className="text-sm sm:text-base font-black text-indigo-950 flex items-center gap-1.5">
                    <Sparkles className="h-4.5 w-4.5 text-indigo-600" />
                    <span>تجهيز ونشر شاغر جديد بذكاء اصطناعي تفاعلي</span>
                  </h3>
                  <button 
                    onClick={() => setShowAddJobModal(false)}
                    className="text-xs text-indigo-650 hover:underline font-bold"
                  >
                    إلغاء وطي النموذج
                  </button>
                </div>

                <form onSubmit={handlePostJob} className="space-y-4">
                  {errorMsg && (
                    <div className="bg-rose-50 border-r-3 border-rose-500 text-rose-900 p-3 rounded-lg text-xs font-semibold">
                      {errorMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-650 mb-1">المسمى الوظيفي المطلوب:</label>
                      <input
                        type="text"
                        value={jobTitle}
                        onChange={e => setJobTitle(e.target.value)}
                        placeholder="مثال: مسؤول حماية أمن معلومات وشبكات سيسكو"
                        className="w-full bg-white border border-slate-250 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-650 mb-1">المهارات والكلمات المفتاحية (مفصولة بفاصلة):</label>
                      <input
                        type="text"
                        value={skillsCsv}
                        onChange={e => setSkillsCsv(e.target.value)}
                        placeholder="Cisco, Firewall, Wireshark, Bash, CCNA"
                        className="w-full bg-white border border-slate-250 rounded-xl px-3 py-1.5 text-xs text-slate-850 tracking-wide"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-650 mb-1">الوصف والمهام الوظيفية الكلية:</label>
                    <textarea
                      value={jobDesc}
                      onChange={e => setJobDesc(e.target.value)}
                      placeholder="صف المتطلبات العامة والمهام والشهادات المرغوبة في المنشأة..."
                      className="w-full bg-white border border-slate-250 rounded-xl p-3 text-xs text-slate-800 h-20 focus:outline-none"
                      required
                    />
                  </div>

                  <div className="bg-amber-50/50 border border-amber-200 rounded-2xl p-5 space-y-3">
                    <h4 className="text-xs font-black text-amber-900 flex items-center gap-1">
                      <Lightbulb className="h-4 w-4 text-amber-500" />
                      <span>معالجة تحايل الإجابات النظرية بـ "إثبات الكفاءة بالمواقف":</span>
                    </h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      هنا يضع صاحب الشركة أو المهندس الخبير سيناريو مشكلة ميدانية فعلية حدثت في العمل، ثم يسرد أهم الكلمات المفتاحية أو نقاط الحل (النقاط الجوهرية) التي يتوجب على المتقدم ذكرها. وسيقوم محرك الذكاء الاصطناعي بفحص إجابات المتقدمين بناءً على هذه النقاط بدقة متناهية وإعطاء تقييم حقيقي وموضوعي.
                    </p>

                    <div className="space-y-3 pt-1">
                      <div>
                        <label className="block text-xs font-bold text-amber-950 mb-1">سرد المشكلة/السيناريو العملي الميداني:</label>
                        <textarea
                          value={scenarioProblem}
                          onChange={e => setScenarioProblem(e.target.value)}
                          placeholder="مثال: حدث خلل في خادم الـ DNS وتزامن اتصالات المشتركين مما أدى لانقطاع إشارة البث، ما الخطوات الثلاث التي تتبعها لكشف العيب يدوياً؟"
                          className="w-full bg-white border border-amber-200 rounded-xl p-3 text-xs text-slate-800 h-24 focus:outline-none"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-amber-950 mb-1">نقاط الحل المعتمدة لمنع التحريف (مستندة بفاصلة):</label>
                        <input
                          type="text"
                          value={scenarioPointsCsv}
                          onChange={e => setScenarioPointsCsv(e.target.value)}
                          placeholder="مثال: فحص السجلات log، التحقق من منفذ البث 53، تفريغ الذاكرة المؤقتة للـ DNS"
                          className="w-full bg-white border border-amber-200 rounded-xl px-3 py-2 text-xs text-slate-805"
                          required
                        />
                        <span className="text-[10px] text-slate-400 mt-0.5 block">ملاحظة: سيقارنها الذكاء الاصطناعي دلالياً حتى وإن اختلف تركيب الجملة.</span>
                      </div>

                      {/* Weighted Scoring Slider */}
                      <div className="pt-3 border-t border-amber-200/50">
                         <label className="block text-xs font-black text-amber-950 mb-2">
                            استراتيجية الموازنة (نظام الأوزان المتغيرة):
                         </label>
                         <div className="flex items-center gap-3">
                           <span className="text-[10px] sm:text-xs font-bold text-slate-600 block text-center">الشهادات<br/>{100 - experienceWeight}%</span>
                           <input
                             type="range"
                             min="0"
                             max="100"
                             step="5"
                             value={experienceWeight}
                             onChange={(e) => setExperienceWeight(parseInt(e.target.value))}
                             className="flex-1 h-2 bg-amber-200 rounded-lg appearance-none cursor-pointer accent-indigo-650 focus:outline-none"
                           />
                           <span className="text-[10px] sm:text-xs font-bold text-indigo-700 block text-center">الخبرة الميدانية<br/>{experienceWeight}%</span>
                         </div>
                         <p className="text-[10px] text-slate-500 mt-2 text-center">كلما زاد وزن الخبرة الميدانية، يقوم النظام بترشيح الكفاءة العملية حتى لو لم يملك شهادة.</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAddJobModal(false)}
                      className="px-4 py-1.5 rounded-xl border border-slate-200 text-slate-600 bg-white text-xs font-bold"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-1.5 rounded-xl bg-indigo-650 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1 shadow-xs"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>نشر وتفعيل الشاغر</span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* List of applications / Candidates sorted automatically */}
            <div className="bg-white border border-slate-250 shadow-xs rounded-2xl p-5 space-y-4">
              
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-md font-bold text-slate-900 flex items-center gap-1.5">
                    <Sliders className="h-5 w-5 text-indigo-650 animate-spin-slow" />
                    <span>المتقدمين المرتبين حسب كفاءة المواءمة (Ranking Engine)</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    يقوم نظام الترتيب والفلترة برسم خوارزمية ذكية تجمع بين 60% وزن مطابقة السير و40% دقة خطوات حل المشاكل العملية.
                  </p>
                </div>

                {/* Job Filter selector */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-bold shrink-0">تصفية حسب الشاغر:</span>
                  <select
                    value={activeJobFilter}
                    onChange={e => setActiveJobFilter(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-slate-705 px-3 py-1 text-xs rounded-lg focus:outline-none focus:border-indigo-500 font-bold"
                  >
                    <option value="all">كل الوظائف المعلنة</option>
                    {jobs.map(j => (
                      <option key={j.id} value={j.id}>{j.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              {filteredApps.length === 0 ? (
                <div className="text-center py-16 text-slate-500 space-y-2">
                  <Users className="h-12 w-12 text-slate-300 mx-auto" />
                  <p className="text-sm font-bold">لا يوجد مرشحين تقدموا لهذا المرشح/الشاغر بعد.</p>
                  <p className="text-xs text-slate-400">عندما يقوم فني أو مبرمج بتقديم طلبه عبر منصة البوابة، ستظهر التقارير التفصيلية المرفقة بتقرير الذكاء الاصطناعي مباشرة هنا!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredApps.map((app, index) => (
                    <div 
                      key={app.id}
                      className="bg-slate-50 hover:bg-slate-100/70 border border-slate-200 rounded-2xl p-5 transition space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        {/* Candidate head details */}
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-indigo-100 border border-indigo-200 text-indigo-700 flex items-center justify-center font-extrabold text-sm shadow-xs shrink-0">
                            #{index + 1}
                          </div>
                          <div>
                            <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                              <span>{app.candidate_name}</span>
                              <span className="bg-emerald-55 bg-emerald-100 text-emerald-800 text-[9px] font-extrabold px-2 py-0.2 rounded-full border border-emerald-100">
                                مرشح مؤهل
                              </span>
                            </h4>
                            <p className="text-[11px] text-slate-450 mt-0.5">
                              متقدم لوظيفة: <strong className="text-slate-700">{app.job_title}</strong> • {app.candidate_email || "بدون بريد محدد"}
                            </p>
                          </div>
                        </div>

                        {/* Candidate Weighted Performance Radial */}
                        <div className="flex gap-2 shrink-0">
                          
                          {/* Sira Match Score */}
                          <div className="bg-white border border-slate-200 rounded-xl px-2.5 py-1 text-center min-w-[70px] shadow-xs">
                            <span className="text-[9px] text-slate-400 font-bold block leading-none mb-0.5">سيرة ذاتية</span>
                            <span className="text-xs font-black text-indigo-700">{app.match_score}%</span>
                          </div>

                          {/* Scenario Skill score */}
                          <div className="bg-white border border-slate-200 rounded-xl px-2.5 py-1 text-center min-w-[70px] shadow-xs">
                            <span className="text-[9px] text-slate-400 font-bold block leading-none mb-0.5">حل عملي</span>
                            <span className="text-xs font-black text-amber-700">{app.scenario_score}/10</span>
                          </div>

                          {/* Overall algorithm score */}
                          <div className="bg-slate-900 border border-slate-950 rounded-xl px-2.5 py-1 text-center min-w-[75px] shadow-sm text-white">
                            <span className="text-[9px] text-slate-400 font-bold block leading-none mb-0.5">الكفاءة الكلية</span>
                            <span className="text-xs font-bold text-indigo-400">{app.overall_score}%</span>
                          </div>

                        </div>
                      </div>

                      {/* Technical Audit Bento Card */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200/60">
                        {/* Resume Match output */}
                        <div className="bg-white rounded-xl p-3.5 border border-slate-200 text-xs space-y-2">
                          <p className="font-extrabold text-slate-800 flex items-center gap-1.5 pb-1 border-b border-slate-50">
                            <BookOpen className="h-3.5 w-3.5 text-indigo-650" />
                            <span>تقرير توافق مهارات السيرة</span>
                          </p>
                          <div className="space-y-1.5 text-[11px]">
                            <p className="text-slate-600 leading-relaxed font-semibold">
                              <span className="text-slate-400 font-bold block">التوصية الموجهة للمرشح:</span>
                              "{app.recommendation}"
                            </p>
                            <div>
                              <span className="text-slate-400 font-bold block mb-1">المهارات والخبرات المفقودة لديه:</span>
                              <div className="flex flex-wrap gap-1">
                                {app.missing_skills.length === 0 ? (
                                  <span className="bg-teal-50 text-teal-800 text-[9px] px-1.5 py-0.2 rounded font-bold">لا يوجد مهارات ناقصة ✔</span>
                                ) : (
                                  app.missing_skills.map((s, i) => (
                                    <span key={i} className="bg-amber-50 text-amber-900 text-[9px] font-bold px-1.5 py-0.2 rounded border border-amber-100">⚠ {s}</span>
                                  ))
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Scenario grading output */}
                        <div className="bg-white rounded-xl p-3.5 border border-slate-200 text-xs space-y-2 flex flex-col justify-between">
                          <div>
                            <p className="font-extrabold text-slate-800 flex items-center gap-1.5 pb-1 border-b border-slate-50">
                              <Award className="h-3.5 w-3.5 text-amber-500" />
                              <span>تفاصيل تقييم منطق الحل العملي</span>
                            </p>
                            <div className="space-y-2 text-[11px] leading-relaxed pt-1.5">
                              <div className="p-2 bg-slate-50 border border-slate-150 rounded">
                                <span className="text-slate-400 font-bold block mb-0.5">جواب المرشح الميداني:</span>
                                <p className="text-slate-700 italic line-clamp-3">"{app.scenario_answer}"</p>
                              </div>
                              <p className="text-slate-650">
                                <span className="text-slate-400 font-bold block">نقد الذكاء الاصطناعي الفني:</span>
                                "{app.scenario_feedback}"
                              </p>
                            </div>
                          </div>
                          
                          {/* AI Match Report Summary */}
                          {app.match_summary && (
                            <div className="mt-3 p-2 bg-indigo-50/70 border border-indigo-100 rounded-lg">
                               <p className="text-[10px] font-bold text-indigo-800">📋 تقرير الموازنة المدعوم بالذكاء الاصطناعي:</p>
                               <p className="text-[11px] font-medium text-slate-700 mt-0.5">{app.match_summary}</p>
                            </div>
                          )}
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              )}

            </div>

          </div>

        </div>
      )}

    </div>
  );
}
