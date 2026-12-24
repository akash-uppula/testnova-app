import type { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/server/password";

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
  te: `అధికరణ ${num}`,
  hi: `अनुच्छेद ${num}`,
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
    article(p, "32", "Constitutional remedies", "Lets a person move the Supreme Court directly to enforce fundamental rights. The Court can issue writs such as habeas corpus and mandamus.", ["writs", "habeas corpus", "mandamus"], 30),
};

const UPSC_NODES: NodeSeed[] = [
  { id: "upsc.polity", kind: "official_heading", en: "Indian Polity and Governance", te: "భారత రాజ్యవ్యవస్థ మరియు పాలన", hi: "भारतीय राज्यतंत्र और शासन", aliases: ["polity"] },
  { id: "upsc.fr", en: "Fundamental Rights (Part III)", te: "ప్రాథమిక హక్కులు", hi: "मौलिक अधिकार", aliases: ["FR", "Part III"] },
  { id: "upsc.fr.equality", en: "Right to equality", te: "సమానత్వ హక్కు", hi: "समानता का अधिकार" },
  { id: "upsc.fr.freedom", en: "Right to freedom", te: "స్వేచ్ఛా హక్కు", hi: "स्वतंत्रता का अधिकार" },
  { id: "upsc.fr.exploitation", en: "Right against exploitation", hi: "शोषण के विरुद्ध अधिकार" },
  { id: "upsc.fr.religion", en: "Right to freedom of religion", hi: "धार्मिक स्वतंत्रता का अधिकार" },
  { id: "upsc.fr.culture", en: "Cultural and educational rights" },
  { id: "upsc.fr.remedies", en: "Right to constitutional remedies" },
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
  { id: "upsc.fr.art25-28", en: "Articles 25 to 28: Freedom of religion", aliases: ["Article 25", "secularism"], summary: "Covers freedom of conscience, management of religious affairs, taxes for promoting a religion, and religious instruction in educational institutions." },
  { id: "upsc.fr.religious-freedom", en: "Freedom of religion (Articles 25 to 28)", aliases: ["Article 25", "secularism"], summary: "Covers freedom of conscience, management of religious affairs, taxes for promoting a religion, and religious instruction in educational institutions." },
  { id: "upsc.fr.art29-30", en: "Articles 29 and 30: Minority and cultural rights", aliases: ["minority rights"], summary: "Protects distinct language, script and culture, and the right of minorities to run educational institutions." },
  article("upsc", "29", "Protection of interests of minorities", "Protects any section of citizens with a distinct language, script or culture.", ["minority rights"], 15),
  article("upsc", "30", "Minority educational institutions", "Gives religious and linguistic minorities the right to establish and administer educational institutions.", ["minority rights"], 15),
  ART.a32("upsc"),
  { id: "upsc.rights-issues", en: "Rights issues in current debates", aliases: ["rights issues"], summary: "Placeholder topic. Its scope has not been reviewed yet, so it is left out of completion counts." },
];

const TG_NODES: NodeSeed[] = [
  { id: "tg.polity", kind: "official_heading", en: "Indian Constitution and Polity", te: "భారత రాజ్యాంగం మరియు రాజకీయ వ్యవస్థ", hi: "भारतीय संविधान और राजव्यवस्था", aliases: ["polity"] },
  { id: "tg.fr", en: "Fundamental Rights (Part III)", te: "ప్రాథమిక హక్కులు", hi: "मौलिक अधिकार", aliases: ["FR", "Part III"] },
  { id: "tg.state", en: "Provisions specific to Telangana", te: "తెలంగాణకు ప్రత్యేక నిబంధనలు" },
  ART.a14("tg"),
  ART.a16("tg"),
  ART.a19("tg"),
  ART.a21("tg"),
  ART.a32("tg"),
  { id: "tg.state.art371d", en: "Article 371D: Special provisions for Andhra Pradesh and Telangana", te: "అధికరణ 371D", aliases: ["Art 371D", "local cadre"], summary: "Allows the President to provide for equitable opportunities in public employment and education across different parts of the State, including local cadres.", minutes: 30 },
];

type Place = [id: string, parent: string | null, status?: "unreviewed", officialRef?: string];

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
];

