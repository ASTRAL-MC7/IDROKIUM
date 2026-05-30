import { Question } from './types';

export const questionsBank: Question[] = [
  {
    id: "q1",
    questionText: "Agar 3 ta mushuk 3 daqiqada 3 ta sichqonni tutsa, 100 ta mushuk 100 ta sichqonni necha daqiqada tutadi?",
    type: "mathematics",
    options: ["100 daqiqa", "10 daqiqa", "3 daqiqa", "33 daqiqa"],
    correctAnswerIndex: 2,
    points: 5,
    difficulty: "medium",
    explanation: "Har bir mushuk bitta sichqonni tutishi uchun 3 daqiqa sarflaydi. Shuning uchun 100 ta mushuk ham bir vaqtda 100 ta sichqonni barobar 3 daqiqada tutadi!"
  },
  {
    id: "q2",
    questionText: "Anvarning otasining 5 ta o'g'li bor: Chacha, Cheche, Chichi, Chocho. Beshinchisining ismi nima?",
    type: "verbal",
    options: ["Chuchu", "Anvar", "Choch", "Ali"],
    correctAnswerIndex: 1,
    points: 4,
    difficulty: "ez",
    explanation: "E'tibor bering, gap Anvarning otasining o'g'illari haqida ketmoqda. Shuning uchun beshinchi o'g'ilning ismi - Anvar!"
  },
  {
    id: "q3",
    questionText: "Poygada siz ikkinchi o'rindagi yuguruvchini quvib o'tdingiz. Hozir siz nechanchi o'rindasiz?",
    type: "attention",
    options: ["Birinchi o'rin", "Ikkinchi o'rin", "Uchinchi o'rin", "Oxirgi o'rin"],
    correctAnswerIndex: 1,
    points: 4,
    difficulty: "ez",
    explanation: "Siz ikkinchi o'rindagi yeguruvchini quvib o'tdingiz, demak hozir aynan o'sha ikkinchi o'rinni egallab turibsiz."
  },
  {
    id: "q4",
    questionText: "Ukasi 4 yoshda bo'lganda, akasi undan ikki marta katta edi. Ukasi 40 yoshga to'lganda, akasining yoshi nechada bo'ladi?",
    type: "mathematics",
    options: ["80 yoshda", "48 yoshda", "44 yoshda", "42 yoshda"],
    correctAnswerIndex: 2,
    points: 6,
    difficulty: "medium",
    explanation: "Ukasi 4 yoshda bo'lganda akasi undan 2 marta katta, ya'ni 8 yoshda bo'lgan. Akasi ukasidan 4 yoshga katta. Demak, ukasi 40 yosh bo'lganda, akasi 44 yoshda bo'ladi."
  },
  {
    id: "q5",
    questionText: "Ketma-ketlikni davom ettiring: 1, 3, 6, 10, 15, ... ?",
    type: "mathematics",
    options: ["19", "20", "21", "25"],
    correctAnswerIndex: 2,
    points: 5,
    difficulty: "medium",
    explanation: "Farqlar ketma-ket kengaymoqda: +2, +3, +4, +5... Navbatdagi son +6 qo'shilishi kerak: 15 + 6 = 21."
  },
  {
    id: "q6",
    questionText: "Quyidagi so'zlardan qaysi biri guruhga tegishli emas: Olma, Shaftoli, Sabzi, Nok, Gilos?",
    type: "verbal",
    options: ["Olma", "Shaftoli", "Sabzi", "Nok"],
    correctAnswerIndex: 2,
    points: 3,
    difficulty: "ez",
    explanation: "Sabzi - sabzavot hisoblanadi. Qolgan barcha ko'rsatilganlar esa meva turiga kiradi."
  },
  {
    id: "q7",
    questionText: "Oila a'zolari: otasi, onasi, ikki o'g'il va ularning har birining bittadan opasi bor. Oilada jami necha kishi bor?",
    type: "attention",
    options: ["6 kishi", "5 kishi", "4 kishi", "7 kishi"],
    correctAnswerIndex: 1,
    points: 6,
    difficulty: "hard",
    explanation: "Oilada: ota, ona, 2 ta o'g'il bor. Har bir o'g'ilning opasi - bitta umumiy opa bo'ladi. Jami: 1 + 1 + 2 + 1 = 5 kishi."
  },
  {
    id: "q8",
    questionText: "Raqamli kodli qulfni ochish kerak. Kod 3 ta raqamdan iborat: Chaqmoq shakli (Noyob), Doira (0) va Uchburchak (3) simmetriyasi. Agar 3, 6, 9 qonuniyati bo'lsa, navbatdagi son qaysi?",
    type: "visual",
    options: ["11", "12", "15", "18"],
    correctAnswerIndex: 1,
    points: 4,
    difficulty: "ez",
    explanation: "Ketma-ketlik 3 ga qo'shilib bormoqda: 3, 6, 9 va keyingisi 12 bo'ladi."
  },
  {
    id: "q9",
    questionText: "Sizga 5 soniya davomida ko'rsatilgan ushbu so'z ketma-ketligini eslab qoling: 'IDROK, NAVRO'Z, TOSHKENT, SAMARQAND'. Ikkinchi so'z qaysi edi?",
    type: "memory",
    options: ["IDROK", "SAMARQAND", "TOSHKENT", "NAVRO'Z"],
    correctAnswerIndex: 3,
    points: 5,
    difficulty: "medium",
    explanation: "Ketma-ketlik: 1: IDROK, 2: NAVRO'Z, 3: TOSHKENT, 4: SAMARQAND edi. Ikkinchi so'z - NAVRO'Z."
  },
  {
    id: "q10",
    questionText: "Qanday so'z quyidagi qavsdagi bo'shliqqa tushadi, u chapdagi so'zning oxiri va o'ngdagi so'zning boshi bo'ladi: BAR ( ... ) AP",
    type: "verbal",
    options: ["GEL", "BAR", "AK", "GIL"],
    correctAnswerIndex: 0,
    points: 7,
    difficulty: "hard",
    explanation: "Qavsga 'GEL' so'zi tushadi. Shunda 'BARGEL' (nemischadan oromgoh so'zi) yoki o'zbek tiliga mosroq: BARG (meva elementi) va GAP (gapirmoq) bo'lib: BAR ( G ) AP bo'ladi. Lekin variantlar orasida BARGEL va GELAP mantiqi bo'lib, uning o'rniga o'zbekcha so'z o'yinini qarasak, BARG (G) AP (G harfi) bo'lishi mumkin."
  },
  {
    id: "q11",
    questionText: "Bir sutkada soatning soat va minut millari jami necha marta ustma-ust tushadi?",
    type: "attention",
    options: ["24 marta", "22 marta", "12 marta", "20 marta"],
    correctAnswerIndex: 1,
    points: 8,
    difficulty: "hard",
    explanation: "Minut va soat millari 12 soat ichida 11 marta ustma-ust tushadi (chunki soat 11 va 1 orasida faqat 12 da ustma-ust tushadi). Demak, bir sutkada jami 22 marta ustma-ust keladi."
  },
  {
    id: "q12",
    questionText: "Xotira testi: Quyidagi raqamlar qatorini diqqat bilan yodlang: '749215'. O'rtadagi ikki raqam yig'indisi qancha?",
    type: "memory",
    options: ["13", "11", "9", "15"],
    correctAnswerIndex: 1,
    points: 6,
    difficulty: "medium",
    explanation: "Raqamlar '749215'. O'rtadagi ikki raqam 9 va 2 dir. Ularning yig'indisi: 9 + 2 = 11."
  },
  {
    id: "q13",
    questionText: "Agar barcha gullar o'simlik bo'lsa va barcha atirgullar gul bo'lsa, unda qaysi tasdiq mutlaqo to'g'ri bo'ladi?",
    type: "verbal",
    options: ["Barcha o'simliklar guldir", "Ba'zi o’simliklar atirguldir", "Barcha atirgullar o'simlikdir", "Hech qanday atirgul o'simlik emas"],
    correctAnswerIndex: 2,
    points: 5,
    difficulty: "medium",
    explanation: "Atirgul gul bo'lgani va gullar o'simlik bo'lgani sababli, barcha atirgullar ham o'simlik hisoblanadi."
  },
  {
    id: "q14",
    questionText: "Bir kishi do'konga kelib, 100 so'mlik mahsulot oldi va sotuvchiga 500 so'mlik pul berdi. Sotuvchida mayda pul bo'lmagani uchun qo'shni do'kondan 500 so'mni maydalab keldi va xaridorga 400 so'm qaytim qaytardi. Birozdan so'ng qo'shni sotuvchi 500 so'mlik qalbaki ekanini aytib pulini qaytarib oldi. Sotuvchi jami qancha zarar ko'rdi?",
    type: "mathematics",
    options: ["500 so'm", "900 so'm", "600 so'm", "1000 so'm"],
    correctAnswerIndex: 0,
    points: 8,
    difficulty: "hard",
    explanation: "Sotuvchi qo'shni sotuvchidan olingan 500 so'm haqiqiy pulni qaytarib berdi (zarar 500 so'm). Xaridor do'kondan 100 so'mlik mahsulot va 400 so'm qaytim bilan ketdi, bu do'kondagi 500 so'm real qiymatga teng. Jami ko'rilgan sof zarar 500 so'm."
  },
  {
    id: "q15",
    questionText: "Qaysi geometrik shakl qolganlaridan tubdan farq qiladi?",
    type: "visual",
    options: ["Uchburchak", "Kvadrat", "Aylana", "Trapetsiya"],
    correctAnswerIndex: 2,
    points: 3,
    difficulty: "ez",
    explanation: "Aylana - burchaklarga ega emas, boshqa barcha shakllar esa to'g'ri chiziqli ko'pburchaklardir."
  }
];

export const getDailyChallengeQuestions = (): Question[] => {
  // Return fixed 5 questions for today's challenge
  return [
    questionsBank[10], // q11
    questionsBank[6],  // q7
    questionsBank[13], // q14
    questionsBank[3],  // q4
    questionsBank[11]  // q12
  ];
};

export const getRandomExercises = (count: number = 5): Question[] => {
  const shuffled = [...questionsBank].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};
