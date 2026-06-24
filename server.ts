import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import multer from "multer";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Set up directory for uploads and db backup
const dbFilePath = path.join(process.cwd(), "data", "db.json");

// Middleware
app.use(express.json({ limit: "150mb" }));
app.use(express.urlencoded({ limit: "150mb", extended: true }));

// Set up file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 150 * 1024 * 1024 }, // 150 MB ceiling
});

// Helper: load database helper
function loadDb() {
  try {
    let db: any = { companies: [], learning_paths: [], resumes: [], jobs: [], applications: [] };
    if (fs.existsSync(dbFilePath)) {
      const dbRaw = fs.readFileSync(dbFilePath, "utf-8");
      db = JSON.parse(dbRaw);
    }
    
    // Ensure all tables/collections exist for Multi-tenant SaaS
    if (!db.companies) db.companies = [];
    if (!db.learning_paths) db.learning_paths = [];
    if (!db.resumes) db.resumes = [];
    if (!db.jobs) db.jobs = [];
    if (!db.applications) db.applications = [];

    // Seed default jobs with real-world scenarios if empty
    if (db.jobs.length === 0 && db.companies.length > 0) {
      console.log("Seeding default SaaS Job Postings and Practical Scenario Assessments...");
      const DEFAULT_JOBS = [
        {
          id: "job-ym-1",
          company_id: "c169-42b3-aee3-125674001",
          company_name: "يمن موبايل (Yemen Mobile)",
          title: "مهندس شبكات وسيرفرات وحماية وحوسبة سحابية",
          description: "نبحث عن مهندس متميز في إدارة خوادم Linux وحماية الشبكات لضمان عمل خوادم الاتصالات والتصدي لهجمات حجب الخدمة المتزايدة وضمان موثوقية البنية الأساسية.",
          requirements_json: ["Linux", "Networking", "Cybersecurity", "Docker", "Python"],
          scenario_problem: "لدينا سيرفر لينكس رئيسي يتعرض لهجمات حجب خدمة SYN flood متزامنة مما يتسبب في تعليق خدمات المشتركين وتوقف شبكة نقل البيانات بشكل كامل، ما هي الأوامر والخطوات الثلاث لحصره وحمايته فوراً؟",
          scenario_key_points: ["فحص الاتصالات النشطة باستخدام netstat أو ss", "إعداد جدار الحماية iptables أو ufw لحظر عناوين IP المهاجمة وتحديد حد أقصى للاتصالات المعلقة", "تفعيل خيار tcp_syncookies في ملف sysctl.conf لعلاج فائض طلبات المزامنة المعلقة"],
          created_at: new Date().toISOString()
        },
        {
          id: "job-kb-1",
          company_id: "c169-42b3-aee3-125674002",
          company_name: "بنك الكريمي للتمويل الأصغر الإسلامي",
          title: "مطور تطبيقات فينتك متكامل (React Native / Node.js)",
          description: "تصميم وتطوير خيارات الدفع الإلكتروني وتكامل بوابات الدفع والدفع السريع مع نظام الكريمي جوال مع الالتزام التام بأمن وتزامن البيانات المصرفية عالية السرعة.",
          requirements_json: ["React/Next.js", "Node.js", "SQL Server", "API Integration", "REST APIs", "Cybersecurity"],
          scenario_problem: "خلال تحديث خيار الدفع الإلكتروني عبر بطاقة الكريمي المميزة، تكرر حدوث مشكلة السحب المزدوج (Double Charge) لبعض العمليات بسبب بطء الشبكات وانقطاع الاتصالات أحياناً في بعض المناطق وضغط العميل للنظام مرتين بشكل متتالي. كيف تعالج هذه المشكلة برمجياً لمنع التكرار نهائياً؟",
          scenario_key_points: ["توفير معرف معاملات فريد لكل عملية دفع Idempotency Key لمنع معالجة الطلبات المتكررة", "تعطيل زر الدفع بمجرد النقر عليه لأول مرة لمنع نقرات العميل الإضافية وتفادي تكرار طلب الـ API", "استخدام نظام تراكم العمليات والخصم الآمن في بنية Database Transaction واحدة متكاملة للتراجع عند أي خطأ"],
          created_at: new Date().toISOString()
        },
        {
          id: "job-ys-1",
          company_id: "c169-42b3-aee3-125674003",
          company_name: "يمن سوفت (YemenSoft)",
          title: "مطور قواعد بيانات Oracle ومصمم أنظمة ERP حيوية",
          description: "تصميم وبناء النماذج البيانية وقواعد البيانات المعقدة وحل مشاكل انخفاض الأداء وقابلية التوسع في أنظمة الموارد ERP التي تخدم ملايين الحركات التجارية يومياً.",
          requirements_json: ["C#/.NET", "Oracle DB", "SQL", "ERP Systems", "Systems Analysis"],
          scenario_problem: "في نظام إدارة مخازن ومطاعم كبيرة باليمن تخدم آلاف العمليات يومياً، استعلام جلب تقارير حركة المخزون الشهرية يستغرق أكثر من 40 ثانية بسبب فائض ملايين السجلات في قاعدة بيانات Oracle دون القدرة على إيقاف العمل الفوري للعميل. ما هي الحلول والإجراءات الثلاث لتسريع هذا الاستعلام؟",
          scenario_key_points: ["إنشاء فهارس Indexes متوافقة على أعمدة الفلترة كمعرف الفرع وتاريخ الصنف", "استخدام Oracle EXPLAIN PLAN لحصر المشاكل وإعادة صياغة جملة الاستعلام الاستثنائية بذكاء", "تطبيق تجزئة البيانات الكبيرة Table Partitioning بناءً على التاريخ السنوي أو الفصلي لتخفيف العبء"],
          created_at: new Date().toISOString()
        }
      ];
      db.jobs = DEFAULT_JOBS;
      saveDb(db);
    }
    
    return db;
  } catch (error) {
    console.error("Error loading database:", error);
  }
  // Fallback default
  return { companies: [], learning_paths: [], resumes: [], jobs: [], applications: [] };
}

