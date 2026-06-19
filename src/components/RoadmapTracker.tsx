import React, { useState } from "react";
import { RoadmapStep } from "../types";
import { CheckSquare, Square, Calendar, Server, HelpCircle, Trophy, Lightbulb, Compass } from "lucide-react";
import { motion } from "motion/react";

interface RoadmapTrackerProps {
  steps: RoadmapStep[];
  targetCareer: string;
}

export default function RoadmapTracker({ steps: initialSteps, targetCareer }: RoadmapTrackerProps) {
  const [steps, setSteps] = useState<RoadmapStep[]>(
    initialSteps.map(step => ({ ...step, is_completed: false }))
  );

  const toggleStep = (id: string) => {
    setSteps(prevSteps =>
      prevSteps.map(step =>
        step.id === id ? { ...step, is_completed: !step.is_completed } : step
      )
    );
  };

  const completedCount = steps.filter(step => step.is_completed).length;
  const progressPercent = steps.length > 0 ? Math.round((completedCount / steps.length) * 100) : 0;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
      {/* Target Title & Stats Header */}
      <div className="flex justify-between items-center flex-wrap gap-4 mb-6 pb-4 border-b border-slate-100">
        <div>
          <span className="bg-indigo-50 text-indigo-850 text-[10px] font-bold px-2 py-0.5 rounded-full border border-indigo-100/60">
            خارطة التعلم التفاعلية للوظيفة المستهدفة
          </span>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-1 flex items-center gap-2">
            <Compass className="text-indigo-600 h-5 w-5 animate-spin-slow" />
            خارطة الطريق: {targetCareer}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            خطة تطويرية صممتها خوارزميات الذكاء الاصطناعي لتأهيلك مهنياً وأكاديمياً لمتطلبات اليمن الخاصة
          </p>
        </div>

        <div className="text-left">
          <div className="text-2xl font-black text-indigo-600 flex items-center justify-end gap-1.5">
            <span>{progressPercent}%</span>
            <Trophy className="h-5 w-5 text-amber-600 shrink-0" />
          </div>
          <p className="text-[11px] font-semibold text-slate-500">معدل جاهزية الانطلاق للعمل</p>
        </div>
      </div>

      {/* Progress Bar (Interactive Glow) */}
      <div className="mb-8">
        <div className="h-3 bg-slate-100 rounded-full overflow-hidden relative border border-slate-200">
          <motion.div
            className="h-full bg-indigo-600 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </div>
        
        {/* Motivating system messages based on progress */}
        <div className="mt-3 text-center">
          {progressPercent === 0 && (
            <p className="text-xs font-semibold text-slate-500 flex justify-center items-center gap-1">
              <Lightbulb className="h-3.5 w-3.5 text-amber-600 animate-bounce" />
              <span>خطوة الألف ميل تبدأ بنقرة واحدة! اضغط على الصناديق لتحديث إنجازاتك.</span>
            </p>
          )}
          {progressPercent > 0 && progressPercent < 100 && (
            <p className="text-xs font-bold text-indigo-900 flex justify-center items-center gap-1">
              <span>عمل رائع! تم إنجاز {completedCount} من أصل {steps.length} خطوات علمية بنجاح 🚀</span>
            </p>
          )}
          {progressPercent === 100 && (
            <p className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-150 py-1.5 px-4 rounded-xl inline-block shadow-xs">
              🎉 مبارك لك! لقد أكملت كامل الخطة الدراسية بنجاح. أنت الآن مهيأ للمنافسة في الشركات اليمنية!
            </p>
          )}
        </div>
      </div>

      {/* Steps List */}
      <div className="relative border-r border-slate-150 mr-4 pl-2 space-y-6">
        {steps.map((step, index) => (
          <div key={step.id || index} className="relative pr-6">
            
            {/* Timeline Number Badge / Checkbox */}
            <button
              onClick={() => toggleStep(step.id)}
              className="absolute -right-[15px] top-0.5 focus:outline-none transition group shrink-0"
            >
              {step.is_completed ? (
                <div className="bg-emerald-500 text-slate-900 border border-emerald-600 rounded-full p-0.5 transition scale-110">
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              ) : (
                <div className="bg-white border-2 border-slate-300 text-slate-600 font-bold rounded-full w-5 h-5 flex items-center justify-center text-[10px] group-hover:border-indigo-600 group-hover:text-indigo-600">
                  {index + 1}
                </div>
              )}
            </button>

            {/* Step Body */}
            <div className={`p-4 rounded-xl border transition ${
              step.is_completed 
                ? "bg-slate-50/50 border-slate-200 opacity-80" 
                : "bg-white border-slate-150 hover:border-slate-200 shadow-xs"
            }`}>
              <div className="flex justify-between items-start gap-4">
                <h4 className={`text-sm font-bold transition ${step.is_completed ? "text-slate-500 line-through" : "text-slate-900"}`}>
                  {step.title}
                </h4>
                <div className="flex items-center gap-0.5 text-slate-500 text-[10px] font-bold bg-slate-105 px-2 py-0.5 rounded-full shrink-0">
                  <Calendar className="h-3 w-3" />
                  <span>{step.estimated_months} أشهر</span>
                </div>
              </div>

              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                {step.description}
              </p>

              {/* Yemen-specific Local Action item */}
              {step.local_action && (
                <div className="bg-indigo-50/40 border border-indigo-100/60 rounded-lg p-2.5 mt-3 text-[11px] leading-relaxed">
                  <span className="font-bold text-indigo-905 flex items-center gap-1 mb-0.5">
                    <Server className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                    <span>تطبيق عملي محلي في اليمن (Action Plan):</span>
                  </span>
                  <span className="text-slate-650 font-medium">{step.local_action}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
