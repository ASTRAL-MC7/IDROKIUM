import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { questionsBank, getRandomExercises, getDailyChallengeQuestions } from "./src/questionsBank.js";
import { UserStats, Question } from "./src/types.js";

// Initialize Gemini SDK with telemetry header
const ai = process.env.GEMINI_API_KEY 
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    })
  : null;

const app = express();
const PORT = 3000;

app.use(express.json());

const dbPath = path.join(process.cwd(), "data_users.json");

// Local DB load/save logic
interface DbSchema {
  users: {
    [username: string]: {
      username: string;
      passwordHash: string; // simple credentials storage for app mock purposes
      iq: number;
      completedChallenges: string[];
      solvedCount: number;
      region: string;
    }
  }
}

const defaultDb: DbSchema = {
  users: {
    "shoh_bek": {
      username: "shoh_bek",
      passwordHash: "123",
      iq: 145,
      completedChallenges: [],
      solvedCount: 154,
      region: "Toshkent"
    },
    "dilnoza_n": {
      username: "dilnoza_n",
      passwordHash: "123",
      iq: 142,
      completedChallenges: [],
      solvedCount: 120,
      region: "Samarqand"
    },
    "temur_m": {
      username: "temur_m",
      passwordHash: "123",
      iq: 138,
      completedChallenges: [],
      solvedCount: 98,
      region: "Buxoro"
    }
  }
};

function loadDb(): DbSchema {
  try {
    if (fs.existsSync(dbPath)) {
      const data = fs.readFileSync(dbPath, "utf-8");
      return JSON.parse(data);
    }
  } catch (e) {
    console.error("DB Yuklashda xato:", e);
  }
  return defaultDb;
}

function saveDb(data: DbSchema) {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), "utf-8");
  } catch (e) {
    console.error("DB Saqlashda xato:", e);
  }
}

// Ensure database file is initialized at start
try {
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, JSON.stringify(defaultDb, null, 2), "utf-8");
  }
} catch (e) {
  console.error("Init DB xatosi:", e);
}

// Uzbek regions list for random assignment
const regions = ["Toshkent", "Samarqand", "Buxoro", "Andijon", "Farg'ona", "Namangan", "Xorazm", "Navoiy", "Jizzax", "Qashqadaryo", "Surxondaryo", "Qoraqalpog'iston"];

// --- API ROUTES ---

// 1. Auth: Login & Auto-Register
app.post("/api/auth/login", (req, res) => {
  const { username, password, region } = req.body;
  if (!username || !password) {
    return res.status(400).json({ success: false, message: "Foydalanuvchi nomi va parolni kiriting!" });
  }

  const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
  if (!cleanUsername || cleanUsername.length < 3) {
    return res.status(400).json({ success: false, message: "Yaroqsiz foydalanuvchi nomi! Kamida 3 ta belgi (a-z, 0-9, _)." });
  }

  const db = loadDb();
  const existingUser = db.users[cleanUsername];

  if (!existingUser) {
    // Register as new user
    const selectedRegion = region && regions.includes(region) ? region : regions[Math.floor(Math.random() * regions.length)];
    const newUser = {
      username: cleanUsername,
      passwordHash: password, // simple validation
      iq: 100, // standard baseline IQ
      completedChallenges: [],
      solvedCount: 0,
      region: selectedRegion
    };
    db.users[cleanUsername] = newUser;
    saveDb(db);
    return res.json({
      success: true,
      message: "Tizimda yangi ishtirokchi yaratildi va kirildi!",
      user: {
        username: cleanUsername,
        iq: newUser.iq,
        completedChallenges: newUser.completedChallenges,
        solvedCount: newUser.solvedCount,
        region: newUser.region
      }
    });
  } else {
    // Validate credentials
    if (existingUser.passwordHash !== password) {
      return res.status(401).json({ success: false, message: "Parol noto'g'ri! Boshqa foydalanuvchi nomini ishlating yoki parolni tekshiring." });
    }
    return res.json({
      success: true,
      message: "Tizimga muvaffaqiyatli kirildi!",
      user: {
        username: existingUser.username,
        iq: existingUser.iq,
        completedChallenges: existingUser.completedChallenges,
        solvedCount: existingUser.solvedCount,
        region: existingUser.region
      }
    });
  }
});

// 2. Leaderboard: Get top results and current user rank
app.post("/api/leaderboard", (req, res) => {
  const { username } = req.body;
  const db = loadDb();
  
  // Sort users by IQ decending, then solvedCount descending
  const sortedUsers = Object.values(db.users).sort((a, b) => {
    if (b.iq !== a.iq) return b.iq - a.iq;
    return b.solvedCount - a.solvedCount;
  });

  const top3 = sortedUsers.slice(0, 3).map((u, i) => ({
    username: u.username,
    iq: u.iq,
    rank: i + 1,
    completedChallenges: u.completedChallenges,
    solvedCount: u.solvedCount,
    region: u.region
  }));

  let userRank = -1;
  let userIQ = 100;
  if (username) {
    const cleanUsername = username.trim().toLowerCase();
    userRank = sortedUsers.findIndex(u => u.username === cleanUsername) + 1;
    if (db.users[cleanUsername]) {
      userIQ = db.users[cleanUsername].iq;
    }
  }

  res.json({
    top3,
    userRank,
    userIQ,
    totalUsers: sortedUsers.length
  });
});

