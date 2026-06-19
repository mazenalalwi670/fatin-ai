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
  Check,
  Bookmark,
  Loader2
} from "lucide-react";
import { SpotlightCard } from "./ui/spotlight-card";
import { BentoGrid, BentoGridItem } from "./ui/bento-grid";
import { motion, AnimatePresence } from "framer-motion";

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

  // Stats interactive states
  const [hoveredScoreBar, setHoveredScoreBar] = useState<string | null>(null);
  const [highlightedCandidateId, setHighlightedCandidateId] = useState<string | null>(null);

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
    const cid = isSaaSMode && tenantCompany ? tenantCompany.id : selectedCompanyId;
    if (!cid) return;
    
    setIsLoading(true);
    try {
      // Step A: Fetch jobs for company
      const jobsRes = await fetch(`/api/jobs?company_id=${cid}`);
      if (!jobsRes.ok) {
        throw new Error(`خطأ في جلب بيانات الوظائف: كود الحالة ${jobsRes.status}`);
      }
      const jobsContentType = jobsRes.headers.get("content-type");
      if (!jobsContentType || !jobsContentType.includes("application/json")) {
        throw new Error("البيانات الراجعة للوظائف ليست بصيغة JSON صالحة.");
      }
      const jobsData = await jobsRes.json();
      if (jobsData.success) {
        setJobs(jobsData.data);
      }

      // Step B: Fetch isolated applications for this company only
      const appsRes = await fetch(`/api/companies/${cid}/applications`);
      if (!appsRes.ok) {
        throw new Error(`خطأ في جلب بيانات المتقدمين: كود الحالة ${appsRes.status}`);
      }
      const appsContentType = appsRes.headers.get("content-type");
      if (!appsContentType || !appsContentType.includes("application/json")) {
        throw new Error("البيانات الراجعة للمتقدمين ليست بصيغة JSON صالحة.");
      }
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
  }, [selectedCompanyId, tenantCompany?.id, isSaaSMode]);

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
      is_verified: false,
    };
    if (onEnableSaaS) {
      onEnableSaaS(newTarget);
    }
  };

  if (!isSaaSMode && !showDemo) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <SpotlightCard spotlightColor="rgba(99,102,241,0.15)" className="bg-white text-right rounded-3xl p-6 md:p-8 border-slate-200 shadow-[0_0_40px_rgba(99,102,241,0.05)] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 rounded-full blur-3xl opacity-60 -translate-y-1/2 translate-x-1/4 pointer-events-none"></div>
          
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-4 mb-6 justify-start flex-row-reverse relative z-10">
             <div className="w-14 h-14 bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 rounded-2xl flex items-center justify-center shadow-inner">
                 <Building2 className="w-7 h-7 stroke-[2]" />
             </div>
             <div className="text-right">
                 <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">ابدأ إدارة توظيف شركتك بذكاء</h2>
                 <p className="text-xs text-slate-600 font-medium mt-1">بناءً على طلبك، يمكنك تجهيز النظام الآن ليصبح منصة توظيف حصرية تحمل اسم وهوية شركتك.</p>
             </div>
          </motion.div>
          
          <motion.form initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} onSubmit={handleSaaSSetup} className="space-y-6 pt-5 border-t border-slate-200 relative z-10">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
               <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">اسم الشركة أو المؤسسة</label>
                  <input type="text" required value={tenantName} onChange={e => setTenantName(e.target.value)} placeholder="مثال: شركة النظم المتقدمة" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-sans" />
               </div>
               <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">القطاع / المجال</label>
                  <input type="text" required value={tenantIndustry} onChange={e => setTenantIndustry(e.target.value)} placeholder="مثال: تقنية المعلومات" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-sans" />
               </div>
               <div className="md:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">الموقع</label>
                  <input type="text" required value={tenantLocation} onChange={e => setTenantLocation(e.target.value)} placeholder="مثال: صنعاء، اليمن" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-sans" />
               </div>
               <div className="md:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">وصف الشركة (اختياري)</label>
                  <textarea value={tenantDesc} onChange={e => setTenantDesc(e.target.value)} placeholder="نبذة مختصرة عن نشاط الشركة..." className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all min-h-[100px] resize-y font-sans" />
               </div>
             </div>
             
             <div className="pt-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
                <button type="submit" className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-8 py-3 rounded-xl transition-colors flex items-center justify-center gap-2 text-sm shadow-[0_0_20px_rgba(79,70,229,0.3)]">
                  <span>إعداد مساحة عمل الشركة وبدء التوظيف</span>
                  <Sparkles className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => setShowDemo(true)} className="text-[11px] font-bold text-slate-500 hover:text-indigo-600 transition-colors underline underline-offset-4 decoration-slate-600 hover:decoration-indigo-500">
                  أو استكشف المنصة عبر نسخة تجريبية
                </button>
             </div>
          </motion.form>
        </SpotlightCard>
      </div>
    );
  }

  // Live calculations for Bento Grid
  const statsApps = activeJobFilter === "all" 
    ? applications 
    : applications.filter(app => app.job_id === activeJobFilter);

  const statsCount = statsApps.length;
  const highMatchCount = statsApps.filter(a => a.overall_score >= 80).length;
  const medMatchCount = statsApps.filter(a => a.overall_score >= 60 && a.overall_score < 80).length;
  const lowMatchCount = statsApps.filter(a => a.overall_score < 60).length;

  const avgCVScore = statsCount > 0 
    ? Math.round(statsApps.reduce((acc, curr) => acc + curr.match_score, 0) / statsCount) 
    : 0;
  const avgPracticalScore = statsCount > 0 
    ? Math.round(statsApps.reduce((acc, curr) => acc + (curr.scenario_score * 10), 0) / statsCount) 
    : 0;

  const sortedTalents = [...statsApps]
    .sort((a, b) => b.overall_score - a.overall_score)
    .slice(0, 3);

  return (
    <div className="space-y-6 animate-fade-in relative z-10">
      
      {/* SaaS Employer Select Bar */}
      <SpotlightCard className="bg-white border-slate-200 shadow-[0_0_40px_rgba(99,102,241,0.05)] text-slate-900 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6 relative overflow-hidden" spotlightColor="rgba(99,102,241,0.1)">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/10 to-transparent opacity-50"></div>
        <div className="space-y-2 relative z-10">
          <span className="inline-block text-[10px] bg-indigo-500/10 text-indigo-600 font-extrabold px-3 py-1.5 rounded-md uppercase tracking-widest border border-indigo-500/20 backdrop-blur-sm shadow-inner">
            {isSaaSMode ? "منصة توظيف خاصة (White-Label)" : "بوابة أصحاب العمل المعروضة كـ (Demo)"}
          </span>
          <h2 className="text-lg sm:text-2xl font-black flex items-center gap-3 tracking-tight">
            <Building2 className="text-indigo-600 h-6 w-6 sm:h-7 sm:w-7 drop-shadow-md" />
            <span>{isSaaSMode && tenantCompany ? `لوحة توظيف مهندسي وموظفي ${tenantCompany.name}` : "لوحة تخطيط ومراقبة توظيف الشركات"}</span>
          </h2>
          <p className="text-xs text-slate-600 font-medium max-w-xl leading-relaxed">
            {isSaaSMode ? "أدر شواغرك الخاصة وافحص مهارات المتقدمين لنظامك بكل استقلالية وخصوصية. النظام مدعوم بذكاء اصطناعي يحلل الكفاءات بحيادية تامة." : "اختر شركتك الوطنية لإدارة الشواغر، مراجعة حلول السيناريوهات العملية، وترتيب الكوادر المتقدمة بناءً على المواءمة الميدانية."}
          </p>
        </div>

        {/* Tenant Selector (Hide in SaaS Mode because there is only ONE tenant) */}
        {!isSaaSMode && (
          <div className="flex items-center gap-2 relative z-10">
            <label className="text-[11px] font-bold text-slate-600 shrink-0 uppercase tracking-wide">إدارة حساب شركة:</label>
            <select
              value={selectedCompanyId}
              onChange={e => {
                setSelectedCompanyId(e.target.value);
                setActiveJobFilter("all");
              }}
              className="bg-slate-50 text-slate-900 border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 min-w-[220px] font-bold shadow-sm backdrop-blur-md transition-all cursor-pointer appearance-none"
            >
              {companies.map(c => (
                <option key={c.id} value={c.id} className="bg-white">{c.name}</option>
              ))}
            </select>
          </div>
        )}
      </SpotlightCard>

      {activeCompany && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          
          {/* Company Side Panel */}
          <SpotlightCard className="lg:col-span-1 bg-white border-slate-200 rounded-3xl p-6 space-y-5 transition-all" spotlightColor="rgba(99,102,241,0.1)">
            <div className="text-center pb-5 border-b border-slate-200">
              <div className="w-20 h-20 bg-slate-100 border border-slate-200 rounded-3xl flex items-center justify-center mx-auto text-slate-900 font-black text-2xl mb-3 shadow-inner">
                {activeCompany.name.slice(0, 2)}
              </div>
              <h3 className="text-base font-black text-slate-900 tracking-tight">{activeCompany.name}</h3>
              <p className="text-[11px] text-slate-600 font-medium mt-1">{activeCompany.location}</p>
            </div>

            <div className="space-y-4">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-slate-500 font-extrabold block mb-1.5 flex items-center gap-1.5">
                  <Bookmark className="w-3 h-3 text-indigo-600" />
                  الرؤية والوصف
                </span>
                <p className="text-xs text-slate-700 leading-relaxed font-medium bg-slate-100 p-3 rounded-xl border border-slate-200">
                  {activeCompany.description}
                </p>
              </div>

              <div>
                <span className="text-[9px] uppercase tracking-wider text-slate-500 font-bold block mb-1">شواغر الوظائف النشطة</span>
                <span className="inline-block bg-indigo-500/10 text-indigo-600 font-extrabold text-xs px-2.5 py-1 rounded-md border border-indigo-500/20">
                  {jobs.length} شواغر معلنة
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200">
              <button
                onClick={() => setShowAddJobModal(true)}
                className="w-full bg-indigo-600 text-white border border-indigo-500/30 hover:border-indigo-500 py-2.5 px-3 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-sm"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                <span>إضافة وظيفة بموقف عملي</span>
              </button>
            </div>
          </SpotlightCard>

          {/* Core applications dashboard */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Quick Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              
              <SpotlightCard className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-4" spotlightColor="rgba(99,102,241,0.1)">
                <div className="bg-indigo-500/10 text-indigo-600 border border-indigo-500/20 rounded-xl p-3 shrink-0">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">إجمالي المتقدمين</span>
                  <span className="text-xl font-black text-slate-900">{applications.length}</span>
                </div>
              </SpotlightCard>

              <SpotlightCard className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-4" spotlightColor="rgba(245,158,11,0.1)">
                <div className="bg-amber-500/10 text-amber-600 border border-amber-500/20 rounded-xl p-3 shrink-0 animate-pulse">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">متوسط كفاءة المتقدمين</span>
                  <span className="text-xl font-black text-amber-700 font-mono">
                    {applications.length > 0 
                      ? `${Math.round(applications.reduce((acc, curr) => acc + curr.overall_score, 0) / applications.length)}%` 
                      : "--"}
                  </span>
                </div>
              </SpotlightCard>

              <SpotlightCard className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-4" spotlightColor="rgba(16,185,129,0.1)">
                <div className="bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 rounded-xl p-3 shrink-0">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">معدل الفلترة الأوتوماتيكي</span>
                  <span className="text-lg font-black text-emerald-700">100% بالـ AI</span>
                </div>
              </SpotlightCard>

            </div>

            {/* Live Statistics Bento Grid Component */}
            <div className="bg-slate-50/70 rounded-3xl border border-slate-200/90 p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-right">
                <div>
                  <h3 className="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-1.5 justify-start">
                    <Sparkles className="h-4 w-4 text-indigo-600 animate-pulse shrink-0" />
                    <span>لوحة الرقابة والتحليلات الحية (Live Intelligent Bento Stats)</span>
                  </h3>
                  <p className="text-[10px] text-slate-500 mt-1 leading-normal font-medium">
                    {activeJobFilter === "all" ? "مؤشرات تحليلية تفاعلية مجمعة لكافة المتقدمين للوظائف" : "تحليلات مخصصة للشاغر الوظيفي المحدد حالياً"}
                  </p>
                </div>
                <span className="text-[9px] bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full border border-indigo-200/30 font-black flex items-center gap-1.5 self-start sm:self-auto shadow-sm shrink-0">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                  لوحة التمكين المحدثة تلقائياً
                </span>
              </div>

              <BentoGrid className="md:auto-rows-[16.5rem] grid-cols-1 md:grid-cols-3 gap-5 max-w-none">
                {/* Item 1: Distribution Chart */}
                <motion.div 
                  variants={{
                    hidden: { opacity: 0, y: 24, scale: 0.97 },
                    visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: [0.25, 1, 0.5, 1] } }
                  }}
                  className="row-span-1 h-full"
                >
                  <SpotlightCard
                    spotlightColor="rgba(99,102,241,0.08)"
                    className="h-full rounded-3xl transition-all duration-500 p-5 bg-white border border-slate-200/90 flex flex-col justify-between hover:shadow-md hover:-translate-y-0.5"
                  >
                    <div className="w-full h-full flex flex-col justify-between">
                      <div className="flex items-end justify-around w-full h-[75%] pb-3 px-1 relative bg-slate-50/50 rounded-2xl border border-slate-200/60 shadow-inner">
                        {/* Bar 1: High */}
                        <div 
                          className="flex flex-col items-center group cursor-pointer w-1/4 relative"
                          onMouseEnter={() => setHoveredScoreBar("high")}
                          onMouseLeave={() => setHoveredScoreBar(null)}
                        >
                          <span className="text-[10px] font-black text-indigo-600 mb-1">{highMatchCount}</span>
                          <div className="w-full bg-slate-200/40 rounded-t-lg h-24 overflow-hidden relative border border-slate-250/20">
                            <div 
                              style={{ height: `${statsCount > 0 ? (highMatchCount / statsCount) * 100 : 35}%` }}
                              className="w-full bg-indigo-600 absolute bottom-0 transition-all duration-700 rounded-t-lg shadow-[0_0_8px_rgba(99,102,241,0.2)] group-hover:bg-indigo-700"
                            />
                          </div>
                          <span className="text-[8px] sm:text-[9px] font-black text-slate-500 mt-2 block shrink-0 text-center">ممتاز (80+)</span>
                        </div>

                        {/* Bar 2: Med */}
                        <div 
                          className="flex flex-col items-center group cursor-pointer w-1/4 relative"
                          onMouseEnter={() => setHoveredScoreBar("med")}
                          onMouseLeave={() => setHoveredScoreBar(null)}
                        >
                          <span className="text-[10px] font-black text-amber-600 mb-1">{medMatchCount}</span>
                          <div className="w-full bg-slate-200/40 rounded-t-lg h-24 overflow-hidden relative border border-slate-250/20">
                            <div 
                              style={{ height: `${statsCount > 0 ? (medMatchCount / statsCount) * 100 : 45}%` }}
                              className="w-full bg-amber-500 absolute bottom-0 transition-all duration-700 rounded-t-lg shadow-[0_0_8px_rgba(245,158,11,0.2)] group-hover:bg-amber-600"
                            />
                          </div>
                          <span className="text-[8px] sm:text-[9px] font-black text-slate-500 mt-2 block shrink-0 text-center">جيد (60-79)</span>
                        </div>

                        {/* Bar 3: Low */}
                        <div 
                          className="flex flex-col items-center group cursor-pointer w-1/4 relative"
                          onMouseEnter={() => setHoveredScoreBar("low")}
                          onMouseLeave={() => setHoveredScoreBar(null)}
                        >
                          <span className="text-[10px] font-black text-rose-500 mb-1">{lowMatchCount}</span>
                          <div className="w-full bg-slate-200/40 rounded-t-lg h-24 overflow-hidden relative border border-slate-250/20">
                            <div 
                              style={{ height: `${statsCount > 0 ? (lowMatchCount / statsCount) * 100 : 20}%` }}
                              className="w-full bg-rose-400 absolute bottom-0 transition-all duration-700 rounded-t-lg group-hover:bg-rose-500"
                            />
                          </div>
                          <span className="text-[8px] sm:text-[9px] font-black text-slate-500 mt-2 block shrink-0 text-center">مبتدئ (&lt;60)</span>
                        </div>
                      </div>

                      <div className="pt-2">
                        <div className="flex items-center gap-1.5 mb-0.5 justify-start">
                          <TrendingUp className="h-3.5 w-3.5 text-indigo-600" />
                          <h4 className="text-xs font-black text-slate-850">درجات الكفاءة الفنية</h4>
                        </div>
                        <p className="text-[9px] text-slate-500 font-bold leading-none">مستويات المواءمة الكلية لمهارات السيرة والخبرات</p>
                      </div>
                    </div>
                  </SpotlightCard>
                </motion.div>

                {/* Item 2: Comparative Gauge */}
                <motion.div 
                  variants={{
                    hidden: { opacity: 0, y: 24, scale: 0.97 },
                    visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: [0.25, 1, 0.5, 1] } }
                  }}
                  className="row-span-1 h-full"
                >
                  <SpotlightCard
                    spotlightColor="rgba(245,158,11,0.08)"
                    className="h-full rounded-3xl transition-all duration-500 p-5 bg-white border border-slate-200/90 flex flex-col justify-between hover:shadow-md hover:-translate-y-0.5"
                  >
                    <div className="w-full h-full flex flex-col justify-between">
                      <div className="flex flex-col justify-center gap-3.5 w-full h-[75%] p-4 bg-slate-50/50 rounded-2xl border border-slate-200/60 shadow-inner">
                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-[10px] font-black">
                            <span className="text-slate-700">متوسط مواءمة مهارات السيرة</span>
                            <span className="text-indigo-650 font-mono text-xs">{avgCVScore}%</span>
                          </div>
                          <div className="w-full bg-slate-200/50 h-2 rounded-full overflow-hidden relative border border-slate-200/10">
                            <div 
                              style={{ width: `${avgCVScore || 15}%` }}
                              className="h-full bg-indigo-600 transition-all duration-1000 rounded-full shadow-[0_0_5px_rgba(99,102,241,0.2)]"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-[10px] font-black">
                            <span className="text-slate-700">متوسط دقة الحلول العملية</span>
                            <span className="text-amber-650 font-mono text-xs">{avgPracticalScore}%</span>
                          </div>
                          <div className="w-full bg-slate-200/50 h-2 rounded-full overflow-hidden relative border border-slate-200/10">
                            <div 
                              style={{ width: `${avgPracticalScore || 15}%` }}
                              className="h-full bg-amber-500 transition-all duration-1000 rounded-full shadow-[0_0_5px_rgba(245,158,11,0.2)]"
                            />
                          </div>
                        </div>
                        
                        <div className="text-[8px] text-slate-500 text-center leading-normal border-t border-slate-200/30 pt-1.5 font-bold">
                          المعادلة التوازنية للحل المشخص بمجرد التدقيق والتقييم الذكي.
                        </div>
                      </div>

                      <div className="pt-2 text-right">
                        <div className="flex items-center gap-1.5 mb-0.5 justify-start">
                          <Sliders className="h-3.5 w-3.5 text-amber-500 animate-spin-slow" />
                          <h4 className="text-xs font-black text-slate-850">مقارنة مهارات وتطبيق المتقدم</h4>
                        </div>
                        <p className="text-[9px] text-slate-500 font-bold leading-none">مقارنة متوسط شهادات السيرة مقابل منطق التجربة</p>
                      </div>
                    </div>
                  </SpotlightCard>
                </motion.div>

                {/* Item 3: Top Nominated Podium */}
                <motion.div 
                  variants={{
                    hidden: { opacity: 0, y: 24, scale: 0.97 },
                    visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: [0.25, 1, 0.5, 1] } }
                  }}
                  className="row-span-1 h-full"
                >
                  <SpotlightCard
                    spotlightColor="rgba(16,185,129,0.08)"
                    className="h-full rounded-3xl transition-all duration-500 p-5 bg-white border border-slate-200/90 flex flex-col justify-between hover:shadow-md hover:-translate-y-0.5"
                  >
                    <div className="w-full h-full flex flex-col justify-between">
                      <div className="flex flex-col justify-start w-full h-[75%] p-3.5 bg-slate-50/50 rounded-2xl border border-slate-200/60 text-right overflow-y-auto custom-scrollbar shadow-inner">
                        {sortedTalents.length === 0 ? (
                          <div className="flex flex-col items-center justify-center h-full text-slate-400 py-4 gap-1 rounded-xl">
                            <Award className="h-6 w-6 text-slate-400/80 opacity-60" />
                            <span className="text-[9px] font-black text-slate-500">بانتظار تقديم المرشحين الأوائل...</span>
                          </div>
                        ) : (
                          <div className="space-y-2 w-full">
                            {sortedTalents.map((talent, index) => {
                              const isSelected = highlightedCandidateId === talent.id;
                              return (
                                <div 
                                  key={talent.id}
                                  onClick={() => {
                                    if (isSelected) {
                                      setHighlightedCandidateId(null);
                                    } else {
                                      setHighlightedCandidateId(talent.id);
                                      const idStr = `candidate-card-${talent.id}`;
                                      setTimeout(() => {
                                        const element = document.getElementById(idStr);
                                        if (element) {
                                          element.scrollIntoView({ behavior: "smooth", block: "center" });
                                        }
                                      }, 100);
                                    }
                                  }}
                                  className={`flex items-center justify-between px-2.5 py-1.5 rounded-xl border transition-all cursor-pointer ${
                                    isSelected 
                                      ? "bg-indigo-50 border-indigo-400 shadow-sm" 
                                      : "bg-white border-slate-200/80 hover:bg-slate-100 hover:border-slate-350"
                                  }`}
                                >
                                  <div className="flex items-center gap-2">
                                    <div className={`w-5 h-5 rounded-lg font-black text-[9px] flex items-center justify-center ${
                                      index === 0 ? "bg-amber-100 text-amber-700 border border-amber-300/40" :
                                      index === 1 ? "bg-slate-200 text-slate-700 border border-slate-300/50" :
                                      "bg-orange-100 text-orange-700 border border-orange-300/40"
                                    }`}>
                                      #{index + 1}
                                    </div>
                                    <span className="text-[10px] font-black text-slate-800 truncate max-w-[85px]">{talent.candidate_name}</span>
                                  </div>
                                  <div className="flex items-center gap-1.5 overflow-hidden">
                                    <span className="text-[9px] text-slate-500 font-bold truncate max-w-[50px]">{talent.job_title}</span>
                                    <span className="text-[9px] font-black bg-indigo-600 text-white px-1.5 py-0.5 rounded-md shrink-0">{talent.overall_score}%</span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      <div className="pt-2 text-right">
                        <div className="flex items-center gap-1.5 mb-0.5 justify-start">
                          <Award className="h-3.5 w-3.5 text-emerald-500 animate-bounce" />
                          <h4 className="text-xs font-black text-slate-850">أبرز المرشحين للتطابق</h4>
                        </div>
                        <p className="text-[9px] text-slate-500 font-bold leading-none">انقر لتحديد مكانه ومراجعته فورياً بالأسفل</p>
                      </div>
                    </div>
                  </SpotlightCard>
                </motion.div>
              </BentoGrid>
            </div>

            {/* Post Vacancy Form (Conditional Panel instead of complex modal for stability) */}
            <AnimatePresence>
              {showAddJobModal && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-white rounded-2xl border border-indigo-500/20 p-6 space-y-5 overflow-hidden"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-indigo-500/20">
                    <h3 className="text-sm sm:text-base font-black text-indigo-600 flex items-center gap-1.5">
                      <Sparkles className="h-4.5 w-4.5" />
                      <span>تجهيز ونشر شاغر جديد بذكاء اصطناعي تفاعلي</span>
                    </h3>
                    <button 
                      onClick={() => setShowAddJobModal(false)}
                      className="text-xs text-indigo-600 hover:text-indigo-600 transition-colors font-bold"
                    >
                      إلغاء وطي النموذج
                    </button>
                  </div>

                  <form onSubmit={handlePostJob} className="space-y-4 relative z-10">
                    {errorMsg && (
                      <div className="bg-red-950/40 border-r-3 border-red-500 text-red-300 p-3 rounded-lg text-xs font-semibold">
                        {errorMsg}
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">المسمى الوظيفي المطلوب:</label>
                        <input
                          type="text"
                          value={jobTitle}
                          onChange={e => setJobTitle(e.target.value)}
                          placeholder="مثال: مسؤول حماية أمن معلومات وشبكات سيسكو"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-sans"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">المهارات والكلمات المفتاحية (مفصولة بفاصلة):</label>
                        <input
                          type="text"
                          value={skillsCsv}
                          onChange={e => setSkillsCsv(e.target.value)}
                          placeholder="Cisco, Firewall, Wireshark, Bash, CCNA"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-sans"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">الوصف والمهام الوظيفية الكلية:</label>
                      <textarea
                        value={jobDesc}
                        onChange={e => setJobDesc(e.target.value)}
                        placeholder="صف المتطلبات العامة والمهام والشهادات المرغوبة في المنشأة..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-900 h-24 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-sans resize-y"
                        required
                      />
                    </div>

                    <div className="bg-amber-550/5 border border-amber-500/20 rounded-2xl p-5 space-y-4">
                      <h4 className="text-sm font-black text-amber-700 flex items-center gap-1.5">
                        <span className="text-lg">💡</span>
                        <span>معالجة تحايل الإجابات النظرية بـ "إثبات الكفاءة بالمواقف":</span>
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        هنا يضع صاحب الشركة أو المهندس الخبير سيناريو مشكلة ميدانية فعلية حدثت في العمل، ثم يسرد أهم الكلمات المفتاحية أو نقاط الحل (النقاط الجوهرية) التي يتوجب على المتقدم ذكرها. وسيقوم محرك الذكاء الاصطناعي بفحص إجابات المتقدمين بناءً على هذه النقاط بدقة متناهية.
                      </p>

                      <div className="space-y-4 pt-2">
                        <div>
                          <label className="block text-xs font-bold text-amber-700 mb-1.5">سرد المشكلة/السيناريو العملي الميداني:</label>
                          <textarea
                            value={scenarioProblem}
                            onChange={e => setScenarioProblem(e.target.value)}
                            placeholder="مثال: حدث خلل في خادم الـ DNS وتزامن اتصالات المشتركين..."
                            className="w-full bg-white border border-slate-300 rounded-xl p-4 text-xs text-slate-850 h-24 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 transition-all font-medium"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-amber-700 mb-1.5">نقاط الحل المعتمدة لمنع التحريف (مستندة بفاصلة):</label>
                          <input
                            type="text"
                            value={scenarioPointsCsv}
                            onChange={e => setScenarioPointsCsv(e.target.value)}
                            placeholder="مثال: فحص السجلات log، التحقق من منفذ البث 53..."
                            className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-xs text-slate-850 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 transition-all font-medium"
                            required
                          />
                          <span className="text-[10px] text-amber-700/80 mt-1 block font-semibold">ملاحظة: سيقارنها الذكاء الاصطناعي دلالياً حتى وإن اختلف تركيب الجملة.</span>
                        </div>

                        {/* Weighted Scoring Slider */}
                        <div className="pt-4 border-t border-amber-500/20">
                           <label className="block text-xs font-black text-amber-700 mb-3">
                              استراتيجية الموازنة (نظام الأوزان المتغيرة):
                           </label>
                           <div className="flex items-center gap-4">
                             <span className="text-[10px] sm:text-xs font-bold text-slate-600 block text-center min-w-[70px]">الشهادات<br/>{100 - experienceWeight}%</span>
                             <input
                               type="range"
                               min="0"
                               max="100"
                               step="5"
                               value={experienceWeight}
                               onChange={(e) => setExperienceWeight(parseInt(e.target.value))}
                               className="flex-1 h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500 focus:outline-none"
                             />
                             <span className="text-[10px] sm:text-xs font-bold text-indigo-600 block text-center min-w-[70px]">الخبرة الميدانية<br/>{experienceWeight}%</span>
                           </div>
                           <p className="text-[10px] text-slate-500 mt-3 text-center">كلما زاد وزن الخبرة الميدانية، يقوم النظام بترشيح الكفاءة العملية حتى لو لم يملك شهادة.</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddJobModal(false)}
                        className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors text-xs font-bold"
                      >
                        إلغاء
                      </button>
                      <button
                        type="submit"
                        disabled={isLoading}
                        className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white disabled:bg-slate-800 disabled:text-slate-500 text-xs font-bold flex items-center gap-1.5 shadow-[0_0_15px_rgba(79,70,229,0.3)] transition-colors"
                      >
                        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                        <span>نشر وتفعيل الشاغر</span>
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            {/* List of applications / Candidates sorted automatically */}
            <div className="bg-white border border-slate-200 shadow-[0_0_30px_rgba(99,102,241,0.03)] rounded-3xl p-6 space-y-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <h3 className="text-md sm:text-lg font-black text-slate-900 flex items-center gap-2">
                    <Sliders className="h-5 w-5 text-indigo-600" />
                    <span>المتقدمين المرتبين حسب كفاءة المواءمة (Ranking Engine)</span>
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    يقوم نظام الترتيب والفلترة برسم خوارزمية ذكية تجمع بين 60% وزن مطابقة السير و40% دقة خطوات حل المشاكل العملية.
                  </p>
                </div>

                {/* Job Filter selector */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-600 font-bold shrink-0">تصفية حسب الشاغر:</span>
                  <select
                    value={activeJobFilter}
                    onChange={e => setActiveJobFilter(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2 text-xs rounded-xl focus:outline-none focus:border-indigo-500 font-bold font-sans appearance-none"
                  >
                    <option value="all">كل الوظائف المعلنة</option>
                    {jobs.map(j => (
                      <option key={j.id} value={j.id}>{j.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              {filteredApps.length === 0 ? (
                <div className="text-center py-16 text-slate-500 space-y-3 bg-slate-100 rounded-2xl border border-dashed border-slate-200">
                  <Users className="h-12 w-12 text-slate-600 mx-auto" />
                  <p className="text-sm font-bold text-slate-600">لا يوجد مرشحين تقدموا لهذا الشاغر بعد.</p>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">عندما يقوم فني بتقديم طلبه، ستظهر التقارير التفصيلية المرفقة بتقرير الذكاء الاصطناعي مباشرة هنا!</p>
                </div>
              ) : (
                <div className="space-y-5">
                  {filteredApps.map((app, index) => (
                    <SpotlightCard 
                      id={`candidate-card-${app.id}`}
                      key={app.id}
                      spotlightColor={highlightedCandidateId === app.id ? "rgba(99,102,241,0.25)" : "rgba(99,102,241,0.12)"}
                      className={`p-6 bg-slate-50 rounded-3xl transition-all duration-500 border-2 ${
                        highlightedCandidateId === app.id 
                          ? "border-indigo-600 shadow-[0_0_40px_rgba(79,70,229,0.18)] bg-indigo-50/5 hover:bg-indigo-50/10 scale-[1.015] ring-2 ring-indigo-500/10" 
                          : "border-slate-200"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 relative z-10">
                        {/* Candidate head details */}
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 flex items-center justify-center font-black text-sm shadow-inner shrink-0">
                            #{index + 1}
                          </div>
                          <div>
                            <h4 className="text-base font-black text-slate-900 flex items-center gap-2">
                              <span>{app.candidate_name}</span>
                              <span className="bg-emerald-500/10 text-emerald-700 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                                مرشح مؤهل
                              </span>
                            </h4>
                            <p className="text-[11px] text-slate-600 mt-1">
                              متقدم لوظيفة: <strong className="text-slate-200">{app.job_title}</strong> • {app.candidate_email || "بدون بريد محدد"}
                            </p>
                          </div>
                        </div>

                        {/* Candidate Weighted Performance Radial */}
                        <div className="flex gap-2.5 shrink-0">
                          
                          {/* Sira Match Score */}
                          <div className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-center min-w-[75px]">
                            <span className="text-[9px] text-slate-500 font-bold block leading-none mb-1">السيرة الذاتية</span>
                            <span className="text-sm font-black text-indigo-600">{app.match_score}%</span>
                          </div>

                          {/* Scenario Skill score */}
                          <div className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-center min-w-[75px]">
                            <span className="text-[9px] text-slate-500 font-bold block leading-none mb-1">التقييم العملي</span>
                            <span className="text-sm font-black text-amber-700">{app.scenario_score}/10</span>
                          </div>

                          {/* Overall algorithm score */}
                          <div className="bg-gradient-to-br from-indigo-500/20 to-transparent border border-indigo-500/30 rounded-xl px-3 py-2 text-center min-w-[85px] shadow-inner">
                            <span className="text-[9px] text-indigo-700/80 font-bold block leading-none mb-1">الكفاءة الكلية</span>
                            <span className="text-sm font-black text-slate-900 drop-shadow-md">{app.overall_score}%</span>
                          </div>

                        </div>
                      </div>

                      {/* Technical Audit Bento Card */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 mt-4 border-t border-slate-200">
                        {/* Resume Match output */}
                        <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-3">
                          <p className="font-extrabold text-slate-900 flex items-center gap-1.5 pb-2 border-b border-slate-200">
                            <BookOpen className="h-4 w-4 text-indigo-600" />
                            <span>تقرير توافق مهارات السيرة</span>
                          </p>
                          <div className="space-y-2 text-xs">
                            <p className="text-slate-700 leading-relaxed font-semibold">
                              <span className="text-slate-500 font-bold block mb-0.5">التوصية الموجهة للمرشح:</span>
                              "{app.recommendation}"
                            </p>
                            <div className="pt-1">
                              <span className="text-slate-500 font-bold block mb-1.5">المهارات والخبرات المفقودة لديه:</span>
                              <div className="flex flex-wrap gap-1.5">
                                {app.missing_skills.length === 0 ? (
                                  <span className="bg-emerald-500/10 text-emerald-700 text-[10px] px-2 py-0.5 rounded font-bold border border-emerald-500/20">لا توجد مهارات ناقصة ✔</span>
                                ) : (
                                  app.missing_skills.map((s, i) => (
                                    <span key={i} className="bg-amber-500/10 text-amber-700 text-[10px] font-bold px-2 py-0.5 rounded border border-amber-500/20">⚠ {s}</span>
                                  ))
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Scenario grading output */}
                        <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-3 flex flex-col justify-between">
                          <div>
                            <p className="font-extrabold text-slate-900 flex items-center gap-1.5 pb-2 border-b border-slate-200">
                              <Award className="h-4 w-4 text-amber-600" />
                              <span>تفاصيل تقييم منطق الحل العملي</span>
                            </p>
                            <div className="space-y-2.5 text-xs leading-relaxed pt-1.5">
                              <div className="p-3 bg-slate-100 border border-slate-200 rounded-lg shadow-inner">
                                <span className="text-slate-500 font-bold block mb-1">جواب المرشح الميداني:</span>
                                <p className="text-slate-700 italic">"{app.scenario_answer}"</p>
                              </div>
                              <p className="text-slate-700 pt-1">
                                <span className="text-slate-500 font-bold block mb-0.5">نقد الذكاء الاصطناعي الفني:</span>
                                "{app.scenario_feedback}"
                              </p>
                            </div>
                          </div>
                          
                          {/* AI Match Report Summary */}
                          {app.match_summary && (
                            <div className="mt-4 p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl shadow-inner">
                               <p className="text-[10px] font-black text-indigo-600 mb-1">📋 تقرير الموازنة المدعوم بالذكاء الاصطناعي:</p>
                               <p className="text-xs font-semibold text-slate-700">{app.match_summary}</p>
                            </div>
                          )}
                        </div>
                      </div>

                    </SpotlightCard>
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
