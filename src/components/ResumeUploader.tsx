import React, { useState, useRef } from "react";
import { Upload, FileText, ArrowRight, Loader2, Sparkles, AlertCircle, Cpu } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { SpotlightCard } from "./ui/spotlight-card";

interface ResumeUploaderProps {
  onAnalysisComplete: (data: any) => void;
  isLoading: boolean;
  setIsLoading: (val: boolean) => void;
}

// ... keeping SAMPLE_RESUMES as is ...
const SAMPLE_RESUMES = [

  {
    name: "أحمد الحاشدي - مبرمج واجهات أمامية (خرّيج جديد - صنعاء)",
    title: "مطور واجهات أمامية (Front-End Developer)",
    target: "مبرمج ويب متكامل (Full-Stack Developer)",
    text: `أحمد عبدالرحمن الحاشدي
صنعاء، اليمن | +967 770000000 | ahmed.hashidi@example.com

الملخص المهني:
خريج تقنية معلومات طموح وشغوف بتطوير الويب وتصميم تجارب مستخدم تفاعلية. قمت ببناء العديد من المشاريع الشخصية باستخدام React وTailwind CSS. أسعى لتعلم تطوير الباكيند لأصبح مطور ويب متكامل قادر على تصميم وتنفيذ حلول ويب متكاملة ومحسّنة تناسب سرعات الإنترنت المحلية في اليمن.

التعليم:
- بكالوريوس تقنية معلومات - جامعة صنعاء (2024) | تقدير ممتاز مع مرتبة الشرف

المهارات الأساسية:
- لغات البرمجة والويب: HTML5, CSS3, JavaScript (ES6+), TypeScript (مبتدئ)
- إطارات العمل والمكتبات: React.js, Tailwind CSS, Bootstrap
- أدوات التطوير: Git, GitHub, VS Code
- المهارات الناعمة: العمل الجماعي، حل المشكلات الذاتي، التحصيل العلمي السريع، مرونة التكيف مع انقطاع التيار الكهربائي واستغلال الأوقات بشكل ممتاز.

المشاريع البرمجية المنجزة:
1. منصة "سوق اليمن": موقع تجارة إلكترونية تجريبي لعرض الحرف اليدوية اليمنية، تم تصميمه باستخدام React وتخزين البيانات محلياً في لوكال ستورج لتفادي بطء الاستجابة لضعف الشبكة.
2. لوحة تحكم طبية مصغرة: واجهة برمجية متكاملة لعيادة أسنان محلية في صنعاء لتنظيم المواعيد، مبنية بـ React وشاد سين المعدل.`
  },
  {
    name: "أميرة العبسي - مسؤولة معلومات وإكسل (تعز)",
    title: "مساعد بيانات ومسؤول تقارير (Data Assistant)",
    target: "محلل بيانات ومسؤول نظم معلومات (Data Analyst / MIS)",
    text: `أميرة عبدالله العبسي
تعز، اليمن | +967 730000000 | amira.absi@example.com

الملخص المهني:
أعمل كمسؤولة إدخال بيانات وإعداد تقارير مع منظمات محلية ودولية في تعز منذ عامين. لدي معرفة عميقة بإدارة الجداول الإحصائية الكبيرة باستخدام Microsoft Excel وكتابة التقارير الإنمائية باللغتين العربية والإنجليزية. أهدف لتطوير مهاراتي البرمجية في لغة بايثون واستخدام أدوات مثل Power BI و SQL لمطابقة متطلبات المنظمات الكبرى والجهات التنموية النشطة في اليمن.

الخبرات المهنية:
- مسؤولة تقارير معلوماتية - مؤسسة بناء للتنمية تعز (2023 - الحالي)
  * جمع البيانات الميدانية من فرق الإغاثة وإدخالها وتنسيقها.
  * تصميم جداول تتبع المساعدات الشهرية ومستويات الإنجاز باستخدام صيغ خلايا متقدمة.
  * إعداد تقارير ملخصة للإدارة والجهات المانحة الخارجية باللغة الإنجليزية.

المؤهلات الدراسية:
- دبلوم عالي علوم حاسوب - معهد اليمن التقني بتعز (2021)

المهارات المميزة:
- البرامج والأدوات: MS Excel (VBA, Pivot Tables, Advanced formulas), PowerPoint, KoBo Toolbox, Microsoft Access
- التحليل: تحليل الأداء والمؤشرات العامة، تنظيم البيانات الكبيرة والتنظيف الإحصائي.
- اللغات: اللغة العربية (الأم)، اللغة الإنجليزية (ممتاز جداً - كتابة ومحادثة)`
  },
  {
    name: "بلال الحضرمي - مهندس شبكات ودعم فني (المكلا)",
    title: "مساعد دعم فني للشبكات (Network Support)",
    target: "مهندس شبكات وأمن معلومات (Network & Security Engineer)",
    text: `بلال سعيد الحضرمي
المكلا، حضرموت | +967 710000000 | bilal.hadhrami@example.com

الملخص المهني:
مهندس شبكات ودعم فني يتمتع بخبرة تزيد عن 3 سنوات في صيانة وإعداد الشبكات المحلية، وحل مشكلات الخوادم وأنظمة الاتصالات في حضرموت. حاصل على شهادة CCNA ولديه مهارات قوية في صيانة أجهزة ميكروتك (MikroTik) التي تعتبر العصب الأساسي للشبكات اللاسلكية المجتمعية والمقاهي في المحافظات اليمنية. أطمح لدخول عالم أمن المعلومات والخدمات السحابية المتقدمة لتمكين قطاعات الأعمال المحلية من التشفير والحماية.

الخبرات المهنية:
- مهندس صيانة ودعم شبكات - شبكة حضرموت الرقمية (2022 - 2024)
  * تهيئة وإدارة أجهزة توزيع البث ميكروتك وسيسكو لشبكات الحارات السكنية المجتمعية.
  * معالجة مشكلات انقطاع التغطية وتوجيه الهوائيات وضبط خوادم اليوزر مانجر (User Manager).
  * تقديم الدعم الفني المباشر والهاتفي لعملاء المحطة والمؤسسات التجارية المشتركة.

الشهادات والتعليم:
- بكالوريوس هندسة اتصالات حاسوب - جامعة حضرموت (2021)
- شهادة Cisco Certified Network Associate (CCNA) - معهد مكلا للتدريب الشبكي

المهارات والتراخيص:
- أنظمة تشغيل وأجهزة: Windows Server, Linux (Ubuntu), Cisco IOS, MikroTik RouterOS
- بروتوكولات وتأمين: TCP/IP, VLAN, Routing (OSPF, RIP), DHCP, Firewall, Wi-Fi security`
  }
];

