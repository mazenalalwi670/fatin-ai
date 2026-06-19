import React, { useState } from "react";
import { Company } from "../types";
import { Building2, Check, ArrowUpRight, Plus, MapPin, BadgeHelp, CheckCircle } from "lucide-react";
import { SpotlightCard } from "./ui/spotlight-card";

interface CompanyMatchmakerProps {
  userSkills: string[];
  companies: Company[];
  onAddNewCompany: (newComp: any) => void;
}

export default function CompanyMatchmaker({ userSkills, companies, onAddNewCompany }: CompanyMatchmakerProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCompName, setNewCompName] = useState("");
  const [newCompIndustry, setNewCompIndustry] = useState("");
  const [newCompLocation, setNewCompLocation] = useState("صنعاء (Sana'a)");
  const [newCompDesc, setNewCompDesc] = useState("");
  const [newCompReqSkills, setNewCompReqSkills] = useState("");

  const [formSuccessMessage, setFormSuccessMessage] = useState("");

  const determineMatchPercentage = (companySkills: string[]) => {
    if (!companySkills || companySkills.length === 0) return 30; // base score
    
    // Normalize skills
    const userNormalized = userSkills.map(s => s.toLowerCase().trim());
    let matchCount = 0;

    companySkills.forEach(req => {
      // check direct match or substring
      const lowerReq = req.toLowerCase().trim();
      const directMatch = userNormalized.includes(lowerReq);
      const partialMatch = userNormalized.some(userS => userS.includes(lowerReq) || lowerReq.includes(userS));
      
      if (directMatch) {
        matchCount += 1;
      } else if (partialMatch) {
        matchCount += 0.6; // weight partial overlaps
      }
    });

    const percent = Math.min(((matchCount / companySkills.length) * 100), 100);
    return Math.round(percent);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompName || !newCompIndustry || !newCompLocation) {
      alert("الرجاء تعبئة بيانات الشركة بالكامل.");
      return;
    }

    const skillsArray = newCompReqSkills
      .split(",")
      .map(s => s.trim())
      .filter(s => s.length > 0);

    const payload = {
      name: newCompName,
      industry: newCompIndustry,
      location: newCompLocation,
      description: newCompDesc,
      required_skills: skillsArray
    };

    try {
      const res = await fetch("/api/companies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        throw new Error(`تعذر حفظ الشركة: كود الحالة من السيرفر ${res.status}`);
      }
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("البيانات المستلمة من السيرفر ليست بصيغة JSON صالحة.");
      }
      const data = await res.json();
      if (data.success) {
        onAddNewCompany(data.data);
        setNewCompName("");
        setNewCompIndustry("");
        setNewCompDesc("");
        setNewCompReqSkills("");
        setShowAddForm(false);
        setFormSuccessMessage("تم تسجيل شركتك بنجاح! تم تحديث حساب المطابقة الفورية.");
        setTimeout(() => setFormSuccessMessage(""), 5000);
      }
    } catch (err: any) {
      console.error(err);
      alert(err.message || "فشل التواصل مع الخادم لتسجيل الشركة.");
    }
  };

  // Sort companies by computed match score descending
  const matchedCompanies = companies.map(company => {
    const score = determineMatchPercentage(company.required_skills);
    return { ...company, score };
  }).sort((a, b) => b.score - a.score);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
      <div className="flex justify-between items-center flex-wrap gap-4 mb-6">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="text-indigo-600 h-5 w-5" />
            مطابقة الفرص وسوق العمل اليمني محلياً
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            يقوم النظام بمقارنة مهارات سيرتك الذاتية دلالياً مع احتياجات كبرى المؤسسات والشركات المرموقة في المحافظات اليمنية
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1.5 px-3.5 rounded-xl text-xs flex items-center gap-1.5 transition shadow-xs"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>سجّل شركتك (لأصحاب العمل)</span>
        </button>
      </div>

      {formSuccessMessage && (
        <div className="bg-emerald-50 border-r-4 border-emerald-500 text-emerald-900 p-3 rounded-xl mb-4 text-xs font-semibold flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{formSuccessMessage}</span>
        </div>
      )}

      {/* Register Company Form */}
      {showAddForm && (
        <form onSubmit={handleFormSubmit} className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-6 space-y-4">
          <h4 className="text-sm font-bold text-slate-800">سجل شركة يمنية أو فرصة عمل معلنة:</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">اسم المؤسسة/الشركة:</label>
              <input
                type="text"
                value={newCompName}
                onChange={e => setNewCompName(e.target.value)}
                placeholder="مثال: شركة حضرموت للحلول السحابية"
                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">قطاع العمل/المجال:</label>
              <input
                type="text"
                value={newCompIndustry}
                onChange={e => setNewCompIndustry(e.target.value)}
                placeholder="مثال: التكنولوجيا والخدمات الرقمية"
                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">المحور أو المقر الأساسي:</label>
              <select
                value={newCompLocation}
                onChange={e => setNewCompLocation(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-2 text-xs py-1.5 text-slate-800 focus:outline-none focus:border-indigo-500"
              >
                <option value="صنعاء (Sana'a)">صنعاء (Sana'a)</option>
                <option value="عدن (Aden)">عدن (Aden)</option>
                <option value="تعز (Taiz)">تعز (Taiz)</option>
                <option value="المكلا (Mukalla)">حضرموت - المكلا (Mukalla)</option>
                <option value="الحديدة (Hodeidah)">الحديدة (Hodeidah)</option>
                <option value="عبر الإنترنت (Remote)">عبر الإنترنت (Remote)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">المهارات المطلوبة (مفصولة بفاصلة):</label>
              <input
                type="text"
                value={newCompReqSkills}
                onChange={e => setNewCompReqSkills(e.target.value)}
                placeholder="React, CSS, Node.js, SQL"
                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-850 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">شرح موجز عن تطلعات الشركة:</label>
            <textarea
              value={newCompDesc}
              onChange={e => setNewCompDesc(e.target.value)}
              placeholder="وصف الخدمات ونوع الكفاءات التي تبحث عنها..."
              className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs text-slate-800 h-16 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-2 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition font-bold"
            >
              حفظ وتطبيق
            </button>
          </div>
        </form>
      )}

      {/* Matchmaking Output Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {matchedCompanies.map((company, index) => {
          const userSkillsLower = userSkills.map(s => s.toLowerCase().trim());
          
          return (
            <SpotlightCard
              key={company.id}
              className="border border-slate-200/90 rounded-3xl p-5 bg-white hover:shadow-md transition duration-350"
              spotlightColor="rgba(99,102,241,0.08)"
            >
              {/* Score rating circle/indicator */}
              <div className="absolute left-4 top-4 flex flex-col items-center">
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                  company.score >= 70 
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-100" 
                    : company.score >= 40 
                      ? "bg-amber-50 text-amber-700 border border-amber-100" 
                      : "bg-slate-50 text-slate-600 border border-slate-100"
                }`}>
                  {company.score}% تطابق
                </span>
              </div>

              <div className="flex items-start gap-3 pl-16">
                <div className="bg-indigo-50 text-indigo-650 rounded-lg p-2 shrink-0 mt-0.5">
                  <Building2 className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-850 text-sm flex items-center gap-1.5">
                    {company.name}
                    {company.is_verified && (
                      <span className="text-[9px] bg-indigo-100 text-indigo-805 font-bold px-1.5 rounded">موثوق</span>
                    )}
                  </h4>
                  <div className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5 mt-0.5">
                    <span>{company.industry}</span>
                    <span>•</span>
                    <span className="flex items-center gap-0.5 font-semibold text-slate-600">
                      <MapPin className="h-3 w-3 shrink-0" />
                      {company.location}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-600 mt-3 line-clamp-2 leading-relaxed">
                {company.description}
              </p>

              {/* Skills analysis row */}
              <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                <div className="flex items-center gap-1 text-[11px] font-bold text-slate-700">
                  <span>التحليل المقارن للمهارات:</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {company.required_skills.map((skill, idx) => {
                    const isMatched = userSkillsLower.some(us => us.includes(skill.toLowerCase().trim()) || skill.toLowerCase().trim().includes(us));
                    return (
                      <span
                        key={idx}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-0.5 ${
                          isMatched 
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-100" 
                            : "bg-slate-100 text-slate-500 border border-slate-150"
                        }`}
                      >
                        {isMatched ? (
                          <Check className="h-2.5 w-2.5 text-emerald-700" />
                        ) : null}
                        {skill}
                      </span>
                    );
                  })}
                </div>
              </div>
            </SpotlightCard>
          );
        })}
      </div>
    </div>
  );
}