// 3. Update IQ points & challenge completion
app.post("/api/user/update-iq", (req, res) => {
  const { username, iqDelta, solvedCountDelta, dailyCompletedDate } = req.body;
  if (!username) {
    return res.status(400).json({ success: false, message: "Foydalanuvchi nomi kiritilmadi!" });
  }

  const cleanUsername = username.trim().toLowerCase();
  const db = loadDb();
  const user = db.users[cleanUsername];

  if (!user) {
    return res.status(404).json({ success: false, message: "Foydalanuvchi topilmadi!" });
  }

  // Update logic: Adaptive bounds (Min: 50, Max: 200)
  if (iqDelta) {
    user.iq = Math.max(50, Math.min(200, user.iq + iqDelta));
  }
  if (solvedCountDelta) {
    user.solvedCount += solvedCountDelta;
  }
  if (dailyCompletedDate && !user.completedChallenges.includes(dailyCompletedDate)) {
    user.completedChallenges.push(dailyCompletedDate);
  }

  db.users[cleanUsername] = user;
  saveDb(db);

  res.json({
    success: true,
    user: {
      username: user.username,
      iq: user.iq,
      completedChallenges: user.completedChallenges,
      solvedCount: user.solvedCount,
      region: user.region
    }
  });
});

// 4. API endpoint to dynamically generate 5 unique Uzbek questions using Gemini if API_KEY is set
app.post("/api/quiz/generate", async (req, res) => {
  const { iq, category } = req.body;
  const targetIQ = typeof iq === 'number' ? iq : 100;

  // If Gemini SDK is available, call it to fetch dynamic intelligent questions
  if (ai && process.env.GEMINI_API_KEY) {
    try {
      console.log(`Gemini orqali savollar yuklanmoqda... IQ: ${targetIQ}, Toifa: ${category || "Barchasi"}`);
      const categoryPrompt = category 
        ? `Aynan '${category}' turi yoki unga juda yaqin (matematika, diqqat, eslab qolish, yoki o'zbek tili so'z tahlili) mantiqiy savollar tuzing.`
        : "5 ta toifadan har biriga mos (mathematics, memory, attention, visual, verbal) bittadan savol tuzing.";

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Quyidagi ma'lumotlar asosida IDROKIUM o'zbek intellektual o'yini uchun 5 ta mutlaqo yangi va noyob mantiqiy savol yarating.
Foydalanuvchining hozirgi IQ darajasi: ${targetIQ}. Qiyinchilik darajasini shunga moslang (agar 120 dan yuqori bo'lsa murakkabroq, 100 dan kam bo'lsa osonroq).
${categoryPrompt}

Savollar o'zbek ismlari va O'zbekiston madaniyatiga, yoki sof mantiqiy masalalarga asoslangan bo'lishi kerak.
Har bir savolning turi quyidagilardan biri bo'lishi shart:
- mathematics (matematika, arifmetika)
- memory (diqqat bilan matndagi yoki raqamdagi narsani eslab qolish testi)
- attention (ayyorona mantiqiy makkorlik, qiyoslash)
- visual (geometrik burchaklar, fazoviy tahlillar tasviri)
- verbal (anagrammalar, so'z zanjirlari, sinonim/antonim o'yinlari)

Siz FAQAT va FAQAT quyidagi JSON sxemasiga muvofiq massiv qaytarishingiz shart. Hech qanday markdown prefiks yoki so'z qo'shmang.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING, description: "Noyob identifikator (masalan: gemini_1)" },
                questionText: { type: Type.STRING, description: "Savolning o'zbek tilidagi matni" },
                type: { type: Type.STRING, description: "Turi: mathematics, memory, attention, visual, verbal" },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "To'rtta (4 ta) turli xil o'zbekcha variantlar"
                },
                correctAnswerIndex: { type: Type.INTEGER, description: "To'g'ri variantning 0 ga asoslangan indeksi (0, 1, 2 yoki 3)" },
                points: { type: Type.INTEGER, description: "Mantiqan ball mukofoti: oson=3-4 ball, o'rta=5-6 ball, qiyin=7-8 ball" },
                difficulty: { type: Type.STRING, description: "ez (oson), medium (o'rta) yoki hard (qiyin)" },
                explanation: { type: Type.STRING, description: "Yechim va to'g'ri javob sababi tushuntirilishi (o'zbek tilida, professional ohangda)" }
              },
              required: ["id", "questionText", "type", "options", "correctAnswerIndex", "points", "difficulty", "explanation"]
            }
          }
        }
      });

      const text = response.text;
      if (text) {
        const parsedQuestions = JSON.parse(text.trim());
        if (Array.isArray(parsedQuestions) && parsedQuestions.length > 0) {
          console.log(`Gemini muvaffaqiyatli 5 ta savol tuzdi.`);
          return res.json({ success: true, questions: parsedQuestions, source: "gemini" });
        }
      }
    } catch (e) {
      console.error("Gemini API orqali savol tuzishda xato, bankka o'tilmoqda:", e);
    }
  }

  // Fallback: local questions Bank
  console.log("Mahalliy savollar bankidan foydalanilmoqda.");
  const localQuestions = getRandomExercises(5);
  res.json({ success: true, questions: localQuestions, source: "local_cache" });
});

// 5. Daily Challenge questions
app.get("/api/quiz/daily", (req, res) => {
  const dailyQuestions = getDailyChallengeQuestions();
  res.json({ success: true, questions: dailyQuestions });
});


// Start server wrapping Vite inside development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