export default function ResumeUploader({ onAnalysisComplete, isLoading, setIsLoading }: ResumeUploaderProps) {
  const [useTextMode, setUseTextMode] = useState<boolean>(false);
  const [pastedText, setPastedText] = useState<string>("");
  const [targetRole, setTargetRole] = useState<string>("مبرمج ويب متكامل (Full-Stack Developer)");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedFileText, setSelectedFileText] = useState<string>("");
  const [uploadProgress, setUploadProgress] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const processSelectedFile = (file: File) => {
    setErrorMessage("");
    setSelectedFile(file);
    setSelectedFileText("");

    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    const isTxt = file.type === "text/plain" || file.name.toLowerCase().endsWith(".txt") || file.name.toLowerCase().endsWith(".md");

    if (isPdf) {
      // PDF file to be processed by backend upload-resume API
      return;
    } else if (isTxt) {
      // Plain text file: read locally
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (text && text.trim().length >= 20) {
          setSelectedFileText(text.trim());
        } else {
          setErrorMessage("الملف النصي المرفوع فارغ أو قصير جداً.");
        }
      };
      reader.onerror = () => {
        setErrorMessage("فشل قراءة الملف النصي المحلي.");
      };
      reader.readAsText(file);
    } else {
      // Fallback: try reading as text as well, but check if we should show a warning
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        // Check if it's text-like (no weird terminal chars)
        const isBinary = /[\x00-\x08\x0E-\x1F]/.test(text.slice(0, 1000));
        if (!isBinary && text.trim().length >= 20) {
          setSelectedFileText(text.trim());
        } else {
          setErrorMessage("نوع ملف غير مدعوم. يرجى رفع ملف PDF أو ملف نصي (TXT) أو كتابة النص يدوياً.");
          setSelectedFile(null);
        }
      };
      reader.onerror = () => {
        setErrorMessage("نوع ملف غير مدعوم. يرجى رفع ملف PDF أو ملف نصي (TXT) أو كتابة النص يدوياً.");
        setSelectedFile(null);
      };
      reader.readAsText(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (isLoading) return;
    const file = e.dataTransfer.files[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const handleSelectSample = (sample: typeof SAMPLE_RESUMES[0]) => {
    setUseTextMode(true);
    setPastedText(sample.text);
    setTargetRole(sample.target);
    setSelectedFile(null);
    setSelectedFileText("");
    setErrorMessage("");
  };

  const triggerAnalyze = async (textToAnalyze: string) => {
    setIsLoading(true);
    setErrorMessage("");
    setUploadProgress("جاري تحليل الكلمات وربطها بالذكاء الاصطناعي...");

    try {
      const response = await fetch("/api/analyze-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawText: textToAnalyze,
          targetRole: targetRole
        })
      });

      if (!response.ok) {
        let errorMsg = `مشكلة في الاتصال بخادم الذكاء الاصطناعي: كود الحالة ${response.status}`;
        try {
          const errText = await response.text();
          if (errText && errText.trim()) {
            errorMsg += ` - التفاصيل: ${errText.slice(0, 200)}`;
          }
        } catch (_) {}
        throw new Error(errorMsg);
      }
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        let rawResponseText = "";
        try {
          rawResponseText = await response.text();
        } catch (_) {}
        throw new Error(`البيانات المستلمة من الذكاء الاصطناعي ليست بصيغة JSON صالحة. الحالة: ${response.status}. الرد: ${rawResponseText.slice(0, 150)}`);
      }

      const resData = await response.json();
      if (resData.success) {
        onAnalysisComplete({ ...resData.data, rawText: textToAnalyze });
      } else {
        setErrorMessage(resData.message || "حدث خطأ غير متوقع أثناء المعالجة بالذكاء الاصطناعي.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "تعذر الاتصال بالخادم. يرجى مراجعة لوحة التشغيل والتأكد من تفعيل السيرفر الذكي.");
    } finally {
      setIsLoading(false);
      setUploadProgress("");
    }
  };

  const handleUploadAndAnalyze = async () => {
    if (useTextMode) {
      if (!pastedText.trim() || pastedText.trim().length < 50) {
        setErrorMessage("الرجاء كتابة أو لصق نص كافٍ للسيرة الذاتية (أكثر من 50 حرفاً).");
        return;
      }
      triggerAnalyze(pastedText);
    } else {
      if (!selectedFile) {
        setErrorMessage("الرجاء اختيار ملف PDF أو ملف نصي (TXT) أولاً، أو التبديل لوضع اللصق السريع.");
        return;
      }

      // If text extracted/loaded locally (for TXT files)
      if (selectedFileText) {
        triggerAnalyze(selectedFileText);
        return;
      }

      setIsLoading(true);
      setErrorMessage("");
      setUploadProgress("جاري قراءة واستخراج النصوص من ملف السيرة الذاتية عبر الخادم المحلي...");

      try {
        const formData = new FormData();
        formData.append("resume", selectedFile);

        // Upload and parse text
        const uploadRes = await fetch("/api/upload-resume", {
          method: "POST",
          body: formData
        });

        if (!uploadRes.ok) {
          let errorMsg = `فشل رفع السيرة الذاتية: كود الحالة ${uploadRes.status}`;
          try {
            const errText = await uploadRes.text();
            if (errText && errText.trim()) {
              errorMsg += ` - التفاصيل: ${errText.slice(0, 200)}`;
            }
          } catch (_) {}
          throw new Error(errorMsg);
        }
        const contentTp = uploadRes.headers.get("content-type");
        if (!contentTp || !contentTp.includes("application/json")) {
          let rawResponseText = "";
          try {
            rawResponseText = await uploadRes.text();
          } catch (_) {}
          throw new Error(`الرد من خادم الرفع ليس بصيغة JSON صالحة. الحالة: ${uploadRes.status}. التفاصيل: ${rawResponseText.slice(0, 150)}`);
        }

        const uploadData = await uploadRes.json();
        if (!uploadData.success) {
          throw new Error(uploadData.message || "فشلت عملية استخراج النصوص.");
        }

        setUploadProgress("تم قراءة الملف بنجاح! جاري إرسال النص للذكاء الاصطناعي لإجراء التقييم التفاعلي...");
        triggerAnalyze(uploadData.rawText);

      } catch (err: any) {
        console.error(err);
        setErrorMessage(err.message || "فشل معالجة السيرة الذاتية. تأكد أنه ملف PDF صالح.");
        setIsLoading(false);
        setUploadProgress("");
      }
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-3xl border border-slate-200 shadow-[0_0_40px_rgba(99,102,241,0.05)] overflow-hidden"
    >
      <div className="bg-gradient-to-r from-white via-indigo-50 to-white px-6 sm:px-8 py-8 text-slate-900 flex justify-between items-center flex-wrap gap-4 relative overflow-hidden border-b border-slate-200">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-white to-transparent"></div>
        <motion.div 
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="relative z-10"
        >
          <h2 className="text-xl sm:text-2xl font-black flex items-center gap-2.5 tracking-tight drop-shadow-sm text-slate-900">
            <Sparkles className="text-indigo-600 h-6 w-6 animate-pulse" />
            تحليل السيرة الذاتية ورسم المستقبل المهني
          </h2>
          <p className="text-indigo-600/80 text-[11px] sm:text-xs mt-2 font-medium tracking-wide">
            قيّم نقاط قوتك بالذكاء الاصطناعي طبقا لاحتياجات السوق اليمني
          </p>
        </motion.div>
        
        <div className="flex gap-2 relative z-10 p-1.5 bg-white rounded-xl border border-slate-200 shadow-sm">
          <button
            onClick={() => setUseTextMode(false)}
            className={`px-5 py-2.5 rounded-lg text-xs font-bold transition-all relative ${
              !useTextMode ? "text-white shadow-md" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {!useTextMode && (
               <motion.div layoutId="activeTabMode" className="absolute inset-0 bg-indigo-600 rounded-lg z-0" />
            )}
            <span className="relative z-10">ملف سيرة ذاتية (PDF / TXT)</span>
          </button>
          <button
            onClick={() => setUseTextMode(true)}
            className={`px-5 py-2.5 rounded-lg text-xs font-bold transition-all relative ${
              useTextMode ? "text-white shadow-md" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {useTextMode && (
               <motion.div layoutId="activeTabMode" className="absolute inset-0 bg-indigo-600 rounded-lg shadow-[0_0_15px_rgba(79,70,229,0.4)] z-0" />
            )}
            <span className="relative z-10">لصق أو كتابة نص</span>
          </button>
        </div>
      </div>

      <div className="p-6 sm:p-8 space-y-8 relative">
        
        <AnimatePresence>
          {errorMessage && (
            <motion.div 
               initial={{ opacity: 0, height: 0 }}
               animate={{ opacity: 1, height: 'auto' }}
               exit={{ opacity: 0, height: 0 }}
               className="bg-red-500/10 border-r-4 border-red-500 p-4 rounded-xl flex gap-3 text-red-200 text-sm overflow-hidden"
            >
              <AlertCircle className="text-red-500 h-5 w-5 shrink-0" />
              <div>
                <p className="font-bold text-red-400">تنبيه فني</p>
                <p className="mt-0.5 text-xs text-red-300">{errorMessage}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Target role and guidance options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
          <SpotlightCard className="p-5 bg-slate-100 border-slate-200" spotlightColor="rgba(99,102,241,0.1)">
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              🚀 حدد المجال أو الوظيفة المستهدفة:
            </label>
            <div className="relative">
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full bg-white/80 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all appearance-none"
              >
                <option value="مبرمج ويب متكامل (Full-Stack Developer)">مبرمج ويب متكامل (Full-Stack Developer)</option>
                <option value="مهندس شبكات وأمن معلومات (Network & Security Engineer)">مهندس شبكات وأمن معلومات (Network & Security Engineer)</option>
                <option value="محلل بيانات ومسؤول نظم معلومات (Data Analyst / MIS)">محلل بيانات ومسؤول نظم معلومات (Data Analyst / MIS)</option>
                <option value="مطور تطبيقات موبايل (Mobile App Developer)">مطور تطبيقات موبايل (Mobile App Developer)</option>
                <option value="إداري ومساعد تقني ونظم معلومات (IT Support / Management)">إداري ومساعد تقني ونظم معلومات (IT Support / Admin)</option>
              </select>
              <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-900/50">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
              </div>
            </div>
          </SpotlightCard>

          <SpotlightCard className="p-5 bg-slate-100 border-slate-200" spotlightColor="rgba(16,185,129,0.1)">
            <label className="block text-sm font-semibold text-slate-700 mb-2 mt-[2px]">
              💡 نماذج سير ذاتية جاهزة (تجارب حية للتعلم):
            </label>
            <div className="flex flex-col gap-2">
              {SAMPLE_RESUMES.map((sample, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectSample(sample)}
                  type="button"
                  className="w-full text-right bg-slate-100 hover:bg-slate-100 border border-slate-200 rounded-lg py-2 px-3 text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center justify-between transition group"
                >
                  <span className="truncate">{sample.name}</span>
                  <ArrowRight className="h-3 w-3 text-slate-500 font-bold shrink-0 group-hover:-translate-x-1 transition-transform" />
                </button>
              ))}
            </div>
          </SpotlightCard>
        </div>

        {/* Dynamic Zone: PDF Upload or Text Pasting */}
        <AnimatePresence mode="wait">
          {!useTextMode ? (
            <motion.div
              key="pdf-upload"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.3 }}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="border border-dashed border-indigo-500/30 hover:border-indigo-400 rounded-3xl p-8 text-center cursor-pointer transition-all bg-slate-50 flex flex-col items-center justify-center min-h-[240px] relative overflow-hidden group hover:shadow-[0_0_30px_rgba(99,102,241,0.1)]"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-indigo-900/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".pdf,.txt,.md,.png,.jpg,.jpeg,.webp"
                className="hidden"
              />
              {selectedFile ? (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4 relative z-10 flex flex-col items-center"
                >
                  <div className="w-16 h-16 bg-gradient-to-br from-indigo-500/20 to-indigo-600/20 shadow-md border border-indigo-500/30 text-indigo-600 rounded-2xl p-4 inline-flex items-center justify-center mb-1 transform group-hover:scale-105 transition-transform relative">
                    <div className="absolute inset-0 rounded-2xl border border-indigo-400/50 animate-ping opacity-20"></div>
                    <FileText className="h-8 w-8 stroke-[1.5]" />
                  </div>
                  <p className="text-sm font-black text-slate-900 truncate max-w-sm tracking-tight text-center">
                    {selectedFile.name}
                  </p>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#10b981] bg-[#10b981]/10 px-3 py-1.5 rounded-md border border-[#10b981]/20">
                    تم الرفع بانتظار التحليل
                  </span>
                  <p className="text-[11px] text-slate-500 mt-2 font-medium">
                    الحجم: {selectedFile.size > 1024 * 1024 ? `${(selectedFile.size / (1024 * 1024)).toFixed(1)} ميجابايت` : `${(selectedFile.size / 1024).toFixed(1)} كيلوبايت`} - انقر أو اسحب مجدداً للتعديل
                  </p>
                </motion.div>
              ) : (
                <div className="space-y-4 relative z-10 flex flex-col items-center">
                  <div className="w-16 h-16 bg-slate-100 border border-slate-200 text-slate-600 rounded-2xl flex items-center justify-center mb-1 group-hover:bg-indigo-500/10 group-hover:text-indigo-600 group-hover:border-indigo-500/30 transition-colors">
                    <Upload className="h-8 w-8 stroke-[1.5]" />
                  </div>
                  <p className="text-sm font-black text-slate-900 tracking-tight">
                    اسحب وأسقط ملف السيرة الذاتية (PDF, TXT, PNG, JPG, WEBP) هنا، أو انقر للتصفح المحلي
                  </p>
                  <p className="text-[11px] text-slate-500 font-medium max-w-sm mx-auto">
                    يدعم الاستخراج والتعرف الضوئي التلقائي (OCR) للسير الذاتية والمستندات الممسوحة ضوئياً الكبرى بفضل الذكاء الاصطناعي بدقة تامة.
                  </p>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="text-paste"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.3 }}
              className="space-y-2 relative"
            >
              <label className="block text-sm font-semibold text-slate-700">
                ✍️ الصق أو اكتب تفاصيل سيرتك الذاتية (خبراتك، مؤهلاتك، ومهاراتك):
              </label>
              <div className="relative">
                <textarea
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder="اكتب هنا، مثلاً:
  - الاسم والموقع
  - الملخص المهني أو الأكاديمي
  - الخبرة العملية أو التدريب
  - المهارات التقنية ميكروتك، سيسكو، تطوير ويب..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-3xl p-6 text-sm text-slate-700 min-h-[240px] h-[280px] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 font-sans leading-relaxed transition-all resize-y shadow-inner"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Submit & Progress Control */}
        <div className="pt-6 flex flex-col items-center max-w-md mx-auto relative z-10">
          <motion.button
            whileHover={!isLoading ? { scale: 1.02 } : {}}
            whileTap={!isLoading ? { scale: 0.98 } : {}}
            onClick={handleUploadAndAnalyze}
            disabled={isLoading}
            className="w-full relative group"
          >
            <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-xl blur opacity-30 group-hover:opacity-60 transition duration-500"></div>
            <div className="relative w-full bg-slate-50 border border-slate-200 hover:bg-[#121212] text-slate-900 font-bold py-4 px-8 rounded-xl transition-all flex items-center justify-center gap-3 overflow-hidden">
              {isLoading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
                  <span className="tracking-wide text-slate-200">جاري معالجة البيانات بواسطة AI...</span>
                </>
              ) : (
                <>
                  <Cpu className="h-5 w-5 text-indigo-600 group-hover:rotate-12 transition-transform" />
                  <span className="tracking-wide uppercase">تحليل السيرة الذاتية الآن ✨</span>
                </>
              )}
            </div>
          </motion.button>
          
          <AnimatePresence>
            {isLoading && uploadProgress && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-4 text-center bg-indigo-500/10 py-2 px-4 rounded-full border border-indigo-500/20 w-fit"
              >
                <p className="text-xs font-semibold text-indigo-700 animate-pulse">
                  {uploadProgress}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
