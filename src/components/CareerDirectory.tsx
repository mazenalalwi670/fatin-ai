import React from "react";
import { BookOpen, AlertTriangle, CloudOff, Globe, Users, HeartHandshake } from "lucide-react";

export default function CareerDirectory() {
  const ADVICES = [
    {
      icon: <CloudOff className="h-5 w-5 text-amber-500 shrink-0" />,
      title: "إستراتيجيات التعامل مع ضعف شبكات الموبايل والإنترنت",
      desc: "استخدم تطبيقات مثل (Kiwi Browser) لدعم إضافات موزيلا أو برمجيات مخصصة، وقم بتحميل مستندات البرمجة بالكامل عبر تطبيق (DevDocs.io) لتصفحها بدون إنترنت أثناء انقطاع التغطية."
    },
    {
      icon: <Globe className="h-5 w-5 text-indigo-600 shrink-0" />,
      title: "أفضل منصات الموارد المفتوحة ومراكز التدريب المهني في اليمن",
      desc: "استفد من خدمات التدريب المجاني لدى (معهد الاتصالات العام - غرس) و (أكاديمية تكامل) و معاهد التدريب في المكلا وعدن وصنعاء التي توفر معامل حاسوبية موصلة بالكهرباء والإنترنت للمشاريع الصعبة."
    },
    {
      icon: <Users className="h-5 w-5 text-indigo-500 shrink-0" />,
      title: "بناء شبكة علاقات محلية والعمل الحر (Freelancing)",
      desc: "انضم إلى مجتمعات المبرمجين اليمنيين على تليجرام وفيس بوك، وشارك في الهاكاثونات المحلية مثل مسابقة (رواد التكنولوجيا). ركز في المنصات المستقلة على الخدمات التي لا تتطلب أحجام رفع هائلة لضمان تسليم أعمالك."
    },
    {
      icon: <HeartHandshake className="h-5 w-5 text-emerald-500 shrink-0" />,
      title: "التركيز على المهارات سريعة التوظيف محلياً",
      desc: "سوق العمل اليمني يبحث بكثافة عن مبرمجي تطبيقات الويب (بمخدمات سريعة وقليلة الموارد كـ Node.js)، بالإضافة إلى فنيي الشبكات وصيانة ميكروتك وسيسكو للأعمال الميدانية لشبكات الحارات."
    }
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
      <div className="mb-6">
        <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
          <BookOpen className="text-indigo-600 h-5 w-5" />
          دليل الإرشاد المهني والأكاديمي في اليمن
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          إرشادات عملية لتطوير مسارك المهني بمرونة لمجابهة التحديات الاقتصادية والتقنية الحالية
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ADVICES.map((advice, idx) => (
          <div key={idx} className="bg-white hover:bg-indigo-50/40 p-4 rounded-xl border border-slate-200 flex gap-3 transition shadow-xs">
            <div className="bg-slate-50 border border-slate-200/50 rounded-lg p-2 h-fit">
              {advice.icon}
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-850 leading-relaxed mb-1">
                {advice.title}
              </h4>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                {advice.desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-amber-50/50 border border-amber-150 rounded-xl p-4 mt-6 flex gap-3 items-center shadow-xs">
        <AlertTriangle className="text-amber-500 h-6 w-6 shrink-0" />
        <p className="text-xs text-amber-900 leading-relaxed font-semibold">
          نصيحة معمارية: صمم مشاريعك دائماً لتكون متجاوبة مع الهواتف أولاً (Mobile-first)، نظراً لاعتماد 82% من متصفحي الإنترنت في اليمن على هواتف الأندرويد المحمولة لخدمة تصفح المواقع.
        </p>
      </div>
    </div>
  );
}
