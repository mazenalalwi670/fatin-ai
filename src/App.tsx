import React, { useState, useEffect } from "react";
import { Company, ResumeAnalysis } from "./types";
import ResumeUploader from "./components/ResumeUploader";
import CompanyMatchmaker from "./components/CompanyMatchmaker";
import RoadmapTracker from "./components/RoadmapTracker";
import CareerDirectory from "./components/CareerDirectory";
import JobBoard from "./components/JobBoard";
import EmployerDashboard from "./components/EmployerDashboard";
import { 
  Compass, 
  Sparkles, 
  Building2, 
  GraduationCap, 
  CheckCircle2, 
  FileCheck, 
  Briefcase, 
  RefreshCw, 
  Bookmark, 
  BadgeCheck, 
  MapPin, 
  Flame, 
  ShieldAlert, 
  Cpu, 
  BookMarked,
  Shield
} from "lucide-react";

import { BackgroundBeams } from "./components/ui/background-beams";
import { TextReveal } from "./components/ui/text-reveal";
import { SpotlightCard } from "./components/ui/spotlight-card";
import { BentoGrid, BentoGridItem } from "./components/ui/bento-grid";
import { motion } from "motion/react";
// @ts-ignore
import logoImg from "./assets/images/faten_employment_logo_1781882910354.jpg";