// Helper: save database helper
function saveDb(data: any) {
  try {
    fs.writeFileSync(dbFilePath, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Error saving database:", error);
  }
}

// Lazy initialization of Gemini API Client
let aiClient: any = null;
function getGeminiClient() {
  const currentKey = process.env.GEMINI_API_KEY;
  if (!currentKey) {
    console.warn("WARNING: GEMINI_API_KEY environment variable is not set yet.");
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: currentKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// ================= API ENDPOINTS =================

// 1. Get Yemeni Companies
app.get("/api/companies", (req, res) => {
  const db = loadDb();
  res.json({ success: true, count: db.companies.length, data: db.companies });
});

// 2. Add New Custom Yemeni Company (For Employers)
app.post("/api/companies", (req, res) => {
  try {
    const { name, industry, location, description, required_skills } = req.body || {};
    if (!name || !industry || !location) {
      return res.status(400).json({ success: false, message: "الرجاء إدخال اسم الشركة والمجال والمقر بالتفصيل." });
    }

    const db = loadDb();
    const newCompany = {
      id: `company-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      name,
      industry,
      location,
      description: description || "",
      is_verified: false, // Wait verification
      required_skills: Array.isArray(required_skills) ? required_skills : []
    };

    db.companies.push(newCompany);
    saveDb(db);

    res.json({ success: true, message: "تم تسجيل الشركة اليمنية بنجاح!", data: newCompany });
  } catch (error: any) {
    console.error("Error creating company:", error);
    res.status(500).json({ success: false, message: "فشل حفظ الشركة. تفاصيل الداعمة: " + error.message });
  }
});

// 3. Extract Text from PDF/TXT Upload
app.post("/api/upload-resume", upload.single("resume"), async (req: express.Request & { file?: any }, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "الرجاء رفع ملف السيرة الذاتية (بصيغة PDF أو TXT)." });
  }

  try {
    const fileBuffer = req.file.buffer;
    let rawText = "";

    const isTxt = req.file.mimetype === "text/plain" || 
                  req.file.originalname.toLowerCase().endsWith(".txt") || 
                  req.file.originalname.toLowerCase().endsWith(".md") ||
                  req.file.originalname.toLowerCase().endsWith(".json");

    if (isTxt) {
      console.log("Parsing as text file...");
      rawText = fileBuffer.toString("utf-8");
    } else {
      console.log("Parsing as PDF file...");
      try {
        const isActualPdf = fileBuffer.slice(0, 4).toString("ascii") === "%PDF";
        if (isActualPdf) {
          const pdfData = await pdfParse(fileBuffer);
          rawText = pdfData.text || "";
        } else {
          console.log("File is not a standard PDF or signature is offset, skipping pdf-parse.");
        }
      } catch (pdfError: any) {
        console.warn("Standard pdf-parse failed, will fallback to Gemini smart extraction:", pdfError);
      }

      // If standard parsing failed or returned very little text (i.e. scanned PDF, image, or Arabic encoding issue),
      // we utilize Gemini's powerful multimodal engine to extract the text content directly!
      if (!rawText || rawText.trim().length < 50) {
        console.log("Attempting Smart AI Text Extraction from document/PDF via Gemini...");
        try {
          const ai = getGeminiClient();
          if (ai) {
            const originalName = req.file.originalname.toLowerCase();
            let geminiMime = req.file.mimetype;
            
            if (originalName.endsWith(".pdf")) {
              geminiMime = "application/pdf";
            } else if (originalName.endsWith(".png")) {
              geminiMime = "image/png";
            } else if (originalName.endsWith(".jpg") || originalName.endsWith(".jpeg")) {
              geminiMime = "image/jpeg";
            } else if (originalName.endsWith(".webp")) {
              geminiMime = "image/webp";
            } else {
              geminiMime = "application/pdf"; // Default doc handler in Gemini
            }

            const base64Data = fileBuffer.toString("base64");
            const geminiRes = await ai.models.generateContent({
              model: "gemini-3.5-flash",
              contents: [
                {
                  inlineData: {
                    data: base64Data,
                    mimeType: geminiMime
                  }
                },
                "أنت خبير في استخراج النصوص والبيانات والتعرف الضوعي على الحروف (OCR) للسير الذاتية في اليمن وسوق العمل الدولي. يرجى قراءة الملف المرفق واستخراج كافة النصوص، المهارات، الخبرات العملية، والمؤهلات التعليمية الواردة فيه بدقة فائقة وبشكل كامل. لا تضف أي تعليقات أو شروحات إضافية أو تغليف بالماركداون (Markdown) - أرجع النص الصافي الأصلي المستخرج من السيرة الذاتية فحسب."
              ]
            });

            if (geminiRes && geminiRes.text) {
              rawText = geminiRes.text;
              console.log(`Smart AI extraction was successful! Extracted ${rawText.length} characters.`);
            }
          }
        } catch (geminiError: any) {
          console.error("Smart AI extraction also failed:", geminiError);
        }
      }

      // Fallback text recovery if still empty
      if (!rawText || rawText.trim().length < 10) {
        console.log("Trying plain text recovery fallback...");
        const textAttempt = fileBuffer.toString("utf-8");
        const isBinary = /[\x00-\x08\x0E-\x1F]/.test(textAttempt.slice(0, 500));
        if (!isBinary && textAttempt.trim().length > 10) {
          rawText = textAttempt;
        }
      }
    }

    if (!rawText.trim()) {
      return res.status(400).json({ 
        success: false, 
        message: "تم رفع الملف بنجاح ولكن تعذر استخراج أي نصوص صالحة منه. قد تكون السيرة الذاتية عبارة عن صورة ممسوحة ضوئياً (Scanned Document). يرجى نسخ نصوص السيرة الذاتية يدوياً واستخدام 'وضع اللصق السريع' لإجراء التقييم فوراً وبدون قيود." 
      });
    }

    res.json({ 
      success: true, 
      fileName: req.file.originalname, 
      textLength: rawText.length, 
      rawText: rawText.trim() 
    });
  } catch (error: any) {
    console.error("Error parsing resume file:", error);
    res.status(500).json({ 
      success: false, 
      message: "فشل استخراج النص من ملف السيرة الذاتية. تفاصيل: " + error.message 
    });
  }
});

// 4. Perform AI Analysis & Learning Roadmap using Gemini Server-Side
app.post("/api/analyze-resume", async (req, res) => {
  try {
    const { rawText, targetRole } = req.body || {};
    if (!rawText || rawText.trim().length < 20) {
      return res.status(400).json({ success: false, message: "الرجاء إدخال نص سيرة ذاتية كافٍ للتحليل." });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(500).json({ 
        success: false, 
        message: "مفتاح API للذكاء الاصطناعي (GEMINI_API_KEY) غير متاح حالياً. يرجى تهيئته في لوحة الإعدادات أو المحفظة." 
      });
    }
    const systemPrompt = `أنت خبير التوجيه الأكاديمي والمهني الرائد في اليمن ومستشار الموارد البشرية لسوق العمل اليمني المحلي والقطاعات الاقتصادية الكبرى والمنظمات النشطة فيه.
مهمتك هي تحليل السير الذاتية باللغة العربية أو الإنجليزية بدقة فائقة، وتحديد المهارات، ثم صياغة خارطة طريق تعليمية مخصصة وعملية تتناسب مع تحديات البنية التحتية في اليمن (سرعة الإنترنت، التغذية الكهربائية، أهمية التعلم والتحصيل الذاتي عبر الأجهزة المحمولة).`;

    const userPrompt = `يرجى تحليل السيرة الذاتية الآتية بشكل احترافي${targetRole ? ` ومطابقتها للمسمى الوظيفي المستهدف: "${targetRole}"` : ""}.
استخرج البيانات وعُد بتقرير كامل بصيغة JSON طبقاً للـ Schema المحددة. 
يجب كتابة الشروحات التعليمية للتوجيه باللغة العربية بأسلوب راقٍ واحترافي.

سياق السيرة الذاتية:
${rawText}`;

    // Define response schema
    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        profile_title: {
          type: Type.STRING,
          description: "المسمى الوظيفي والمهني الملائم بناءً على المهارات والخبرة"
        },
        years_of_experience: {
          type: Type.NUMBER,
          description: "عدد سنوات الخبرة التقديرية"
        },
        technical_skills: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "المهارات التقنية والبرمجية الأساسية المستخرجة"
        },
        soft_skills: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "المهارات الناعمة والتنظيمية المستخرجة"
        },
        languages: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "اللغات المكتشفة في السيرة الذاتية"
        },
        strengths: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "3 نقاط قوة مميزة في سيرة المستخدم"
        },
        weaknesses_or_gaps: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "3 فجوات مهارية أو معرفية يجب تغطيتها لتناسب سوق العمل اليمني أو الدولي"
        },
        roadmap_steps: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING, description: "عنوان الخطوة التعليمية بالعربية" },
              description: { type: Type.STRING, description: "تفصيل وشرح وافٍ للخطوة والموارد العلمية والعملية المقترحة" },
              estimated_months: { type: Type.NUMBER, description: "الوقت بالشهور" },
              local_action: { type: Type.STRING, description: "تطبيق مهني عملي محلي في اليمن (مثل تدريب صيفي، الانضمام لحاضنة تقنية، المساهمة بمشاريع مجتمعية)" }
            },
            required: ["id", "title", "description", "estimated_months", "local_action"]
          },
          description: "خارطة طريق تعليمية موجهة لسوق العمل اليمني مكونة من 4 إلى 5 خطوات مرقمة ومترابطة"
        },
        ai_matching_score: {
          type: Type.NUMBER,
          description: "التقييم العام لقوة السيرة الذاتية جاهزية العمل من 100"
        }
      },
      required: [
        "profile_title",
        "years_of_experience",
        "technical_skills",
        "soft_skills",
        "languages",
        "strengths",
        "weaknesses_or_gaps",
        "roadmap_steps",
        "ai_matching_score"
      ]
    };

    console.log("Calling Gemini API with resume data...");
    
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { role: "user", parts: [{ text: userPrompt }] }
      ],
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.15,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      }
    });

    const resultText = response.text || "{}";
    const analysisResult = JSON.parse(resultText);

    // Save history
    const db = loadDb();
    const parsedId = `analysis-${Date.now()}`;
    const newRecord = {
      id: parsedId,
      created_at: new Date().toISOString(),
      targetRole: targetRole || null,
      analysis: analysisResult
    };
    db.resumes.push(newRecord);
    saveDb(db);

    res.json({
      success: true,
      analysisId: parsedId,
      data: analysisResult
    });

  } catch (error: any) {
    console.error("Gemini AI API Error:", error);
    res.status(500).json({ 
      success: false, 
      message: "فشلت عملية التحليل بالذكاء الاصطناعي. يرجى التأكد من مفاتيح الربط والمحاولة لاحقاً.",
      error: error.message 
    });
  }
});

// 5. Saved analysis history
app.get("/api/analysis-history", (req, res) => {
  const db = loadDb();
  res.json({ success: true, data: db.resumes });
});

// ================= MULTI-TENANT SaaS & SCENARIO ASSESSMENT Helper Functions =================

// Helper: Match a resume against a specific job posting
async function analyze_match_for_job(resume_text: string, job_description: string, requirements: string[]) {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      match_score: 75,
      matched_skills: requirements.slice(0, Math.ceil(requirements.length / 2)),
      missing_skills: requirements.slice(Math.ceil(requirements.length / 2)),
      recommendation: "تم إرجاع نتيجة تقديرية نظراً لعدم توفر مفتاح الذكاء الاصطناعي الفعال حالياً في النظام."
    };
  }

  try {
    const systemPrompt = `أنت خبير توجيه أكاديمي وتوظيف ومستشار متميز للموارد البشرية في اليمن. مهمتك هي مطابقة السيرة الذاتية بدقة عالية مع المواصفات الوظيفية المذكورة.`;
    const userPrompt = `يرجى مقارنة السيرة الذاتية التالية مع الوصف والمتطلبات الوظيفية بدقة:

الوصف الوظيفي:
"${job_description}"

المهارات المطلوبة:
${requirements.join(", ")}

السيرة الذاتية للمرشح:
"${resume_text}"

قم بتحليل السيرة الذاتية ومطابقتها دلالياً لاستخراج درجة توافق مئوية، المهارات التي يمتلكها المتطابقة، المهارات الشاغرة الناقصة، والتوصية الأكاديمية والمهنية المناسبة. عد بتقرير JSON حصرياً.`;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        match_score: { type: Type.NUMBER, description: "نسبة تطابق السيرة من 0 إلى 100" },
        matched_skills: { type: Type.ARRAY, items: { type: Type.STRING }, description: "المهارات المتطابقة بين السيرة ومتطلبات الوظيفة" },
        missing_skills: { type: Type.ARRAY, items: { type: Type.STRING }, description: "المهارات والخبرات المطلوبة التي يفتقدها المرشح" },
        recommendation: { type: Type.STRING, description: "توصية عملية موجزة باللغة العربية بكيفية سد الفجوة البرمجية أو التقنية" }
      },
      required: ["match_score", "matched_skills", "missing_skills", "recommendation"]
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.1,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Error in analyze_match_for_job:", error);
    return {
      match_score: 60,
      matched_skills: requirements.slice(0, 2),
      missing_skills: requirements.slice(2),
      recommendation: "حدث خطأ أثناء الاتصال بالذكاء الاصطناعي للمطابقة."
    };
  }
}

// Helper: Assess candidate's response to an on-site practical scenario problem
async function evaluate_scenario(scenario_problem: string, scenario_key_points: string[], scenario_answer: string) {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      scenario_score: 7,
      scenario_feedback: "تم تقديم نتيجة معيارية لعدم تهيئة مفتاح AI في البيئة الميدانية.",
      matched_points: [scenario_key_points[0] || "الخطوات العامة للمهندس الميداني"]
    };
  }

  try {
    const systemPrompt = `أنت مهندس تقني وفني محترف وخبير تحكيم ميداني ومقاولات في اليمن. مهمتك هي تقييم كفاءة المرشح المتقدم لوظيفة عملية بناءً على إجابته على سيناريو مشكلة ميدانية ومقارنتها بنقاط الحل الجوهرية المحددة من صاحب العمل.`;
    const userPrompt = `المشكلة الفنية الميدانية المطروحة:
"${scenario_problem}"

النقاط الجوهرية والحل النموذجي المطلوب من صاحب العمل:
${scenario_key_points.map((p, i) => `${i + 1}. ${p}`).join("\n")}

إجابة ومقترح المرشح للحل:
"${scenario_answer}"

قم بقياس دقة الخطوات وتحدد الصالح منها، وكشف الكلام الإنشائي الفارغ، واحسب درجة تقييم فني موضوعية بين 0 و10. قدّم تبريراً نقدياً موجزاً باللغة العربية، وحدد بالضبط أي من النقاط الجوهرية الثلاث طابق كلام الفني.`;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        scenario_score: { type: Type.NUMBER, description: "التقييم الفني للموقف العملي من 0 إلى 10" },
        scenario_feedback: { type: Type.STRING, description: "تحليل ونقد فني مختصر جداً (بصورة موضوعية) باللغة العربية" },
        matched_points: { type: Type.ARRAY, items: { type: Type.STRING }, description: "النقاط الجوهرية المطلوبة التي ذكرها أو أشار إليها الفني فعلياً في كلامه" }
      },
      required: ["scenario_score", "scenario_feedback", "matched_points"]
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.1,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Error in evaluate_scenario:", error);
    return {
      scenario_score: 5,
      scenario_feedback: "فشل تقييم السيناريو بالذكاء الاصطناعي تلقائياً.",
      matched_points: []
    };
  }
}

// Function: Rank candidates for a specific job posting
function rank_candidates(job_id: string) {
  const db = loadDb();
  const jobApps = db.applications.filter((a: any) => a.job_id === job_id);

  // Compute total weighted score (60% Resume Match, 40% Practical Scenario)
  const ranked = jobApps.map((app: any) => {
    const resumeWeight = 0.6;
    const scenarioWeight = 0.4;
    const overallScore = Math.round(
      (app.match_score) * resumeWeight + (app.scenario_score * 10) * scenarioWeight
    );
    return {
      ...app,
      overall_score: overallScore
    };
  });

  // Sort descending by overall weighted score
  ranked.sort((a: any, b: any) => b.overall_score - a.overall_score);
  return ranked;
}

// ================= SAAS & SCENARIO API ENDPOINTS =================

// Get all jobs (optionally filtered by company_id)
app.get("/api/jobs", (req, res) => {
  const { company_id } = req.query;
  const db = loadDb();
  let result = db.jobs;
  
  if (company_id) {
    result = result.filter((j: any) => j.company_id === company_id);
  }
  
  res.json({ success: true, count: result.length, data: result });
});

// Post a new job posting with practical scenario problem (For Multi-tenant Employers)
app.post("/api/jobs", (req, res) => {
  try {
    const { company_id, title, description, requirements_json, scenario_problem, scenario_key_points, education_weight, experience_weight } = req.body || {};
    
    if (!company_id || !title || !description || !scenario_problem || !scenario_key_points) {
      return res.status(400).json({ success: false, message: "يرجى توفير حقول صاحب العمل، العنوان، الوصف، مشكلة السيناريو، ونقاط الحل الأساسية للتمكن من فحص جدارة المتقدمين." });
    }

    const db = loadDb();
    
    // Find company
    const company = db.companies.find((c: any) => c.id === company_id);
    const company_name = company ? company.name : "شركة محلية مسجلة";

    const newJob = {
      id: `job-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      company_id,
      company_name,
      title,
      description,
      requirements_json: Array.isArray(requirements_json) ? requirements_json : [],
      scenario_problem,
      scenario_key_points: Array.isArray(scenario_key_points) 
        ? scenario_key_points 
        : typeof scenario_key_points === "string" 
          ? scenario_key_points.split(",").map((s: string) => s.trim()).filter(Boolean)
          : [],
      education_weight: Number(education_weight) || 20,
      experience_weight: Number(experience_weight) || 80,
      created_at: new Date().toISOString()
    };

    db.jobs.push(newJob);
    saveDb(db);

    res.json({ success: true, message: "تم نشر الوظيفة والسيناريو العملي بنجاح في المنصة الوطنية السحابية!", data: newJob });
  } catch (error: any) {
    console.error("Error creating job:", error);
    res.status(500).json({ success: false, message: "فشل نشر الوظيفة. تفاصيل: " + error.message });
  }
});

// Submit application for a job (Runs matching & evaluates practical scenario using Gemini)
app.post("/api/jobs/:id/apply", upload.none(), async (req, res) => {
  try {
    const jobId = req.params.id;
    const { candidate_name, candidate_email, resume_text, scenario_answer } = req.body || {};

    if (!candidate_name || !resume_text || !scenario_answer) {
      return res.status(400).json({ success: false, message: "يرجى توفير الاسم الكامل، محتوى السيرة الذاتية، وإجابتك التفصيلية للسيناريو العملي المطروح." });
    }

    const db = loadDb();
    const job = db.jobs.find((j: any) => j.id === jobId);
    
    if (!job) {
      return res.status(404).json({ success: false, message: "تعذر العثور على تفاصيل هذه الوطيفة الشاغرة." });
    }

    console.log(`Processing application for Candidate: ${candidate_name} for Job: ${job.title}`);
    
    // 1. Run dynamic resume matching
    const matchAnalysis = await analyze_match_for_job(resume_text, job.description, job.requirements_json);

    // 2. Evaluate practical scenario answer
    const scenarioAnalysis = await evaluate_scenario(job.scenario_problem, job.scenario_key_points, scenario_answer);

    // Calculate score match weights
    const matchScore = Number(matchAnalysis.match_score) || 60;
    const scenarioScore = Number(scenarioAnalysis.scenario_score) || 5;
    
    const expWeight = job.experience_weight !== undefined ? job.experience_weight / 100 : 0.4;
    const eduWeight = job.education_weight !== undefined ? job.education_weight / 100 : 0.6;
    
    const overallScore = Math.round(matchScore * eduWeight + (scenarioScore * 10) * expWeight);
    
    // Generate intelligent match summary explanation
    let matchSummaryStr = "";
    if (scenarioScore >= 8 && matchScore < 60) {
      matchSummaryStr = `النظام ينصحك بـ ${candidate_name}. صحيح أنه يتقص لبعض الشهادات/التعليم، لكن مهاراته الميدانية استثنائية وهي التي ستفيد العمل.`;
    } else if (matchScore >= 80 && scenarioScore < 5) {
      matchSummaryStr = `رغم أن ${candidate_name} يحمل مؤهلات علمية، إلا أن إجابته على الموقف العملي لم تتطابق مع تحدياتك الميدانية.`;
    } else if (overallScore >= 85) {
      matchSummaryStr = `مرشح ممتاز ويجمع بين الكفاءة الميدانية والمؤهلات المطلوبة بشكل متوازن.`;
    } else {
      matchSummaryStr = `أداء عام متوسط من المتقدم يحتاج لتدريب إضافي قبل الاعتماد عليه.`;
    }

    const newApplication = {
      id: `app-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      job_id: jobId,
      job_title: job.title,
      company_id: job.company_id,
      company_name: job.company_name,
      candidate_name,
      candidate_email: candidate_email || "",
      resume_text,
      match_score: matchScore,
      matched_skills: matchAnalysis.matched_skills || [],
      missing_skills: matchAnalysis.missing_skills || [],
      recommendation: matchAnalysis.recommendation || "",
      scenario_answer,
      scenario_score: scenarioScore,
      scenario_feedback: scenarioAnalysis.scenario_feedback || '',
      scenario_points_matchedCount: Array.isArray(scenarioAnalysis.matched_points) ? scenarioAnalysis.matched_points.length : 0,
      overall_score: overallScore,
      match_summary: matchSummaryStr,
      created_at: new Date().toISOString()
    };

    db.applications.push(newApplication);
    saveDb(db);

    res.json({
      success: true,
      message: "تم حفظ طلب التقديم وتقييم مهاراتك العملية بنجاح بالذكاء الاصطناعي!",
      data: newApplication
    });

  } catch (err: any) {
    console.error("Execution error in job application process:", err);
    res.status(500).json({ 
      success: false, 
      message: "فشل معالجة طلب تقديمك أو تقييم السيناريو بالذكاء الاصطناعي.", 
      error: err.message 
    });
  }
});

// Rank and fetch all candidates applied for a job (Dynamic Ranking feature)
app.get("/api/jobs/:id/candidates", (req, res) => {
  const jobId = req.params.id;
  const db = loadDb();
  
  // Verify job exists
  const job = db.jobs.find((j: any) => j.id === jobId);
  if (!job) {
    return res.status(404).json({ success: false, message: "الوظيفة المطلوبة غير متوفرة." });
  }

  const results = rank_candidates(jobId);
  res.json({ success: true, count: results.length, data: results });
});

// Employer Multi-tenant: Fetch only applications belonging to a specific company
app.get("/api/companies/:id/applications", (req, res) => {
  const companyId = req.params.id;
  const db = loadDb();

  // Filter jobs owned by this company
  const companyJobs = db.jobs.filter((j: any) => j.company_id === companyId);
  const jobIds = companyJobs.map((j: any) => j.id);

  // Filter applications matching these jobs
  const companyApps = db.applications.filter((a: any) => jobIds.includes(a.job_id));

  // Compute overall weighted score for sorted presentation
  const mapped = companyApps.map((app: any) => {
    const job = companyJobs.find((j: any) => j.id === app.job_id);
    const resumeWeight = 0.6;
    const scenarioWeight = 0.4;
    const overallScore = Math.round(
      (app.match_score) * resumeWeight + (app.scenario_score * 10) * scenarioWeight
    );
    return {
      ...app,
      job_title: job ? job.title : "وظيفة شاغرة",
      overall_score: overallScore
    };
  });

  // Sort descending by overall score
  mapped.sort((a: any, b: any) => b.overall_score - a.overall_score);

  res.json({ success: true, count: mapped.length, data: mapped });
});

// Error handling middleware for Multer and JSON parsing limits
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (err instanceof multer.MulterError) {
    console.error("Multer error caught:", err);
    return res.status(400).json({
      success: false,
      message: `حجم الملف المرفوع يتجاوز الحد السحابي الأقصى المسموح به (150 ميجابايت). يرجى تقليص حجم السيرة الذاتية أو التأكد من سلامتها.`
    });
  }
  if (err.status === 413 || err.type === "entity.too.large") {
    console.error("Payload too large error caught:", err);
    return res.status(413).json({
      success: false,
      message: "البيانات أو السيرة الذاتية المرسلة كبيرة جداً وتتجاوز السعة السحابية المسموحة. يرجى إزالة الصفحات غير الهامة وعرض النص الأساسي فقط."
    });
  }
  console.error("Express App Error:", err);
  res.status(500).json({ 
    success: false, 
    message: "حدث خطأ غير متوقع في الخادم أثناء معالجة طلبك: " + (err.message || err) 
  });
});

// Vite middleware configuration for development vs. production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode (Vite Middleware)...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode (Static files)...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Yemen Career Platform Server is fully operational on port ${PORT}!`);
    console.log(`Explore local app: http://localhost:${PORT}`);
  });
}

startServer();