const VERSIONS: { id: string; paperId: string; label: string; sequence: number; isCurrent: boolean; sourceTitle: string; sourceUrl: string; places: Place[] }[] = [
  {
    id: "upsc-gs1-v1", paperId: "upsc-pre-gs1", label: "Demo version 1", sequence: 1, isCurrent: false,
    sourceTitle: "UPSC Civil Services Examination notice, syllabus section", sourceUrl: "https://upsc.gov.in",
    places: [...UPSC_COMMON, ["upsc.fr.art21a", F], ["upsc.fr.art25-28", "upsc.fr.religion"], ["upsc.fr.art29-30", C]],
  },
  {
    // Synthetic change set: one move, one reviewed ID change, one unresolved split.
    id: "upsc-gs1-v2", paperId: "upsc-pre-gs1", label: "Demo version 2", sequence: 2, isCurrent: true,
    sourceTitle: "UPSC Civil Services Examination notice, syllabus section", sourceUrl: "https://upsc.gov.in",
    places: [...UPSC_COMMON, ["upsc.fr.art21a", C], ["upsc.fr.religious-freedom", "upsc.fr.religion"], ["upsc.fr.art29", C], ["upsc.fr.art30", C]],
  },
  {
    id: "tg-gs-v1", paperId: "tg-g1-pre-gs", label: "Demo version 1", sequence: 1, isCurrent: true,
    sourceTitle: "TGPSC Group I Services notification, preliminary test syllabus", sourceUrl: "https://www.tgpsc.gov.in",
    places: [
      ["tg.polity", null, undefined, 'Preliminary Test, General Studies and Mental Ability: "Indian Constitution and Polity"'],
      ["tg.fr", "tg.polity"],
      ["tg.fr.art14", "tg.fr"], ["tg.fr.art16", "tg.fr"], ["tg.fr.art19", "tg.fr"], ["tg.fr.art21", "tg.fr"], ["tg.fr.art32", "tg.fr"],
      ["tg.state", "tg.polity"],
      ["tg.state.art371d", "tg.state"],
    ],
  },
];

const MAPPINGS = [
  { id: "m-religion", versionId: "upsc-gs1-v2", fromNodeId: "upsc.fr.art25-28", toNodeId: "upsc.fr.religious-freedom", reviewStatus: "reviewed", note: "Same scope under a new ID." },
  { id: "m-29", versionId: "upsc-gs1-v2", fromNodeId: "upsc.fr.art29-30", toNodeId: "upsc.fr.art29", reviewStatus: "unresolved", note: "One topic was split into two. A reviewer has not confirmed how earlier progress carries over." },
  { id: "m-30", versionId: "upsc-gs1-v2", fromNodeId: "upsc.fr.art29-30", toNodeId: "upsc.fr.art30", reviewStatus: "unresolved", note: "One topic was split into two. A reviewer has not confirmed how earlier progress carries over." },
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
];

export async function seed(db: PrismaClient) {
  const exams = [
    { id: "upsc-cse-prelims", name: "UPSC CSE Prelims", sortOrder: 1 },
    { id: "tg-group1-prelims", name: "Telangana Group 1 Prelims", sortOrder: 2 },
  ];
  for (const e of exams) await db.exam.upsert({ where: { id: e.id }, create: e, update: e });

  const papers = [
    { id: "upsc-pre-gs1", examId: "upsc-cse-prelims", name: "General Studies Paper I" },
    { id: "tg-g1-pre-gs", examId: "tg-group1-prelims", name: "General Studies and Mental Ability" },
  ];
  for (const p of papers) await db.paper.upsert({ where: { id: p.id }, create: p, update: p });

  for (const [paperId, nodes] of [["upsc-pre-gs1", UPSC_NODES], ["tg-g1-pre-gs", TG_NODES]] as const) {
    for (const n of nodes) {
      const data = {
        paperId, kind: n.kind ?? "editorial_topic", titleEn: n.en, titleTe: n.te ?? null, titleHi: n.hi ?? null,
        aliases: n.aliases ?? [], summary: n.summary ?? null, minutes: n.minutes ?? 25,
      };
      await db.syllabusNode.upsert({ where: { id: n.id }, create: { id: n.id, ...data }, update: data });
    }
  }

  for (const { places, ...v } of VERSIONS) {
    await db.syllabusVersion.upsert({ where: { id: v.id }, create: v, update: v });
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

  for (const [i, { nodes, ...q }] of QUESTIONS.entries()) {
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
      create: { ...u, passwordHash: await hashPassword(DEMO_PASSWORD) },
      update: {},
    });
  }

  // M11 is not built yet. Only Asha gets this due item, and the UI labels it as a fixture.
  const asha = await db.user.findUniqueOrThrow({ where: { email: DEMO_USERS[0].email } });
  await db.task.upsert({
    where: { userId_source_sourceRef: { userId: asha.id, source: "revision_fixture", sourceRef: "upsc.fr.art14" } },
    create: {
      userId: asha.id, examId: "upsc-cse-prelims", nodeId: "upsc.fr.art14", activity: "revision",
      source: "revision_fixture", sourceRef: "upsc.fr.art14", minutes: 10, dueAt: new Date(),
      reason: "Sample revision item. Real scheduling arrives with module 11.",
    },
    update: {},
  });
}