export default function App() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [activeAnalysis, setActiveAnalysis] = useState<any | null>(null);
  const [currentResumeText, setCurrentResumeText] = useState<string>("");
  const [candidateName, setCandidateName] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"uploader" | "jobs" | "employer" | "companies" | "directory">("uploader");

  // White-Label SaaS States
  const [isSaaSMode, setIsSaaSMode] = useState<boolean>(false);
  const [tenantCompany, setTenantCompany] = useState<Company | null>(null);

  // Fetch Yemeni companies on mount
  useEffect(() => {
    async function fetchCompanies() {
      try {
        const res = await fetch("/api/companies");
        if (!res.ok) {
          throw new Error(`مشكلة في الاتصال بالخادم: كود الحالة ${res.status}`);
        }
        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          throw new Error("الرد من السيرفر ليس بصيغة JSON صالحة.");
        }
        const data = await res.json();
        if (data.success) {
          setCompanies(data.data);
        }
      } catch (err) {
        console.error("Error fetching companies:", err);
      }
    }
    fetchCompanies();
  }, []);

  const handleAddNewCompany = (newComp: Company) => {
    setCompanies(prev => [newComp, ...prev]);
  };

  const handleAnalysisComplete = (data: any) => {
    setActiveAnalysis(data);
    
    // Save raw text for JobBoard integration
    if (data.rawText) {
      setCurrentResumeText(data.rawText);
    }

    // Try to guess candidate name from parsed text or preset
    if (data.rawText) {
      if (data.rawText.includes("أحمد عبدالرحمن الحاشدي")) {
        setCandidateName("أحمد عبدالرحمن الحاشدي");
      } else if (data.rawText.includes("أميرة عبدالله العبسي")) {
        setCandidateName("أميرة عبدالله العبسي");
      } else if (data.rawText.includes("بلال سعيد الحضرمي")) {
        setCandidateName("بلال سعيد الحضرمي");
      } else {
        setCandidateName("متقدم متميز");
      }
    } else {
      setCandidateName("مرشح المنصة");
    }

    setActiveTab("uploader"); // reset state on completion
  };

  const resetAnalysis = () => {
    setActiveAnalysis(null);
    setCurrentResumeText("");
    setCandidateName("");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-indigo-200 selection:text-indigo-900" dir="rtl">
      {/* Top Navigation Bar in Line with Professional Polish Spec */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center h-16 shrink-0 sticky top-0 z-50 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-4">
          
          {/* Logo & Platform Name */}
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 shrink-0 flex items-center justify-center p-0.5 bg-white border border-indigo-150 rounded-xl shadow-md relative overflow-hidden group">
               <img src={logoImg} alt="فَطِن للتوظيف" className="w-full h-full object-cover rounded-lg transition-transform duration-500 group-hover:scale-110" referrerPolicy="no-referrer" />
            </div>
            <div className="leading-tight">
              <h1 className="text-sm sm:text-base font-black text-slate-900 tracking-tight">
                {isSaaSMode && tenantCompany ? (
                  <>لوحة التوظيف | <span className="text-indigo-700 font-bold">{tenantCompany.name}</span></>
                ) : (
                  <>فَطِن <span className="text-indigo-700 font-bold">| لذكـاء التـوظيف</span></>
                )}
              </h1>
              <p className="text-[9px] text-slate-500 font-bold tracking-wide">
                {isSaaSMode ? "النظام مصمم ليخدم تخصص شركتكم بناءً على معايير السوق المهنية" : "بوابة التوجيه والتفتيش المهني اليمني"}
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex gap-5 lg:gap-7 text-xs font-bold text-slate-600 h-16 items-center">
            <button
              onClick={() => setActiveTab("uploader")}
              className={`h-16 flex items-center transition-all border-b-2 font-black tracking-wide ${
                activeTab === "uploader"
                  ? "text-indigo-700 border-indigo-600 drop-shadow-sm"
                  : "border-transparent hover:text-indigo-600 hover:border-indigo-200"
              }`}
            >
              لوحة التحكم والتحليل
            </button>
            <button
              onClick={() => setActiveTab("jobs")}
              className={`h-16 flex items-center transition-all border-b-2 font-black tracking-wide ${
                activeTab === "jobs"
                  ? "text-indigo-700 border-indigo-600 drop-shadow-sm"
                  : "border-transparent hover:text-indigo-600 hover:border-indigo-200"
              }`}
            >
              إدارة الفرص والتقييم الذكي
            </button>
            <button
              onClick={() => setActiveTab("employer")}
              className={`h-16 flex items-center transition-all border-b-2 font-black tracking-wide ${
                activeTab === "employer"
                  ? "text-indigo-700 border-indigo-600 drop-shadow-sm"
                  : "border-transparent hover:text-indigo-600 hover:border-indigo-200"
              }`}
            >
              إدارة التوظيف الرقمي
            </button>
            <button
              onClick={() => setActiveTab("companies")}
              className={`h-16 flex items-center transition-all border-b-2 font-black tracking-wide ${
                activeTab === "companies"
                  ? "text-indigo-700 border-indigo-600 drop-shadow-sm"
                  : "border-transparent hover:text-indigo-600 hover:border-indigo-200"
              }`}
            >
              قاعدة بيانات الشركات
            </button>
            <button
              onClick={() => setActiveTab("directory")}
              className={`h-16 flex items-center transition border-b-2 font-black tracking-wide ${
                activeTab === "directory"
                  ? "text-indigo-700 border-indigo-600 drop-shadow-sm"
                  : "border-transparent hover:text-indigo-600 hover:border-indigo-200"
              }`}
            >
              دليل التمكين والتجاوز
            </button>
          </nav>

          {/* Right profile info & toggle buttons */}
          <div className="flex items-center gap-3">
            <div className="hidden lg:flex items-center gap-3 text-[10px] font-bold px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 shadow-sm">
              <span className="flex items-center gap-1.5 font-extrabold">
                <Shield className="h-4 w-4 text-emerald-600 shrink-0" />
                مبادرة وطنية للتمكين المهني
              </span>
            </div>

            {/* Profile badge style */}
            <div className="flex items-center gap-2">
              <div className="text-left font-sans text-right hidden sm:block leading-tight">
                <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">مرحباً بك،</p>
                <p className="text-xs font-black text-slate-900 mt-0.5">
                  {candidateName ? candidateName : "عضو المنصة"}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700 font-black text-xs shadow-sm">
                YE
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Welcome banner with Indigo theme */}
      <div className="bg-white border-b border-slate-200 py-8 px-4 relative overflow-hidden">
        {/* Background Beams replacing the standard gradient dots */}
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <BackgroundBeams />
        </div>
        
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-2 text-center md:text-right"
          >
            <h1 className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center md:justify-start justify-center gap-2">
              <span>طوّر مسارك المهني بذكاء</span>
              <Sparkles className="text-indigo-600 h-6 w-6 shrink-0 animate-pulse drop-shadow-md" />
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl font-medium leading-relaxed">
              بوابة التمكين المهني والأكاديمي للشباب اليمني. حلّل سيرتك الذاتية فورياً بالذكاء الاصطناعي، وابدأ تفاعلياً اختبارات إثبات الكفاءة بالمواقف لربط جدارتك مباشرة بكبرى الشركات والمؤسسات الوطنية.
            </p>
          </motion.div>

          {/* Tab selector and quick links on mobile */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex gap-2 shrink-0 flex-wrap justify-center relative z-10 md:hidden"
          >
            <button
              onClick={() => setActiveTab("uploader")}
              className={`px-4 py-2.5 rounded-xl text-[11px] font-bold transition-all flex items-center gap-1.5 border active:scale-95 duration-100 ${
                activeTab === "uploader"
                  ? "bg-indigo-600 text-white border-transparent shadow-md"
                  : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-700 hover:bg-indigo-50/50"
              }`}
            >
              📊 لوحة التقييم
            </button>
            <button
              onClick={() => setActiveTab("jobs")}
              className={`px-4 py-2.5 rounded-xl text-[11px] font-bold transition-all flex items-center gap-1.5 border active:scale-95 duration-100 ${
                activeTab === "jobs"
                  ? "bg-indigo-600 text-white border-transparent shadow-md"
                  : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-700 hover:bg-indigo-50/50"
              }`}
            >
              💼 إدارة الفرص
            </button>
            <button
              onClick={() => setActiveTab("employer")}
              className={`px-4 py-2.5 rounded-xl text-[11px] font-bold transition-all flex items-center gap-1.5 border active:scale-95 duration-100 ${
                activeTab === "employer"
                  ? "bg-indigo-600 text-white border-transparent shadow-md"
                  : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-700 hover:bg-indigo-50/50"
              }`}
            >
              🏢 إدارة التوظيف
            </button>
            <button
              onClick={() => setActiveTab("companies")}
              className={`px-4 py-2.5 rounded-xl text-[11px] font-bold transition-all flex items-center gap-1.5 border active:scale-95 duration-100 ${
                activeTab === "companies"
                  ? "bg-indigo-600 text-white border-transparent shadow-md"
                  : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-700 hover:bg-indigo-50/50"
              }`}
            >
              🌟 دليل الشركاء
            </button>
            <button
              onClick={() => setActiveTab("directory")}
              className={`px-3 py-2 rounded-xl text-[11px] font-black transition-all flex items-center gap-1 border active:scale-95 duration-100 ${
                activeTab === "directory"
                  ? "bg-indigo-600 text-white border-transparent shadow-md"
                  : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-700 hover:bg-indigo-50/50"
              }`}
            >
              ℹ نصائح التمكين
            </button>
          </motion.div>
        </div>
      </div>

      {/* Main Workspace Frame */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex-1 space-y-8">
        
        {activeTab === "uploader" && (
          <>
            {/* If there is no active analysis result yet */}
            {!activeAnalysis ? (
              <div className="space-y-8 animate-fade-in">
                
                {/* Audience Separation Block (فصل الجمهور) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                  {/* Job Seeker Card */}
                  <SpotlightCard className="p-0 border-0 group shadow-md shadow-indigo-100/50 hover:shadow-xl hover:shadow-indigo-200 transition-all cursor-pointer rounded-3xl w-full">
                    <div 
                      className="p-6 sm:p-8 h-full flex flex-col justify-between" 
                      onClick={() => {
                        setActiveTab("uploader");
                        setTimeout(() => {
                          const element = document.getElementById("resume-uploader-section");
                          if (element) {
                            element.scrollIntoView({ behavior: "smooth", block: "start" });
                          }
                        }, 80);
                      }}
                    >
                      <div className="relative z-10">
                        <div className="flex items-center gap-4 mb-4">
                          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-indigo-100 to-indigo-50 text-indigo-700 shrink-0 shadow-sm border border-indigo-100">
                            <Briefcase className="h-6 w-6 stroke-[2]" />
                          </div>
                          <div>
                            <h3 className="font-black text-slate-900 text-base sm:text-lg">أنا باحث عن عمل</h3>
                            <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">حلل سيرتك الذاتية المهنية بالتوجيه الذكي، واحصل على خارطتك التعليمية واجتز الاختبارات التطبيقية.</p>
                          </div>
                        </div>
                      </div>
                      <div className="text-xs font-black text-indigo-650 flex items-center gap-1.5 mt-4 relative z-10 group-hover:mr-1 transition-all">
                        <div className="animated-border rounded-lg p-[1px]">
                           <span className="bg-white block rounded-md px-4 py-2 uppercase tracking-wide">ابدأ رحلة التمكين المهني الآن</span>
                        </div>
                        <span className="rtl:-scale-x-100 mt-1">←</span>
                      </div>
                    </div>
                  </SpotlightCard>

                  {/* Employer Card */}
                  <SpotlightCard className="p-0 border border-slate-200 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 hover:border-slate-300 transition-all cursor-pointer group rounded-3xl w-full">
                    <div className="p-6 sm:p-8 h-full flex flex-col justify-between" onClick={() => setActiveTab("employer")}>
                      <div className="relative z-10">
                        <div className="flex items-center gap-4 mb-4">
                          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-50 text-slate-700 shrink-0 shadow-sm border border-slate-200">
                            <Building2 className="h-6 w-6 stroke-[2]" />
                          </div>
                          <div>
                            <h3 className="font-black text-slate-900 text-base sm:text-lg">أنا صاحب شركة / خبير توظيف</h3>
                            <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">أعلن عن الفرص الشاغرة، صمم سيناريوهات تقييم المواقف الميدانية، واطلع على الفرز الذكي للمتقدمين.</p>
                          </div>
                        </div>
                      </div>
                      <div className="text-xs font-black text-slate-600 flex items-center gap-1.5 mt-4 relative z-10 group-hover:text-slate-900 group-hover:mr-1 transition-all">
                        <span className="px-2 py-1">انتقل إلى حلول إدارة التوظيف الرقمي</span>
                        <span className="rtl:-scale-x-100">←</span>
                      </div>
                    </div>
                  </SpotlightCard>
                </div>

                {/* Value Proposition Section (دليل "لماذا نحن؟") with SaaS Dark Luxury Bento Grid */}
                <div className="py-16 mt-8 max-w-7xl mx-auto space-y-12 relative">
                  {/* Perspective Grid Background Effect */}
                  <div className="absolute inset-0 perspective-grid z-0 opacity-100 pointer-events-none transform scale-110"></div>
                  <div className="absolute inset-0 bg-gradient-to-b from-white via-transparent to-white z-0 pointer-events-none"></div>

                  <div className="flex justify-center relative z-10 bg-slate-100 rounded-full px-6 py-2 shadow-sm max-w-fit mx-auto border border-slate-200">
                    <TextReveal text='لماذا "فَطِن" للتوظيف الذكي؟' className="text-sm font-black text-slate-800 tracking-widest uppercase" />
                  </div>
                  
                  <BentoGrid className="mx-auto relative z-10">
                    <BentoGridItem
                      className="md:col-span-2"
                      title="تحليل فوري وذكي بـ AI"
                      description="تُحلل سيرتك الذاتية بشكل ذكي وفوري في ثوان معدودة لاستخراج المهارات الفنية والشخصية باستخدام أحدث نماذج اللغة."
                      icon={
                        <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-2xl border border-indigo-200 shadow-sm">
                          ⚡
                        </div>
                      }
                      header={
                        <div className="flex flex-1 w-full relative min-h-[120px] rounded-2xl overflow-hidden bg-gradient-to-br from-indigo-50 to-white border border-indigo-100 items-center justify-center">
                          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.05)_0,transparent_100%)]"></div>
                          <Cpu className="w-16 h-16 text-indigo-200 absolute right-4 bottom-4" />
                          <div className="w-full px-6 flex flex-col gap-3">
                            <div className="h-3 w-1/2 rounded-full bg-indigo-200 animate-pulse"></div>
                            <div className="h-3 w-3/4 rounded-full bg-slate-200"></div>
                            <div className="h-3 w-1/3 rounded-full bg-slate-200"></div>
                          </div>
                        </div>
                      }
                    />
                    
                    <BentoGridItem
                      className="md:col-span-1"
                      title="مطابقة دقيقة"
                      description="مواءمة ذكية بين مهاراتك الفعلية وتحديات قطاع الأعمال اليمني."
                      icon={
                        <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-2xl border border-emerald-200 shadow-sm">
                          🎯
                        </div>
                      }
                      header={
                        <div className="flex flex-1 w-full relative min-h-[120px] rounded-2xl overflow-hidden bg-gradient-to-br from-emerald-50 to-white border border-emerald-100 items-center justify-center">
                         <div className="w-16 h-16 absolute rounded-full border-2 border-emerald-200 flex items-center justify-center">
                           <div className="w-8 h-8 rounded-full border-2 border-emerald-300 animate-ping"></div>
                         </div>
                        </div>
                      }
                    />
                    
                    <BentoGridItem
                      className="md:col-span-3"
                      title="تطوير وتوجيه مهني عملي"
                      description="لا نمنحك تقييماً نظرياً جافاً فحسب! نزودك بخارطة مهارات وطريق واضحة للتطور وتجاوز الفجوات من خلال دورات وعمل ميداني ومشاريع حية."
                      icon={
                        <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center font-bold text-2xl border border-amber-200 shadow-sm">
                          🗺️
                        </div>
                      }
                      header={
                        <div className="flex flex-1 w-full relative min-h-[120px] rounded-2xl overflow-hidden bg-gradient-to-br from-amber-50 to-white border border-amber-100 items-end px-8 pb-4">
                          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-300 to-transparent"></div>
                          {/* Minimalistic stepped path representing roadmap */}
                          <div className="flex gap-4 items-end h-full w-full opacity-60">
                            {[20, 35, 50, 45, 70, 85, 100].map((h, i) => (
                              <div key={i} className="flex-1 bg-amber-200 rounded-t-lg transition-all duration-500 hover:bg-amber-300" style={{ height: `${h}%` }}></div>
                            ))}
                          </div>
                        </div>
                      }
                    />
                  </BentoGrid>
                </div>

                {/* 1. Resume Uploader Workspace Card */}
                <motion.div 
                   id="resume-uploader-section"
                   initial={{ opacity: 0, y: 20 }}
                   whileInView={{ opacity: 1, y: 0 }}
                   viewport={{ once: true }}
                   className="max-w-4xl mx-auto scroll-mt-24"
                >
                  <ResumeUploader 
                    onAnalysisComplete={handleAnalysisComplete} 
                    isLoading={isLoading} 
                    setIsLoading={setIsLoading} 
                  />
                </motion.div>

                {/* 2. Visual Yemeni Market stats cards showing interesting points */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <SpotlightCard className="bg-white border border-slate-200/90 shadow-sm p-5 rounded-3xl hover:shadow-md transition duration-350" spotlightColor="rgba(245,158,11,0.08)">
                    <div className="flex items-center gap-4">
                      <div className="bg-amber-50 text-amber-600 rounded-xl p-2.5 shrink-0">
                        <Flame className="h-5 w-5 animate-pulse" />
                      </div>
                      <div>
                        <h4 className="font-black text-slate-900 text-xs sm:text-sm">أكثر المهارات طلباً باليمن</h4>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">البايثون، تطوير الويب React/Node، إدارة الموارد (ERP)، الشبكات ميكروتك.</p>
                      </div>
                    </div>
                  </SpotlightCard>

                  <SpotlightCard className="bg-white border border-slate-200/90 shadow-sm p-5 rounded-3xl hover:shadow-md transition duration-350" spotlightColor="rgba(14,165,233,0.08)">
                    <div className="flex items-center gap-4">
                      <div className="bg-sky-50 text-sky-600 rounded-xl p-2.5 shrink-0">
                        <Cpu className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="font-black text-slate-900 text-xs sm:text-sm">البنية التحتية والذكاء الاصطناعي</h4>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">صيغت خارطة طريق التعلم لتكون ملائمة للأجهزة بمصادر مجانية ومفتوحة باليمن.</p>
                      </div>
                    </div>
                  </SpotlightCard>

                  <SpotlightCard className="bg-white border border-slate-200/90 shadow-sm p-5 rounded-3xl hover:shadow-md transition duration-350" spotlightColor="rgba(99,102,241,0.08)">
                    <div className="flex items-center gap-4">
                      <div className="bg-indigo-50 text-indigo-600 rounded-xl p-2.5 shrink-0">
                        <BookMarked className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="font-black text-slate-900 text-xs sm:text-sm">أهمية اختبارات المواقف</h4>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">تعتمد كبرى المؤسسات هنا على فحص خطوات حلّك العملي بدلاً من الحفظ النظري.</p>
                      </div>
                    </div>
                  </SpotlightCard>
                </div>

                {/* 3. Embedded Preview lists of Yemeni corporate targets */}
                <div className="bg-slate-50/70 rounded-3xl border border-slate-200 p-6">
                  <div className="mb-5">
                    <h3 className="text-sm sm:text-base font-black text-slate-850">🏢 دليل الشركات الوطنية النشطة في المنصة:</h3>
                    <p className="text-xs text-slate-500 mt-0.5">يتزامن تقييم سيرة مهاراتك ومواءمتها مع أصحاب العمل الفوريين تلقائياً بعد الفحص.</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {companies.map(comp => (
                      <SpotlightCard key={comp.id} className="bg-white rounded-3xl p-5 border border-slate-200/90 flex flex-col justify-between hover:shadow-md transition duration-350" spotlightColor="rgba(99,102,241,0.08)">
                        <div className="flex flex-col h-full justify-between">
                          <div>
                            <div className="flex items-center gap-2 justify-between">
                              <span className="text-[9px] bg-indigo-50 text-indigo-805 font-bold px-2.5 py-0.5 rounded-md border border-indigo-100/40">{comp.industry}</span>
                              <span className="text-[10px] font-semibold text-slate-500 flex items-center gap-0.5">
                                <MapPin className="h-3 w-3" />
                                {comp.location.split("(")[0].trim()}
                              </span>
                            </div>
                            <h4 className="text-xs sm:text-sm font-black text-slate-850 mt-3">{comp.name}</h4>
                            <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">{comp.description}</p>
                          </div>
                          <div className="mt-4 pt-2.5 border-t border-slate-100 flex flex-wrap gap-1">
                            {comp.required_skills.slice(0, 4).map((sk, idx) => (
                              <span key={idx} className="text-[8px] bg-slate-550/5 border border-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-bold">{sk}</span>
                            ))}
                            {comp.required_skills.length > 4 && <span className="text-[9px] text-slate-600 font-semibold">+{comp.required_skills.length - 4} أخرى</span>}
                          </div>
                        </div>
                      </SpotlightCard>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              // ================= WORKSPACE ACTIVE RESULT PANEL =================
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start animate-fade-in text-slate-800">
                
                {/* 1. SIDE ANALYTICAL SUMMARY PANEL */}
                <aside className="lg:col-span-1 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col gap-5 shadow-xs sticky top-20">
                  
                  {/* Status Indicator badge */}
                  <div>
                    <h3 className="text-[10px] font-extrabold text-slate-600 uppercase tracking-widest mb-2">حالة ملف التقييم</h3>
                    <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 flex items-center gap-2.5">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></div>
                      <span className="text-xs text-emerald-700 font-black">مكتمل بالذكاء الاصطناعي</span>
                    </div>
                  </div>

                  {/* Matching score radial gauge */}
                  <div className="border-t border-slate-100 pt-4 text-center">
                    <h3 className="text-[10px] font-extrabold text-slate-600 uppercase tracking-widest mb-3">جاهزية ملاءمة العمل</h3>
                    <div className="relative flex items-center justify-center mx-auto w-24 h-24">
                      {/* Circle representation */}
                      <svg className="w-24 h-24 transform -rotate-90">
                        <circle className="text-slate-100" strokeWidth="6" stroke="currentColor" fill="transparent" r="38" cx="48" cy="48"/>
                        <circle className="text-indigo-600" strokeWidth="6" strokeDasharray="240" strokeDashoffset={240 - (240 * activeAnalysis.ai_matching_score) / 100} strokeLinecap="round" stroke="currentColor" fill="transparent" r="38" cx="48" cy="48"/>
                      </svg>
                      <div className="absolute text-center">
                        <span className="text-2xl font-black text-slate-900 leading-none">{activeAnalysis.ai_matching_score}%</span>
                        <p className="text-[9px] text-slate-450 font-bold mt-0.5">درجة المواءمة</p>
                      </div>
                    </div>
                    <p className="text-[10px] text-slate-600 mt-3 leading-relaxed">
                      نسبة جاهزية المهارات الحالية وسنوات الخبرة مع الوظيفة والمجال المستهدف في سوق العمل.
                    </p>
                  </div>

                  {/* Fact sheet details */}
                  <div className="border-t border-slate-100 pt-4 space-y-3">
                    <h3 className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">مستند البيانات المستخرج</h3>
                    
                    <div className="p-3 bg-slate-50 border border-slate-150 rounded-xl space-y-1">
                      <p className="text-[9px] text-slate-600 font-bold leading-none">مستوى الخبرة الكلية</p>
                      <p className="text-xs font-black text-slate-850 flex items-center gap-1.5">
                        <span className="text-indigo-600 text-lg">{activeAnalysis.years_of_experience}</span>
                        <span className="text-[10px] text-slate-500 font-bold">سنة/سنوات من الأقسام</span>
                      </p>
                    </div>

                    <div className="p-3 bg-slate-50 border border-slate-150 rounded-xl space-y-1.5">
                      <p className="text-[9px] text-slate-600 font-bold leading-none">اللغات المرصودة</p>
                      <div className="flex flex-wrap gap-1">
                        {activeAnalysis.languages.map((lang: string, idx: number) => (
                          <span key={idx} className="bg-emerald-50 text-emerald-800 border border-emerald-100 font-bold text-[9px] px-2 py-0.5 rounded">
                            {lang}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Reset analysis button */}
                  <div className="border-t border-slate-100 pt-4 mt-1">
                    <button
                      onClick={resetAnalysis}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-3 rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-md shadow-indigo-100"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>تحليل سيرة مهنية أخرى</span>
                    </button>
                  </div>
                </aside>

                {/* 2. MAIN RESULTS WORKSPACE (3 Columns wide) */}
                <div className="lg:col-span-3 space-y-6">
                  
                  {/* Results primary banner */}
                  <div className="bg-linear-to-r from-indigo-50 via-white to-indigo-50 text-slate-900 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="bg-indigo-500/20 text-indigo-600 text-[10px] font-bold px-2 py-0.5 rounded-md border border-indigo-500/30">المستشار المهني والتعليمي</span>
                        <span className="text-xs text-slate-600 font-mono">CODE: {activeAnalysis.years_of_experience}-{(activeAnalysis.ai_matching_score)}</span>
                      </div>
                      <h2 className="text-md sm:text-lg font-black flex items-center gap-2 mt-1">
                        <BadgeCheck className="text-indigo-600 h-6 w-6 shrink-0" />
                        المهنة المستهدفة المقدرة: {activeAnalysis.profile_title}
                      </h2>
                    </div>

                    <div className="text-left font-mono text-[11px] text-slate-600 hidden sm:block">
                      <span>{new Date().toLocaleDateString("ar-YE")}</span>
                    </div>
                  </div>

                  {/* High Quality Call to Action to Apply for Jobs directly! */}
                  <div className="bg-linear-to-r from-amber-50 to-amber-100/50 border border-amber-250 p-5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div>
                      <h4 className="text-xs sm:text-sm font-black text-amber-950 flex items-center gap-1">
                        <Sparkles className="h-4 w-4 text-amber-600 shrink-0" />
                        <span>تقييم مهاراتك الميدانية في شركات اليمن جاهز الآن!</span>
                      </h4>
                      <p className="text-[11px] text-slate-650 mt-1">
                        لقد أكملت تحليل سيرتك المهنية، يمكنك الآن التقديم المباشر على الشواغر النشطة والرد على سيناريوهات التوظيف العملية، لترتيب جدارتك تلقائياً في صفوف المتصدرين.
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab("jobs")}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-xl shrink-0 transition shadow-xs"
                    >
                      تصفح الشواغر والمواقف وتعديل الحلول 🚀
                    </button>
                  </div>

                  {/* Extracted Skills Block */}
                  <div className="bg-white border border-slate-205 rounded-2xl p-6 shadow-xs space-y-4">
                    <h3 className="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-2 pb-1.5 border-b border-slate-100">
                      <Sparkles className="h-4.5 w-4.5 text-indigo-650" />
                      <span>قوائم المهارات والقدرات المكتشفة بالسيرة</span>
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Tech skills */}
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-150">
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 border-r-3 border-indigo-600 pr-2">المهارات التقنية والبرمجية (Technical)</h4>
                        <div className="flex flex-wrap gap-1">
                          {activeAnalysis.technical_skills.map((skill: string, idx: number) => (
                            <span key={idx} className="bg-white text-slate-800 border border-slate-200 text-[10px] font-black px-2 py-0.5 rounded-md shadow-2xs">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Soft skills */}
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-150">
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 border-r-3 border-emerald-500 pr-2">القدرات والمهارات الناعمة والقيادية (Soft)</h4>
                        <div className="flex flex-wrap gap-1">
                          {activeAnalysis.soft_skills.map((skill: string, idx: number) => (
                            <span key={idx} className="bg-white text-slate-800 border border-slate-200 text-[10px] font-black px-2 py-0.5 rounded-md shadow-2xs">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Strengths and Gaps Layout block */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Strengths */}
                    <div className="space-y-3">
                      <h4 className="text-xs sm:text-sm font-black text-emerald-950 flex items-center gap-1.5 p-2 bg-emerald-50 rounded-xl border border-emerald-100">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        <span>نقاط القوة والمزايا التنافسية بسيرتك:</span>
                      </h4>
                      <ul className="space-y-2 pr-1">
                        {activeAnalysis.strengths.map((str: string, idx: number) => (
                          <li key={idx} className="text-xs text-slate-650 leading-relaxed flex items-start gap-1.5">
                            <span className="text-emerald-600 font-extrabold shrink-0">✔</span>
                            <span>{str}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Gaps */}
                    <div className="space-y-3">
                      <h4 className="text-xs sm:text-sm font-black text-amber-950 flex items-center gap-1.5 p-2 bg-amber-50 rounded-xl border border-amber-100">
                        <ShieldAlert className="h-4 w-4 text-amber-600" />
                        <span>الفجوات الفنية ومواطن الضعف المهنية:</span>
                      </h4>
                      <ul className="space-y-2 pr-1">
                        {activeAnalysis.weaknesses_or_gaps.map((gap: string, idx: number) => (
                          <li key={idx} className="text-xs text-slate-650 leading-relaxed flex items-start gap-1.5">
                            <span className="text-amber-600 font-black shrink-0">⚠</span>
                            <span>{gap}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* AI Learning Roadmap steps component */}
                  <RoadmapTracker 
                    steps={activeAnalysis.roadmap_steps} 
                    targetCareer={activeAnalysis.profile_title} 
                  />

                  {/* Matchmaking widget against Yemeni Employers */}
                  <CompanyMatchmaker 
                    userSkills={activeAnalysis.technical_skills.concat(activeAnalysis.soft_skills)} 
                    companies={companies}
                    onAddNewCompany={handleAddNewCompany}
                  />

                  {/* Resource directory for coping with local constraints in Yemen */}
                  <CareerDirectory />

                </div>
              </div>
            )}
          </>
        )}

        {activeTab === "jobs" && (
          <motion.div 
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             className="animate-fade-in"
          >
            <JobBoard 
              currentResumeText={currentResumeText} 
              candidateName={candidateName}
            />
          </motion.div>
        )}

        {activeTab === "employer" && (
          <motion.div 
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             className="animate-fade-in"
          >
            <EmployerDashboard 
              companies={companies} 
              isSaaSMode={isSaaSMode}
              tenantCompany={tenantCompany}
              onEnableSaaS={(comp) => {
                setIsSaaSMode(true);
                setTenantCompany(comp);
                handleAddNewCompany(comp);
              }}
            />
          </motion.div>
        )}

        {activeTab === "companies" && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4 animate-fade-in"
          >
            {isSaaSMode && tenantCompany ? (
              <div className="bg-white border text-center border-slate-200 rounded-2xl p-8">
                 <h2 className="text-lg font-black text-slate-800">قاعدة بيانات الشركات المعطلة</h2>
                 <p className="text-sm mt-2 text-slate-500">هذه المنصة مخصصة حالياً لشركة ({tenantCompany.name}) كلوحة توظيف خاصة مغلقة.</p>
              </div>
            ) : (
              <CompanyMatchmaker 
                userSkills={activeAnalysis ? activeAnalysis.technical_skills.concat(activeAnalysis.soft_skills) : []} 
                companies={companies}
                onAddNewCompany={handleAddNewCompany}
              />
            )}
          </motion.div>
        )}

        {activeTab === "directory" && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4 animate-fade-in"
          >
            <CareerDirectory />
          </motion.div>
        )}

      </main>

      {/* Footer copyright */}
      <footer className="bg-white text-slate-600 border-t border-slate-200 py-8 mt-12 shrink-0">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-2 text-xs">
           <p className="font-bold text-slate-700">
            {isSaaSMode && tenantCompany ? (
              `نظام إدارة التوظيف الذكي لشركة ${tenantCompany.name} © ${new Date().getFullYear()}`
            ) : (
               `فَطِن لذكـاء التـوظيف - المنصة الوطنية للتمكين المهني © ${new Date().getFullYear()}`
            )}
          </p>
          <p className="text-[11px] text-slate-600 max-w-lg mx-auto leading-relaxed">
            فَطِن
          </p>
        </div>
      </footer>
    </div>
  );
}
