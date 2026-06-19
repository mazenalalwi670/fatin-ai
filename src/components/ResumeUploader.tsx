import React, { useState, useRef } from "react";
import { Upload, FileText, ArrowRight, Loader2, Sparkles, Check, AlertCircle } from "lucide-react";

interface ResumeUploaderProps {
  onAnalysisComplete: (data: any) => void;
  isLoading: boolean;
  setIsLoading: (val: boolean) => void;
}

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
  const [uploadProgress, setUploadProgress] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (isLoading) return;
    const file = e.dataTransfer.files[0];
    if (file && file.type === "application/pdf") {
      setSelectedFile(file);
      setErrorMessage("");
    } else {
      setErrorMessage("تنبيه: نعتذر، يجب رفع ملف سيرة ذاتية بصيغة PDF فقط.");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type === "application/pdf") {
        setSelectedFile(file);
        setErrorMessage("");
      } else {
        setErrorMessage("تنبيه: نعتذر، يجب رفع ملف سيرة ذاتية بصيغة PDF فقط.");
      }
    }
  };

  const handleSelectSample = (sample: typeof SAMPLE_RESUMES[0]) => {
    setUseTextMode(true);
    setPastedText(sample.text);
    setTargetRole(sample.target);
    setSelectedFile(null);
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

      const resData = await response.json();
      if (resData.success) {
        onAnalysisComplete({ ...resData.data, rawText: textToAnalyze });
      } else {
        setErrorMessage(resData.message || "حدث خطأ غير متوقع أثناء المعالجة بالذكاء الاصطناعي.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage("تعذر الاتصال بالخادم. يرجى مراجعة لوحة التشغيل والتأكد من تفعيل السيرفر الذكي.");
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
        setErrorMessage("الرجاء اختيار ملف PDF أولاً، أو التبديل لوضع اللصق السريع.");
        return;
      }

      setIsLoading(true);
      setErrorMessage("");
      setUploadProgress("جاري قراءة واستخراج النصوص من ملف الـ PDF عبر الخادم المحلي...");

      try {
        const formData = new FormData();
        formData.append("resume", selectedFile);

        // Upload and parse text
        const uploadRes = await fetch("/api/upload-resume", {
          method: "POST",
          body: formData
        });

        const uploadData = await uploadRes.json();
        if (!uploadData.success) {
          throw new Error(uploadData.message || "فشلت عملية استخراج النصوص.");
        }

        setUploadProgress("تم قراءة الـ PDF بنجاح! جاري إرسال النص للذكاء الاصطناعي لإجراء التقييم التفاعلي...");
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
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden glow-card">
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-6 sm:px-8 py-6 text-white flex justify-between items-center flex-wrap gap-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
        <div className="relative z-10">
          <h2 className="text-xl sm:text-2xl font-black flex items-center gap-2.5 tracking-tight drop-shadow-md">
            <Sparkles className="text-indigo-400 h-6 w-6 animate-pulse" />
            تحليل السيرة الذاتية ورسم المستقبل المهني
          </h2>
          <p className="text-indigo-200/80 text-[11px] sm:text-xs mt-1.5 font-medium tracking-wide">
            حلّل نقاط قوتك طِبقاً لمتطلبات قطاع التقنية والأعمال في الجمهورية اليمنية
          </p>
        </div>
        <div className="flex gap-2 relative z-10 p-1 bg-slate-800/50 rounded-xl backdrop-blur-sm border border-slate-700/50">
          <button
            onClick={() => setUseTextMode(false)}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              !useTextMode ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20" : "text-slate-400 hover:text-white hover:bg-slate-700/50"
            }`}
          >
            ملف PDF
          </button>
          <button
            onClick={() => setUseTextMode(true)}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              useTextMode ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20" : "text-slate-400 hover:text-white hover:bg-slate-700/50"
            }`}
          >
            لصق أو كتابة نص
          </button>
        </div>
      </div>

      <div className="p-6 sm:p-8 space-y-8">
        {/* Error Notification */}
        {errorMessage && (
          <div className="bg-amber-50 border-r-4 border-amber-500 p-4 rounded-xl flex gap-3 text-amber-900 text-sm">
            <AlertCircle className="text-amber-600 h-5 w-5 shrink-0" />
            <div>
              <p className="font-bold">تنبيه فني</p>
              <p className="mt-0.5 text-xs text-amber-800">{errorMessage}</p>
            </div>
          </div>
        )}

        {/* Target role and guidance options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              🚀 حدد المجال أو الوظيفة المستهدفة:
            </label>
            <select
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 focus:outline-none focus:border-indigo-500"
            >
              <option value="مبرمج ويب متكامل (Full-Stack Developer)">مبرمج ويب متكامل (Full-Stack Developer)</option>
              <option value="مهندس شبكات وأمن معلومات (Network & Security Engineer)">مهندس شبكات وأمن معلومات (Network & Security Engineer)</option>
              <option value="محلل بيانات ومسؤول نظم معلومات (Data Analyst / MIS)">محلل بيانات ومسؤول نظم معلومات (Data Analyst / MIS)</option>
              <option value="مطور تطبيقات موبايل (Mobile App Developer)">مطور تطبيقات موبايل (Mobile App Developer)</option>
              <option value="إداري ومساعد تقني ونظم معلومات (IT Support / Management)">إداري ومساعد تقني ونظم معلومات (IT Support / Admin)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              💡 نماذج سير ذاتية لاختبار قوة النظام (تجارب حية للتعلم):
            </label>
            <div className="flex flex-col gap-1.5">
              {SAMPLE_RESUMES.map((sample, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectSample(sample)}
                  type="button"
                  className="w-full text-right bg-slate-50 hover:bg-indigo-50/40 border border-slate-150 rounded-lg py-1.5 px-2.5 text-xs font-semibold text-slate-700 hover:text-indigo-800 flex items-center justify-between transition"
                >
                  <span className="truncate">{sample.name}</span>
                  <ArrowRight className="h-3 w-3 text-slate-400 font-bold shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Dynamic Zone: PDF Upload or Text Pasting */}
        {!useTextMode ? (
          <div
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-200 hover:border-indigo-400 rounded-3xl p-8 text-center cursor-pointer transition-all bg-slate-50/50 hover:bg-indigo-50/40 flex flex-col items-center justify-center min-h-[220px] shadow-sm relative overflow-hidden group"
          >
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-indigo-50/30 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".pdf"
              className="hidden"
            />
            {selectedFile ? (
              <div className="space-y-3 relative z-10 flex flex-col items-center">
                <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 shadow-md shadow-indigo-200 text-white rounded-2xl p-4 inline-block mb-1 transform group-hover:scale-105 transition-transform">
                  <FileText className="h-8 w-8 stroke-[1.5]" />
                </div>
                <p className="text-sm font-black text-slate-800 truncate max-w-sm tracking-tight">
                  {selectedFile.name}
                </p>
                <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400 bg-indigo-50 px-2 py-1 rounded-md border border-indigo-100/50">
                  تم الرفع بانتظار التحليل
                </span>
                <p className="text-[11px] text-slate-400 mt-2 font-medium">
                  الحجم: {(selectedFile.size / 1024).toFixed(1)} كيلوبايت - انقر أو اسحب لتعديل الملف
                </p>
              </div>
            ) : (
              <div className="space-y-3 relative z-10 flex flex-col items-center">
                <div className="bg-white border border-slate-200 text-slate-500 shadow-sm rounded-2xl p-4 inline-block mb-1 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                  <Upload className="h-8 w-8 stroke-[1.5]" />
                </div>
                <p className="text-sm font-black text-slate-800 tracking-tight">
                  اسحب وأسقط ملف الـ PDF هنا، أو انقر للتصفح المحلي
                </p>
                <p className="text-[11px] text-slate-500 font-medium">
                  يدعم التقرير استخراج النصوص تلقائياً من ملفات الـ PDF حتى حجم 5 ميجابايت
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700">
              ✍️ الصق أو اكتب تفاصيل سيرتك الذاتية (خبراتك، مؤهلاتك، ومهاراتك):
            </label>
            <textarea
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder="اكتب هنا، مثلاً:
- الاسم والموقع
- الملخص المهني أو الأكاديمي
- الخبرة العملية أو التدريب
- المهارات التقنية ميكروتك، سيسكو، تطوير ويب..."
              className="w-full bg-white border border-slate-200 shadow-inner rounded-3xl p-5 text-sm text-slate-800 min-h-[220px] h-[260px] focus:outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 font-sans leading-relaxed transition-all resize-y"
            />
          </div>
        )}

        {/* Submit & Progress Control */}
        <div className="pt-4 flex justify-center">
          <button
            onClick={handleUploadAndAnalyze}
            disabled={isLoading}
            className="w-full sm:w-auto min-w-[280px] btn-elegant text-white font-bold py-3.5 px-8 rounded-xl transition-all flex items-center justify-center gap-2.5 shadow-lg disabled:opacity-60 disabled:cursor-not-allowed group relative overflow-hidden"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin relative z-10" />
                <span className="relative z-10 tracking-wide">جاري معالجة البيانات...</span>
              </>
            ) : (
              <>
                <div className="absolute inset-0 bg-white/20 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] skew-x-12"></div>
                <Sparkles className="h-5 w-5 relative z-10 drop-shadow-sm" />
                <span className="relative z-10 tracking-wide">التحليل الفوري وحساب المطابقة ✨</span>
              </>
            )}
          </button>
        </div>

        {/* Wait / Upload feedback ticker */}
        {isLoading && uploadProgress && (
          <div className="text-center bg-indigo-50/40 p-3 rounded-xl border border-indigo-100">
            <p className="text-xs font-semibold text-indigo-900 animate-pulse">
              {uploadProgress}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
