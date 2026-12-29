import type { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/server/password";
import { TGPSC_SOURCE, TG_GS, UPSC_CSAT, UPSC_GS1, UPSC_SOURCE, type Section } from "./full-syllabus";
import { BANK, EXTRA_TRANSLATIONS } from "./question-bank";
import { ARTICLE_TITLES, SUMMARIES } from "./topic-translations";

/**
 * DEMO DATA. "reviewed" here means reviewed for this demo dataset only.
 * A subject expert must check it against the official notices before real use.
 */

export const DEMO_PASSWORD = "demo-pass-123";
export const DEMO_USERS = [
  { email: "asha@demo.testnova.local", name: "Asha (demo)" },
  { email: "ravi@demo.testnova.local", name: "Ravi (demo)" },
];

type NodeSeed = {
  id: string;
  kind?: "official_heading" | "editorial_topic";
  en: string;
  te?: string;
  hi?: string;
  aliases?: string[];
  summary?: string;
  minutes?: number;
};

const article = (
  prefix: string,
  num: string,
  title: string,
  summary: string,
  aliases: string[] = [],
  minutes = 25,
): NodeSeed => ({
  id: `${prefix}.fr.art${num.toLowerCase()}`,
  en: `Article ${num}: ${title}`,
  te: `అధికరణ ${num}: ${ARTICLE_TITLES[num][0]}`,
  hi: `अनुच्छेद ${num}: ${ARTICLE_TITLES[num][1]}`,
  aliases: [`Art ${num}`, `Art. ${num}`, ...aliases],
  summary,
  minutes,
});

const ART = {
  a14: (p: string) =>
    article(p, "14", "Equality before law", "The State shall not deny any person equality before the law or the equal protection of the laws within the territory of India. It permits reasonable classification but not arbitrary treatment.", ["equal protection", "reasonable classification"]),
  a16: (p: string) =>
    article(p, "16", "Equality of opportunity in public employment", "Guarantees equality of opportunity in public employment, while allowing reservation provisions for backward classes and certain residence requirements made by Parliament.", ["reservation"]),
  a19: (p: string) =>
    article(p, "19", "Six freedoms", "Protects six freedoms of citizens: speech and expression, peaceful assembly, association, movement, residence, and profession. Each can be limited by reasonable restrictions on the grounds listed in clauses (2) to (6).", ["freedom of speech", "freedom of expression", "reasonable restrictions", "press freedom"], 30),
  a21: (p: string) =>
    article(p, "21", "Life and personal liberty", "No person shall be deprived of life or personal liberty except according to procedure established by law. Courts have read many rights into it, including privacy and dignity.", ["right to privacy", "due process"], 30),
  a32: (p: string) =>
    article(p, "32", "Constitutional remedies", "Lets a person move the Supreme Court directly to enforce fundamental rights. The Court can issue writs such as habeas corpus and mandamus.", ["writs", "habeas corpus", "mandamus", "రిట్లు", "रिट"], 30),
};

const UPSC_NODES: NodeSeed[] = [
  { id: "upsc.polity", kind: "official_heading", en: "Indian Polity and Governance", te: "భారత రాజ్యవ్యవస్థ మరియు పాలన", hi: "भारतीय राज्यतंत्र और शासन", aliases: ["polity"] },
  { id: "upsc.fr", en: "Fundamental Rights (Part III)", te: "ప్రాథమిక హక్కులు", hi: "मौलिक अधिकार", aliases: ["FR", "Part III"] },
  { id: "upsc.fr.equality", en: "Right to equality", te: "సమానత్వ హక్కు", hi: "समानता का अधिकार" },
  { id: "upsc.fr.freedom", en: "Right to freedom", te: "స్వేచ్ఛా హక్కు", hi: "स्वतंत्रता का अधिकार" },
  { id: "upsc.fr.exploitation", en: "Right against exploitation", te: "దోపిడీకి వ్యతిరేక హక్కు", hi: "शोषण के विरुद्ध अधिकार" },
  { id: "upsc.fr.religion", en: "Right to freedom of religion", te: "మత స్వేచ్ఛా హక్కు", hi: "धार्मिक स्वतंत्रता का अधिकार" },
  { id: "upsc.fr.culture", en: "Cultural and educational rights", te: "సాంస్కృతిక, విద్యా హక్కులు", hi: "सांस्कृतिक और शैक्षिक अधिकार" },
  { id: "upsc.fr.remedies", en: "Right to constitutional remedies", te: "రాజ్యాంగ పరిహారాల హక్కు", hi: "संवैधानिक उपचारों का अधिकार" },
  ART.a14("upsc"),
  article("upsc", "15", "Prohibition of discrimination", "Bars the State from discriminating on grounds only of religion, race, caste, sex or place of birth, and allows special provisions for women, children and disadvantaged groups."),
  ART.a16("upsc"),
  article("upsc", "17", "Abolition of untouchability", "Abolishes untouchability and forbids its practice in any form.", ["untouchability"], 15),
  article("upsc", "18", "Abolition of titles", "Prevents the State from conferring titles other than military or academic distinctions.", ["titles"], 15),
  ART.a19("upsc"),
  article("upsc", "20", "Protection in respect of conviction", "Protects against retrospective criminal law, double jeopardy and self-incrimination.", ["double jeopardy", "self-incrimination"]),
  ART.a21("upsc"),
  article("upsc", "21A", "Right to education", "The State shall provide free and compulsory education to all children aged six to fourteen years. Inserted by the 86th Amendment.", ["RTE", "86th amendment"], 20),
  article("upsc", "22", "Protection against arrest and detention", "Provides safeguards on arrest and sets limits on preventive detention.", ["preventive detention"]),
  article("upsc", "23", "Prohibition of trafficking and forced labour", "Prohibits traffic in human beings, begar and other forms of forced labour.", ["begar"], 15),
  article("upsc", "24", "Prohibition of child labour in hazardous work", "Bars employment of children below fourteen years in factories, mines or other hazardous work.", ["child labour"], 15),
  { id: "upsc.fr.art25-28", en: "Articles 25 to 28: Freedom of religion", te: "అధికరణలు 25 నుండి 28: మత స్వేచ్ఛ", hi: "अनुच्छेद 25 से 28: धर्म की स्वतंत्रता", aliases: ["Article 25", "secularism"], summary: "Covers freedom of conscience, management of religious affairs, taxes for promoting a religion, and religious instruction in educational institutions." },
  { id: "upsc.fr.religious-freedom", en: "Freedom of religion (Articles 25 to 28)", te: "మత స్వేచ్ఛ (అధికరణలు 25 నుండి 28)", hi: "धर्म की स्वतंत्रता (अनुच्छेद 25 से 28)", aliases: ["Article 25", "secularism"], summary: "Covers freedom of conscience, management of religious affairs, taxes for promoting a religion, and religious instruction in educational institutions." },
  { id: "upsc.fr.art29-30", en: "Articles 29 and 30: Minority and cultural rights", te: "అధికరణలు 29, 30: మైనారిటీ, సాంస్కృతిక హక్కులు", hi: "अनुच्छेद 29 और 30: अल्पसंख्यक और सांस्कृतिक अधिकार", aliases: ["minority rights"], summary: "Protects distinct language, script and culture, and the right of minorities to run educational institutions." },
  article("upsc", "29", "Protection of interests of minorities", "Protects any section of citizens with a distinct language, script or culture.", ["minority rights"], 15),
  article("upsc", "30", "Minority educational institutions", "Gives religious and linguistic minorities the right to establish and administer educational institutions.", ["minority rights"], 15),
  ART.a32("upsc"),
  { id: "upsc.rights-issues", en: "Rights issues in current debates", te: "ప్రస్తుత చర్చల్లో హక్కుల అంశాలు", hi: "वर्तमान बहसों में अधिकार संबंधी मुद्दे", aliases: ["rights issues"], summary: "Placeholder topic. Its scope has not been reviewed yet, so it is left out of completion counts." },
];

const UPSC_EXTRA_NODES: NodeSeed[] = [
  { id: "upsc.history", kind: "official_heading", en: "History of India and Indian National Movement", te: "భారత చరిత్ర మరియు భారత జాతీయోద్యమం", hi: "भारत का इतिहास और भारतीय राष्ट्रीय आंदोलन", aliases: ["history", "national movement"] },
  { id: "upsc.hist.indus", en: "Indus Valley Civilization", te: "సింధూ లోయ నాగరికత", hi: "सिंधु घाटी सभ्यता", aliases: ["harappa", "IVC"], summary: "Urban planning, trade, seals, and crafts of Harappa, Mohenjo-daro, Dholavira, and Lothal.", minutes: 25 },
  { id: "upsc.hist.1857", en: "Revolt of 1857 and its aftermath", te: "1857 తిరుగుబాటు మరియు దాని పరిణామాలు", hi: "1857 का विद्रोह और उसके परिणाम", aliases: ["1857", "first war of independence"], summary: "Causes, major centres, leaders, and the Government of India Act 1858.", minutes: 25 },
  { id: "upsc.economy", kind: "official_heading", en: "Economic and Social Development", te: "ఆర్థిక మరియు సామాజిక అభివృద్ధి", hi: "आर्थिक और सामाजिक विकास", aliases: ["economy"] },
  { id: "upsc.econ.rbi", en: "Monetary policy and the Reserve Bank of India", te: "ద్రవ్య విధానం మరియు భారతీయ రిజర్వ్ బ్యాంక్", hi: "मौद्रिक नीति और भारतीय रिज़र्व बैंक", aliases: ["RBI", "repo rate", "MPC"], summary: "Instruments of monetary policy such as repo rate, CRR, SLR, and the Monetary Policy Committee.", minutes: 25 },
  { id: "upsc.env", kind: "official_heading", en: "Environmental Ecology, Biodiversity and Climate Change", te: "పర్యావరణ శాస్త్రం, జీవవైవిధ్యం మరియు వాతావరణ మార్పు", hi: "पर्यावरणीय पारिस्थितिकी, जैव विविधता और जलवायु परिवर्तन", aliases: ["environment", "ecology"] },
  { id: "upsc.env.ramsar", en: "Wetlands and Ramsar Convention", te: "చిత్తడి నేలలు మరియు రామ్సర్ ఒప్పందం", hi: "आर्द्रभूमि और रामसर कन्वेंशन", aliases: ["ramsar", "wetlands"], summary: "International treaty for the conservation and wise use of wetlands and Ramsar sites in India.", minutes: 20 },
];

const UPSC_CSAT_NODES: NodeSeed[] = [
  { id: "upsc.csat.comp", kind: "official_heading", en: "Comprehension", te: "అవగాహన (కాంప్రహెన్షన్)", hi: "बोधगम्यता (कॉम्प्रिहेंशन)", aliases: ["reading comprehension"] },
  { id: "upsc.csat.comp.inference", en: "Logical inference and assumption passages", te: "తార్కిక అనుమితి మరియు ఊహలు", hi: "तार्किक निष्कर्ष और पूर्वधारणाएं", summary: "Identifying the main idea, corollary, and implicit assumptions in short passages.", minutes: 25 },
  { id: "upsc.csat.reason", kind: "official_heading", en: "Logical Reasoning and Analytical Ability", te: "తార్కిక విశ్లేషణ సామర్థ్యం", hi: "तार्किक कौशल एवं विश्लेषणात्मक क्षमता", aliases: ["reasoning"] },
  { id: "upsc.csat.reason.syllogism", en: "Syllogisms and seating arrangement", te: "సిలోజిజం మరియు సీటింగ్ అమరిక", hi: "न्याय निगमन और बैठक व्यवस्था", summary: "Deductive reasoning with statements, conclusions, and linear or circular arrangements.", minutes: 25 },
  { id: "upsc.csat.num", kind: "official_heading", en: "Basic Numeracy (Class X level)", te: "ప్రాథమిక సంఖ్యాశాస్త్రం", hi: "आधारभूत संख्यनन", aliases: ["maths", "numeracy"] },
  { id: "upsc.csat.num.percent", en: "Percentages, ratios and averages", te: "శాతాలు, నిష్పత్తులు మరియు సగటులు", hi: "प्रतिशत, अनुपात और औसत", summary: "Core arithmetic calculations and data interpretation up to Class X level.", minutes: 25 },
];

const TG_NODES: NodeSeed[] = [
  { id: "tg.polity", kind: "official_heading", en: "Indian Constitution and Polity", te: "భారత రాజ్యాంగం మరియు రాజకీయ వ్యవస్థ", hi: "भारतीय संविधान और राजव्यवस्था", aliases: ["polity"] },
  { id: "tg.fr", en: "Fundamental Rights (Part III)", te: "ప్రాథమిక హక్కులు", hi: "मौलिक अधिकार", aliases: ["FR", "Part III"] },
  { id: "tg.state", en: "Provisions specific to Telangana", te: "తెలంగాణకు ప్రత్యేక నిబంధనలు", hi: "तेलंगाना से संबंधित विशेष प्रावधान" },
  ART.a14("tg"),
  ART.a16("tg"),
  ART.a19("tg"),
  ART.a21("tg"),
  ART.a32("tg"),
  { id: "tg.state.art371d", en: "Article 371D: Special provisions for Andhra Pradesh and Telangana", te: "అధికరణ 371D: ఆంధ్రప్రదేశ్, తెలంగాణకు ప్రత్యేక నిబంధనలు", hi: "अनुच्छेद 371D: आंध्र प्रदेश और तेलंगाना के लिए विशेष प्रावधान", aliases: ["Art 371D", "local cadre"], summary: "Allows the President to provide for equitable opportunities in public employment and education across different parts of the State, including local cadres.", minutes: 30 },
  { id: "tg.hist.kakatiya", en: "Kakatiya dynasty and administration", te: "కాకతీయ వంశం మరియు పరిపాలన", hi: "काकतीय वंश और प्रशासन", aliases: ["kakatiya", "nayankara"], summary: "Polity, irrigation tanks, Nayankara system, and architecture under the Kakatiyas.", minutes: 25 },
  { id: "tg.hist.movement", en: "Telangana statehood movement (1948–2014)", te: "తెలంగాణ రాష్ట్ర ఉద్యమం (1948–2014)", hi: "तेलंगाना राज्य आंदोलन (1948–2014)", aliases: ["statehood", "AP Reorganisation Act"], summary: "Key phases of the Telangana movement leading to the Andhra Pradesh Reorganisation Act, 2014.", minutes: 30 },
];

type Place = [id: string, parent: string | null, status?: "unreviewed", officialRef?: string];

const sectionNodes = (sections: Section[]): NodeSeed[] =>
  sections.flatMap((s) => [
    ...(s.heading ? [{ id: s.id, kind: "official_heading" as const, en: s.heading.en, te: s.heading.te, hi: s.heading.hi }] : []),
    ...s.topics.map(([id, en, te, hi]) => ({ id, en, te, hi })),
  ]);
const sectionPlaces = (sections: Section[]): Place[] =>
  sections.flatMap((s) => [
    ...(s.heading ? [[s.id, null, undefined, s.heading.ref] as Place] : []),
    ...s.topics.map(([id]) => [id, s.id, "unreviewed"] as Place),
  ]);

const UPSC_REF = 'Prelims, General Studies Paper I: "Indian Polity and Governance - Constitution, Political System, Panchayati Raj, Public Policy, Rights Issues, etc."';
const E = "upsc.fr.equality", F = "upsc.fr.freedom", X = "upsc.fr.exploitation", C = "upsc.fr.culture";

const UPSC_COMMON: Place[] = [
  ["upsc.polity", null, undefined, UPSC_REF],
  ["upsc.fr", "upsc.polity"],
  [E, "upsc.fr"],
  ["upsc.fr.art14", E], ["upsc.fr.art15", E], ["upsc.fr.art16", E], ["upsc.fr.art17", E], ["upsc.fr.art18", E],
  [F, "upsc.fr"],
  ["upsc.fr.art19", F], ["upsc.fr.art20", F], ["upsc.fr.art21", F], ["upsc.fr.art22", F],
  [X, "upsc.fr"],
  ["upsc.fr.art23", X], ["upsc.fr.art24", X],
  ["upsc.fr.religion", "upsc.fr"],
  [C, "upsc.fr"],
  ["upsc.fr.remedies", "upsc.fr"],
  ["upsc.fr.art32", "upsc.fr.remedies"],
  ["upsc.rights-issues", "upsc.polity", "unreviewed"],
  ["upsc.history", null, undefined, 'Prelims, General Studies Paper I: "History of India and Indian National Movement"'],
  ["upsc.hist.indus", "upsc.history"],
  ["upsc.hist.1857", "upsc.history"],
  ["upsc.economy", null, undefined, 'Prelims, General Studies Paper I: "Economic and Social Development"'],
  ["upsc.econ.rbi", "upsc.economy"],
  ["upsc.env", null, undefined, 'Prelims, General Studies Paper I: "General issues on Environmental ecology, Bio-diversity and Climate Change"'],
  ["upsc.env.ramsar", "upsc.env"],
  ...sectionPlaces(UPSC_GS1),
];


const VERSIONS: { id: string; paperId: string; label: string; sequence: number; isCurrent: boolean; sourceTitle: string; sourceUrl: string; places: Place[] }[] = [
  {
    id: "upsc-gs1-v1", paperId: "upsc-pre-gs1", label: "Demo version 1", sequence: 1, isCurrent: false,
    ...UPSC_SOURCE,
    places: [...UPSC_COMMON, ["upsc.fr.art21a", F], ["upsc.fr.art25-28", "upsc.fr.religion"], ["upsc.fr.art29-30", C]],
  },
  {
    // Synthetic change set: one move, one reviewed ID change, one unresolved split.
    id: "upsc-gs1-v2", paperId: "upsc-pre-gs1", label: "Demo version 2", sequence: 2, isCurrent: true,
    ...UPSC_SOURCE,
    places: [...UPSC_COMMON, ["upsc.fr.art21a", C], ["upsc.fr.religious-freedom", "upsc.fr.religion"], ["upsc.fr.art29", C], ["upsc.fr.art30", C]],
  },
  {
    id: "upsc-csat-v1", paperId: "upsc-pre-csat", label: "Demo version 1", sequence: 1, isCurrent: true,
    ...UPSC_SOURCE,
    places: [
      ["upsc.csat.comp", null, undefined, 'Prelims, General Studies Paper II: "Comprehension"'],
      ["upsc.csat.comp.inference", "upsc.csat.comp"],
      ["upsc.csat.reason", null, undefined, 'Prelims, General Studies Paper II: "Logical reasoning and analytical ability"'],
      ["upsc.csat.reason.syllogism", "upsc.csat.reason"],
      ["upsc.csat.num", null, undefined, 'Prelims, General Studies Paper II: "Basic numeracy (numbers and their relations, orders of magnitude, etc. - Class X level)"'],
      ["upsc.csat.num.percent", "upsc.csat.num"],
      ...sectionPlaces(UPSC_CSAT),
    ],
  },
  {
    id: "tg-gs-v1", paperId: "tg-g1-pre-gs", label: "Demo version 1", sequence: 1, isCurrent: true,
    ...TGPSC_SOURCE,
    places: [
      ["tg.polity", null, undefined, 'Preliminary Test, General Studies and Mental Ability: "Indian Constitution and Polity"'],
      ["tg.fr", "tg.polity"],
      ["tg.fr.art14", "tg.fr"], ["tg.fr.art16", "tg.fr"], ["tg.fr.art19", "tg.fr"], ["tg.fr.art21", "tg.fr"], ["tg.fr.art32", "tg.fr"],
      ["tg.state", "tg.polity"],
      ["tg.state.art371d", "tg.state"],
      ...sectionPlaces(TG_GS),
      ["tg.hist.kakatiya", "tg.society"],
      ["tg.hist.movement", "tg.society"],
    ],
  },
];

const MAPPINGS = [
  { id: "m-religion", versionId: "upsc-gs1-v2", fromNodeId: "upsc.fr.art25-28", toNodeId: "upsc.fr.religious-freedom", reviewStatus: "reviewed", note: "Same scope under a new ID." },
  { id: "m-29", versionId: "upsc-gs1-v2", fromNodeId: "upsc.fr.art29-30", toNodeId: "upsc.fr.art29", reviewStatus: "unresolved", note: "One topic was split into two. A reviewer has not confirmed how earlier progress carries over." },
  { id: "m-30", versionId: "upsc-gs1-v2", fromNodeId: "upsc.fr.art29-30", toNodeId: "upsc.fr.art30", reviewStatus: "unresolved", note: "One topic was split into two. A reviewer has not confirmed how earlier progress carries over." },
];

/** "reviewed" is for the demo only. The same constitutional article is the same topic in both exams. */
const EXAM_MAPPINGS: [a: string, b: string, relation: "shared" | "adaptation", status: "reviewed" | "unreviewed"][] = [
  ...["art14", "art16", "art19", "art21", "art32"].map((a) => [`upsc.fr.${a}`, `tg.fr.${a}`, "shared", "reviewed"] as [string, string, "shared", "reviewed"]),
  ["upsc.pol.making", "tg.pol.making", "shared", "unreviewed"],
  ["upsc.pol.judiciary", "tg.pol.judiciary", "shared", "unreviewed"],
  ["upsc.pol.local", "tg.pol.local", "adaptation", "unreviewed"],
  ["upsc.pol.union", "tg.pol.union", "shared", "unreviewed"],
  ["upsc.hist.gandhi", "tg.ihist.modern", "shared", "unreviewed"],
  ["upsc.hist.mughal", "tg.ihist.medieval", "shared", "unreviewed"],
  ["upsc.hist.vedic", "tg.ihist.ancient", "shared", "unreviewed"],
  ["upsc.geo.landforms", "tg.geo.world", "shared", "unreviewed"],
  ["upsc.geo.rivers", "tg.geo.india", "adaptation", "unreviewed"],
  ["upsc.econ.banking", "tg.econ.banking", "shared", "unreviewed"],
  ["upsc.econ.budget", "tg.econ.growth", "shared", "unreviewed"],
  ["upsc.sci.space", "tg.sci.space", "shared", "unreviewed"],
  ["upsc.env.pollution", "tg.env.issues", "shared", "unreviewed"],
  ["upsc.csat.reason.syllogism", "tg.reason.logic", "shared", "unreviewed"],
  ["upsc.csat.num.di", "tg.reason.di", "shared", "unreviewed"],
  ["upsc.current.national", "tg.current.national", "shared", "unreviewed"],
];

const QUESTIONS = [
  {
    id: "demo-q-art19-assembly", nodes: ["upsc.fr.art19", "tg.fr.art19"], correctIndex: 2,
    stem: "Article 19(1)(b) gives citizens the right to assemble in what manner?",
    options: ["Only with prior written permission", "Only inside private premises", "Peaceably and without arms", "Only during an election period"],
    translations: {
      hi: { stem: "अनुच्छेद 19(1)(ख) नागरिकों को किस प्रकार सम्मेलन करने का अधिकार देता है?", options: ["केवल पूर्व लिखित अनुमति से", "केवल निजी परिसर में", "शांतिपूर्वक और बिना हथियारों के", "केवल चुनाव के दौरान"] },
      te: { stem: "అధికరణ 19(1)(b) పౌరులకు ఏ విధంగా సమావేశమయ్యే హక్కును ఇస్తుంది?", options: ["ముందస్తు వ్రాతపూర్వక అనుమతితో మాత్రమే", "ప్రైవేట్ ప్రాంగణంలో మాత్రమే", "శాంతియుతంగా, ఆయుధాలు లేకుండా", "ఎన్నికల సమయంలో మాత్రమే"] },
    },
    explanation: "Article 19(1)(b) protects the right to assemble peaceably and without arms, subject to reasonable restrictions under clause (3).",
    sourceRef: "Constitution of India, Article 19(1)(b)",
  },
  {
    id: "demo-q-art14-phrases", nodes: ["upsc.fr.art14", "tg.fr.art14"], correctIndex: 0,
    stem: "Which Article contains both \"equality before the law\" and \"equal protection of the laws\"?",
    options: ["Article 14", "Article 16", "Article 19", "Article 21"],
    translations: { hi: { stem: "किस अनुच्छेद में \"विधि के समक्ष समता\" और \"विधियों का समान संरक्षण\" दोनों हैं?", options: ["अनुच्छेद 14", "अनुच्छेद 16", "अनुच्छेद 19", "अनुच्छेद 21"] } },
    explanation: "Both phrases appear in Article 14, which applies to every person, not only citizens.",
    sourceRef: "Constitution of India, Article 14",
  },
  {
    id: "demo-q-art21-procedure", nodes: ["upsc.fr.art21", "tg.fr.art21"], correctIndex: 1,
    stem: "Under the text of Article 21, a person may be deprived of life or personal liberty only according to what?",
    options: ["A resolution of Parliament", "Procedure established by law", "An order of the President", "A decision of the State Cabinet"],
    explanation: "Article 21 uses the words \"procedure established by law\".",
    sourceRef: "Constitution of India, Article 21",
  },
  {
    id: "demo-q-art32-soul", nodes: ["upsc.fr.art32", "tg.fr.art32"], correctIndex: 3,
    stem: "Who described the right to constitutional remedies as the heart and soul of the Constitution?",
    options: ["Jawaharlal Nehru", "Rajendra Prasad", "Sardar Patel", "B. R. Ambedkar"],
    explanation: "Dr B. R. Ambedkar said this in the Constituent Assembly about the provision that became Article 32.",
    sourceRef: "Constituent Assembly Debates, 9 December 1948",
  },
  {
    id: "demo-q-art21a-age", nodes: ["upsc.fr.art21a"], correctIndex: 1,
    stem: "Article 21A provides free and compulsory education to children in which age group?",
    options: ["3 to 10 years", "6 to 14 years", "5 to 16 years", "6 to 18 years"],
    explanation: "Article 21A covers all children aged six to fourteen years.",
    sourceRef: "Constitution of India, Article 21A",
  },
  {
    id: "demo-q-art16-scope", nodes: ["upsc.fr.art16", "tg.fr.art16"], correctIndex: 2,
    stem: "Article 16 guarantees equality of opportunity in which area?",
    options: ["Private contracts", "Religious instruction", "Public employment", "Foreign travel"],
    explanation: "Article 16(1) concerns employment or appointment to any office under the State.",
    sourceRef: "Constitution of India, Article 16(1)",
  },
  {
    id: "demo-q-art19-count", nodes: ["upsc.fr.art19", "tg.fr.art19"], correctIndex: 1, keyStatus: "disputed",
    stem: "How many freedoms does Article 19(1) currently list?",
    options: ["Five", "Six", "Seven", "Eight"],
    explanation: "Marked disputed in the demo data to prove that disputed keys are never scored.",
    sourceRef: "Constitution of India, Article 19(1)",
  },
  {
    id: "demo-q-art19-coop", nodes: ["upsc.fr.art19", "tg.fr.art19"], correctIndex: 2, reserved: true,
    stem: "Which amendment added co-operative societies to Article 19(1)(c)?",
    options: ["42nd", "44th", "97th", "101st"],
    explanation: "The 97th Amendment inserted the words \"or co-operative societies\".",
    sourceRef: "Constitution (Ninety-seventh Amendment) Act, 2011",
  },
  {
    id: "demo-q-indus-dockyard", nodes: ["upsc.hist.indus"], correctIndex: 1,
    stem: "Which Indus Valley Civilization site is famous for its tidal dockyard?",
    options: ["Kalibangan", "Lothal", "Banawali", "Rakhigarhi"],
    translations: {
      hi: { stem: "सिंधु घाटी सभ्यता का कौन-सा स्थल अपने ज्वारीय गोदीवाड़ा (डॉकयार्ड) के लिए प्रसिद्ध है?", options: ["कालीबंगन", "लोथल", "बनावली", "राखीगढ़ी"], explanation: "लोथल (गुजरात) में एक सुव्यवस्थित ईंटों का गोदीवाड़ा मिला है।" },
      te: { stem: "సింధూ లోయ నాగరికతలో నౌకాశ్రయానికి (డాక్‌యార్డ్) ప్రసిద్ధి చెందిన ప్రదేశం ఏది?", options: ["కాళీబంగన్", "లోథాల్", "బనావలి", "రాఖీగఢీ"], explanation: "గుజరాత్‌లోని లోథాల్‌లో ఇటుకలతో నిర్మించిన నౌకాశ్రయం కనుగొనబడింది." },
    },
    explanation: "Lothal in Gujarat had a brick-built tidal dockyard connected to the Sabarmati river system.",
    sourceRef: "NCERT Class XII, Themes in Indian History Part I",
  },
  {
    id: "demo-q-rbi-mpc", nodes: ["upsc.econ.rbi"], correctIndex: 0,
    stem: "Who chairs the Monetary Policy Committee (MPC) of India?",
    options: ["Governor of the Reserve Bank of India", "Union Finance Minister", "Chief Economic Adviser", "Finance Secretary"],
    translations: {
      hi: { stem: "भारत की मौद्रिक नीति समिति (MPC) की अध्यक्षता कौन करता है?", options: ["भारतीय रिज़र्व बैंक के गवर्नर", "केंद्रीय वित्त मंत्री", "मुख्य आर्थिक सलाहकार", "वित्त सचिव"], explanation: "आरबीआई अधिनियम 1934 के तहत आरबीआई गवर्नर पदेन अध्यक्ष होते हैं।" },
      te: { stem: "భారత ద్రవ్య విధాన కమిటీ (MPC) కు ఎవరు అధ్యక్షత వహిస్తారు?", options: ["భారతీయ రిజర్వ్ బ్యాంక్ గవర్నర్", "కేంద్ర ఆర్థిక మంత్రి", "ప్రధాన ఆర్థిక సలహాదారు", "ఆర్థిక కార్యదర్శి"], explanation: "ఆర్‌బిఐ చట్టం 1934 ప్రకారం ఆర్‌బిఐ గవర్నర్ ఎక్స్-అఫీషియో అధ్యక్షుడు." },
    },
    explanation: "Under the RBI Act, 1934, the Governor of the Reserve Bank of India is the ex-officio Chairperson of the MPC.",
    sourceRef: "Reserve Bank of India Act, 1934, Section 45ZB",
  },
  {
    id: "demo-q-ramsar", nodes: ["upsc.env.ramsar"], correctIndex: 2,
    stem: "The Ramsar Convention is an international treaty for the conservation of what?",
    options: ["Coral reefs", "Migratory birds", "Wetlands", "Mountain glaciers"],
    translations: {
      hi: { stem: "रामसर कन्वेंशन किसके संरक्षण के लिए एक अंतर्राष्ट्रीय संधि है?", options: ["प्रवाल भित्तियाँ", "प्रवासी पक्षी", "आर्द्रभूमि (वेटलैंड्स)", "पर्वतीय हिमनद"], explanation: "1971 में ईरान के रामसर में आर्द्रभूमि के संरक्षण हेतु यह संधि अपनाई गई।" },
      te: { stem: "రామ్సర్ ఒప్పందం దేని పరిరక్షణకు సంబంధించిన అంతర్జాతీయ ఒప్పందం?", options: ["పగడపు దిబ్బలు", "వలస పక్షులు", "చిత్తడి నేలలు (వెట్‌ల్యాండ్స్)", "పర్వత హిమానీనదాలు"], explanation: "1971లో ఇరాన్‌లోని రామ్సర్‌లో చిత్తడి నేలల పరిరక్షణ కోసం ఈ ఒప్పందం కుదిరింది." },
    },
    explanation: "Adopted in Ramsar, Iran in 1971, the convention promotes the conservation and wise use of wetlands.",
    sourceRef: "Ramsar Convention on Wetlands, 1971",
  },
  {
    id: "demo-q-tg-kakatiya", nodes: ["tg.hist.kakatiya"], correctIndex: 1,
    stem: "The Nayankara system of military and land administration in Telangana was prominent under which dynasty?",
    options: ["Satavahanas", "Kakatiyas", "Qutb Shahis", "Asaf Jahis"],
    translations: {
      hi: { stem: "तेलंगाना में सैन्य और भूमि प्रशासन की नायंकर व्यवस्था किस राजवंश के अधीन प्रमुख थी?", options: ["सातवाहन", "काकतीय", "कुतुब शाही", "आसफ़ जाही"] },
      te: { stem: "తెలంగాణలో సైనిక మరియు భూ పరిపాలనకు చెందిన నాయంకర విధానం ఏ రాజవంశ కాలంలో ప్రసిద్ధి చెందింది?", options: ["శాతవాహనులు", "కాకతీయులు", "కుతుబ్ షాహీలు", "అసఫ్ జాహీలు"] },
    },
    explanation: "The Kakatiya rulers, especially Rudrama Devi and Prataparudra, organized military fiefs under the Nayankara system.",
    sourceRef: "Telangana History, State Board Reference",
  },
];

const asText = ([stem, options, explanation]: [string, string[], string]) => ({ stem, options, explanation });
const ALL_QUESTIONS: ((typeof QUESTIONS)[number])[] = [
  ...QUESTIONS.map((q) => {
    const extra = EXTRA_TRANSLATIONS[q.id];
    return { ...q, translations: { ...q.translations, ...(extra?.te && { te: asText(extra.te) }), ...(extra?.hi && { hi: asText(extra.hi) }) } } as (typeof QUESTIONS)[number];
  }),
  ...BANK.map((b) => ({
    id: b.id, nodes: b.nodes, correctIndex: b.correct, ...asText(b.en), sourceRef: b.ref, translations: { te: asText(b.te), hi: asText(b.hi) },
  })),
];

export async function seed(db: PrismaClient) {
  const exams = [
    { id: "upsc-cse-prelims", name: "UPSC CSE Prelims", sortOrder: 1 },
    { id: "tg-group1-prelims", name: "Telangana Group 1 Prelims", sortOrder: 2 },
  ];
  for (const e of exams) await db.exam.upsert({ where: { id: e.id }, create: e, update: e });

  const papers = [
    { id: "upsc-pre-gs1", examId: "upsc-cse-prelims", name: "General Studies Paper I" },
    { id: "upsc-pre-csat", examId: "upsc-cse-prelims", name: "General Studies Paper II (CSAT)" },
    { id: "tg-g1-pre-gs", examId: "tg-group1-prelims", name: "General Studies and Mental Ability" },
  ];
  for (const p of papers) await db.paper.upsert({ where: { id: p.id }, create: p, update: p });

  for (const [paperId, nodes] of [
    ["upsc-pre-gs1", [...UPSC_NODES, ...UPSC_EXTRA_NODES, ...sectionNodes(UPSC_GS1)]],
    ["upsc-pre-csat", [...UPSC_CSAT_NODES, ...sectionNodes(UPSC_CSAT)]],
    ["tg-g1-pre-gs", [...TG_NODES, ...sectionNodes(TG_GS)]],
  ] as const) {
    for (const n of nodes) {
      const data = {
        paperId, kind: n.kind ?? "editorial_topic", titleEn: n.en, titleTe: n.te ?? null, titleHi: n.hi ?? null,
        aliases: n.aliases ?? [], summary: n.summary ?? null,
        summaryTe: SUMMARIES[n.id.replace(/^(upsc|tg)\./, "")]?.[0] ?? null, summaryHi: SUMMARIES[n.id.replace(/^(upsc|tg)\./, "")]?.[1] ?? null, minutes: n.minutes ?? 25,
      };
      await db.syllabusNode.upsert({ where: { id: n.id }, create: { id: n.id, ...data }, update: data });
    }
  }

  for (const { places, ...v } of VERSIONS) {
    await db.syllabusVersion.upsert({ where: { id: v.id }, create: v, update: v });
    await db.nodePlacement.deleteMany({ where: { versionId: v.id, nodeId: { notIn: places.map(([id]) => id) } } });
    for (const [i, [nodeId, parentId, status, officialRef]] of places.entries()) {
      const data = { parentId, sortOrder: i, reviewStatus: status ?? "reviewed", officialRef: officialRef ?? null };
      await db.nodePlacement.upsert({
        where: { versionId_nodeId: { versionId: v.id, nodeId } },
        create: { versionId: v.id, nodeId, ...data },
        update: data,
      });
    }
  }
  for (const m of MAPPINGS) await db.nodeMapping.upsert({ where: { id: m.id }, create: m, update: m });

  for (const [i, { nodes, ...q }] of ALL_QUESTIONS.entries()) {
    const data = {
      ...q, origin: "demo", sourceLabel: "TestNova demo item (not a PYQ)", keyStatus: q.keyStatus ?? "verified",
      reserved: q.reserved ?? false, translations: q.translations ?? {}, sortOrder: i,
    };
    await db.question.upsert({ where: { id: q.id }, create: data, update: data });
    for (const nodeId of nodes) {
      await db.questionNode.upsert({
        where: { questionId_nodeId: { questionId: q.id, nodeId } },
        create: { questionId: q.id, nodeId },
        update: {},
      });
    }
  }

  for (const u of DEMO_USERS) {
    await db.user.upsert({
      where: { email: u.email },
      create: { ...u, emailVerifiedAt: new Date(), passwordHash: await hashPassword(DEMO_PASSWORD) },
      update: { emailVerifiedAt: new Date() },
    });
  }

  // Only Asha gets a ready-made due revision, and the UI labels it as sample data.
  const asha = await db.user.findUniqueOrThrow({ where: { email: DEMO_USERS[0].email } });
  await db.task.deleteMany({ where: { source: "revision_fixture" } });
  await db.revisionItem.upsert({
    where: { userId_nodeId: { userId: asha.id, nodeId: "upsc.fr.art14" } },
    create: { userId: asha.id, nodeId: "upsc.fr.art14", dueAt: new Date(), isDemo: true },
    update: {},
  });

  for (const [nodeA, nodeB, relation, reviewStatus] of EXAM_MAPPINGS) {
    const reviewed = reviewStatus === "reviewed";
    const data = {
      relation,
      reviewStatus,
      mappingVersion: "fixture-v1",
      rationale: relation === "shared"
        ? "Demo fixture: both syllabuses cover this core topic at Prelims level."
        : "Demo fixture: related concept, but the target exam adds state-specific or extra depth.",
      sourceLocator: `DEMO-SRC (${nodeA})`,
      targetLocator: `DEMO-TGT (${nodeB})`,
      reviewedBy: reviewed ? "Demo reviewer (fixture)" : null,
      reviewedAt: reviewed ? new Date("2026-12-01T00:00:00.000Z") : null,
      isDemo: true,
    };
    await db.examMapping.upsert({ where: { nodeA_nodeB: { nodeA, nodeB } }, create: { nodeA, nodeB, ...data }, update: data });
  }
}
