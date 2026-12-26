/**
 * Headings follow the official documents linked below. The topics under them are editorial:
 * the commissions publish only the headings. They stay "unreviewed" until a subject expert approves them.
 */
export const UPSC_SOURCE = {
  sourceTitle: "UPSC Civil Services (Preliminary) Examination 2026 notice, Section III Part A",
  sourceUrl: "https://www.upsc.gov.in/uploads/2026/05/Civil-Services-Preliminary-Examination-2026-Notice-E.pdf",
};
export const TGPSC_SOURCE = {
  sourceTitle: "TGPSC Group-I Services scheme and syllabus, Preliminary Test",
  sourceUrl: "https://websitenew.tgpsc.gov.in/preview/UFJFU1NOT1RFL0dyb3VwLUkgU2NoZW1lIGFuZCBTeWxsYWJ1czIwMjIxMTI5MTI1MzQwLnBkZg==r95v17a0y2d8i13v",
};

type Topic = [id: string, en: string, te: string, hi: string];
export type Section = {
  id: string;
  /** Omitted when seed-data.ts already defines this heading and its placement. */
  heading?: { en: string; te: string; hi: string; ref: string };
  topics: Topic[];
};

export const UPSC_GS1: Section[] = [
  {
    id: "upsc.current",
    heading: { en: "Current events of national and international importance", te: "జాతీయ, అంతర్జాతీయ ప్రాముఖ్యత గల వర్తమాన అంశాలు", hi: "राष्ट्रीय और अंतर्राष्ट्रीय महत्व की सामयिक घटनाएँ", ref: 'Paper I: "Current events of national and international importance"' },
    topics: [
      ["upsc.current.national", "National events and government schemes", "జాతీయ సంఘటనలు, ప్రభుత్వ పథకాలు", "राष्ट्रीय घटनाएँ और सरकारी योजनाएँ"],
      ["upsc.current.world", "International events and organisations", "అంతర్జాతీయ సంఘటనలు, సంస్థలు", "अंतर्राष्ट्रीय घटनाएँ और संगठन"],
      ["upsc.current.reports", "Reports, indices and awards", "నివేదికలు, సూచీలు, అవార్డులు", "रिपोर्ट, सूचकांक और पुरस्कार"],
    ],
  },
  {
    id: "upsc.history",
    topics: [
      ["upsc.hist.vedic", "Vedic age", "వేద యుగం", "वैदिक काल"],
      ["upsc.hist.religion", "Buddhism and Jainism", "బౌద్ధ, జైన మతాలు", "बौद्ध और जैन धर्म"],
      ["upsc.hist.maurya-gupta", "Mauryan and Gupta periods", "మౌర్య, గుప్త యుగాలు", "मौर्य और गुप्त काल"],
      ["upsc.hist.south", "Early South Indian kingdoms", "ప్రాచీన దక్షిణ భారత రాజ్యాలు", "प्रारंभिक दक्षिण भारतीय राज्य"],
      ["upsc.hist.sultanate", "Delhi Sultanate and Vijayanagara", "ఢిల్లీ సుల్తానేట్, విజయనగర సామ్రాజ్యం", "दिल्ली सल्तनत और विजयनगर"],
      ["upsc.hist.mughal", "Mughal Empire", "మొఘల్ సామ్రాజ్యం", "मुगल साम्राज्य"],
      ["upsc.hist.bhakti", "Bhakti and Sufi movements", "భక్తి, సూఫీ ఉద్యమాలు", "भक्ति और सूफी आंदोलन"],
      ["upsc.hist.art", "Art, architecture and literature", "కళలు, వాస్తుశిల్పం, సాహిత్యం", "कला, स्थापत्य और साहित्य"],
      ["upsc.hist.company", "British expansion and economic impact", "బ్రిటిష్ విస్తరణ, ఆర్థిక ప్రభావం", "ब्रिटिश विस्तार और आर्थिक प्रभाव"],
      ["upsc.hist.reform", "Social and religious reform movements", "సామాజిక, మత సంస్కరణ ఉద్యమాలు", "सामाजिक और धार्मिक सुधार आंदोलन"],
      ["upsc.hist.congress", "Early nationalism, 1885 to 1915", "తొలి జాతీయవాదం, 1885 నుండి 1915", "प्रारंभिक राष्ट्रवाद, 1885 से 1915"],
      ["upsc.hist.gandhi", "Gandhian mass movements", "గాంధీ యుగపు ప్రజా ఉద్యమాలు", "गांधीवादी जन आंदोलन"],
      ["upsc.hist.independence", "Independence and partition", "స్వాతంత్ర్యం, దేశ విభజన", "स्वतंत्रता और विभाजन"],
    ],
  },
  {
    id: "upsc.geography",
    heading: { en: "Indian and World Geography", te: "భారత, ప్రపంచ భూగోళశాస్త్రం", hi: "भारत और विश्व का भूगोल", ref: 'Paper I: "Indian and World Geography - Physical, Social, Economic Geography of India and the World"' },
    topics: [
      ["upsc.geo.landforms", "Earth structure and landforms", "భూమి నిర్మాణం, భూస్వరూపాలు", "पृथ्वी की संरचना और स्थलरूप"],
      ["upsc.geo.climate", "Atmosphere and climate", "వాతావరణం, శీతోష్ణస్థితి", "वायुमंडल और जलवायु"],
      ["upsc.geo.oceans", "Oceans and currents", "మహాసముద్రాలు, ప్రవాహాలు", "महासागर और धाराएँ"],
      ["upsc.geo.india-physical", "Physical features of India", "భారతదేశ భౌతిక లక్షణాలు", "भारत की भौतिक विशेषताएँ"],
      ["upsc.geo.rivers", "Indian rivers and drainage", "భారత నదులు, నదీ వ్యవస్థ", "भारतीय नदियाँ और अपवाह तंत्र"],
      ["upsc.geo.monsoon", "Indian monsoon", "భారత రుతుపవనాలు", "भारतीय मानसून"],
      ["upsc.geo.soil", "Soils and agriculture", "నేలలు, వ్యవసాయం", "मृदा और कृषि"],
      ["upsc.geo.resources", "Minerals, energy and industry", "ఖనిజాలు, ఇంధనం, పరిశ్రమలు", "खनिज, ऊर्जा और उद्योग"],
      ["upsc.geo.population", "Population and settlement", "జనాభా, ఆవాసాలు", "जनसंख्या और बस्तियाँ"],
      ["upsc.geo.maps", "World places and mapping", "ప్రపంచ ప్రదేశాలు, పటాలు", "विश्व के स्थान और मानचित्र"],
    ],
  },
  {
    id: "upsc.polity",
    topics: [
      ["upsc.pol.making", "Making of the Constitution and Preamble", "రాజ్యాంగ నిర్మాణం, ప్రవేశిక", "संविधान निर्माण और प्रस्तावना"],
      ["upsc.pol.dpsp", "Directive Principles and Fundamental Duties", "ఆదేశిక సూత్రాలు, ప్రాథమిక విధులు", "नीति निदेशक तत्व और मौलिक कर्तव्य"],
      ["upsc.pol.union", "President, Prime Minister and Council of Ministers", "రాష్ట్రపతి, ప్రధానమంత్రి, మంత్రిమండలి", "राष्ट्रपति, प्रधानमंत्री और मंत्रिपरिषद"],
      ["upsc.pol.parliament", "Parliament", "పార్లమెంటు", "संसद"],
      ["upsc.pol.judiciary", "Judiciary", "న్యాయవ్యవస్థ", "न्यायपालिका"],
      ["upsc.pol.states", "State governments", "రాష్ట్ర ప్రభుత్వాలు", "राज्य सरकारें"],
      ["upsc.pol.federal", "Centre-State relations", "కేంద్ర-రాష్ట్ర సంబంధాలు", "केंद्र-राज्य संबंध"],
      ["upsc.pol.local", "Panchayati Raj and municipalities", "పంచాయతీ రాజ్, పురపాలక సంఘాలు", "पंचायती राज और नगरपालिकाएँ"],
      ["upsc.pol.bodies", "Constitutional and statutory bodies", "రాజ్యాంగ, చట్టబద్ధ సంస్థలు", "संवैधानिक और सांविधिक निकाय"],
      ["upsc.pol.emergency", "Emergency provisions and amendments", "అత్యవసర నిబంధనలు, సవరణలు", "आपातकालीन प्रावधान और संशोधन"],
      ["upsc.pol.policy", "Public policy and governance", "ప్రజా విధానం, పాలన", "लोक नीति और शासन"],
    ],
  },
  {
    id: "upsc.economy",
    topics: [
      ["upsc.econ.income", "National income and growth", "జాతీయ ఆదాయం, వృద్ధి", "राष्ट्रीय आय और संवृद्धि"],
      ["upsc.econ.inflation", "Inflation", "ద్రవ్యోల్బణం", "मुद्रास्फीति"],
      ["upsc.econ.banking", "Banking and financial markets", "బ్యాంకింగ్, ఆర్థిక మార్కెట్లు", "बैंकिंग और वित्तीय बाज़ार"],
      ["upsc.econ.budget", "Budget, taxation and fiscal policy", "బడ్జెట్, పన్నులు, కోశ విధానం", "बजट, कराधान और राजकोषीय नीति"],
      ["upsc.econ.trade", "External sector and trade", "విదేశీ రంగం, వాణిజ్యం", "बाह्य क्षेत्र और व्यापार"],
      ["upsc.econ.poverty", "Poverty, inclusion and employment", "పేదరికం, సమ్మిళితం, ఉపాధి", "गरीबी, समावेशन और रोज़गार"],
      ["upsc.econ.demography", "Demographics and social sector initiatives", "జనాభా శాస్త్రం, సామాజిక రంగ కార్యక్రమాలు", "जनसांख्यिकी और सामाजिक क्षेत्र की पहल"],
      ["upsc.econ.sustainable", "Sustainable development", "సుస్థిర అభివృద్ధి", "सतत विकास"],
    ],
  },
  {
    id: "upsc.env",
    topics: [
      ["upsc.env.ecosystem", "Ecosystems and food chains", "ఆవరణ వ్యవస్థలు, ఆహార గొలుసులు", "पारिस्थितिकी तंत्र और खाद्य श्रृंखला"],
      ["upsc.env.biodiversity", "Biodiversity and threatened species", "జీవవైవిధ్యం, ముప్పులో ఉన్న జాతులు", "जैव विविधता और संकटग्रस्त प्रजातियाँ"],
      ["upsc.env.protected", "Protected areas in India", "భారతదేశంలో రక్షిత ప్రాంతాలు", "भारत के संरक्षित क्षेत्र"],
      ["upsc.env.pollution", "Pollution and waste", "కాలుష్యం, వ్యర్థాలు", "प्रदूषण और अपशिष्ट"],
      ["upsc.env.climate", "Climate change and agreements", "వాతావరణ మార్పు, ఒప్పందాలు", "जलवायु परिवर्तन और समझौते"],
    ],
  },
  {
    id: "upsc.science",
    heading: { en: "General Science", te: "సామాన్య శాస్త్రం", hi: "सामान्य विज्ञान", ref: 'Paper I: "General Science"' },
    topics: [
      ["upsc.sci.physics", "Everyday physics", "నిత్యజీవితంలో భౌతికశాస్త్రం", "दैनिक जीवन में भौतिकी"],
      ["upsc.sci.chemistry", "Everyday chemistry", "నిత్యజీవితంలో రసాయనశాస్త్రం", "दैनिक जीवन में रसायन"],
      ["upsc.sci.biology", "Human body, health and disease", "మానవ శరీరం, ఆరోగ్యం, వ్యాధులు", "मानव शरीर, स्वास्थ्य और रोग"],
      ["upsc.sci.biotech", "Biotechnology", "జీవసాంకేతికత", "जैव प्रौद्योगिकी"],
      ["upsc.sci.space", "Space and defence technology", "అంతరిక్ష, రక్షణ సాంకేతికత", "अंतरिक्ष और रक्षा प्रौद्योगिकी"],
      ["upsc.sci.digital", "Computing and digital technology", "కంప్యూటింగ్, డిజిటల్ సాంకేతికత", "कंप्यूटिंग और डिजिटल प्रौद्योगिकी"],
    ],
  },
];

export const UPSC_CSAT: Section[] = [
  {
    id: "upsc.csat.interpersonal",
    heading: { en: "Interpersonal skills including communication skills", te: "అంతర్‌వ్యక్తిగత, సంభాషణ నైపుణ్యాలు", hi: "संचार कौशल सहित अंतर-वैयक्तिक कौशल", ref: 'Paper II: "Interpersonal skills including communication skills"' },
    topics: [["upsc.csat.interpersonal.comm", "Communication in work situations", "పని సందర్భాల్లో సంభాషణ", "कार्य स्थितियों में संचार"]],
  },
  {
    id: "upsc.csat.decision",
    heading: { en: "Decision making and problem solving", te: "నిర్ణయం తీసుకోవడం, సమస్యా పరిష్కారం", hi: "निर्णय लेना और समस्या समाधान", ref: 'Paper II: "Decision making and problem solving"' },
    topics: [["upsc.csat.decision.cases", "Situation-based decisions", "సందర్భ ఆధారిత నిర్ణయాలు", "परिस्थिति आधारित निर्णय"]],
  },
  {
    id: "upsc.csat.mental",
    heading: { en: "General mental ability", te: "సాధారణ మానసిక సామర్థ్యం", hi: "सामान्य मानसिक योग्यता", ref: 'Paper II: "General mental ability"' },
    topics: [
      ["upsc.csat.mental.series", "Series and coding", "శ్రేణులు, కోడింగ్", "श्रृंखला और कूटलेखन"],
      ["upsc.csat.mental.direction", "Directions, clocks and calendars", "దిశలు, గడియారాలు, క్యాలెండర్లు", "दिशा, घड़ी और कैलेंडर"],
    ],
  },
  {
    id: "upsc.csat.num",
    topics: [
      ["upsc.csat.num.numbers", "Number system", "సంఖ్యా వ్యవస్థ", "संख्या पद्धति"],
      ["upsc.csat.num.time-work", "Time, work, speed and distance", "కాలం, పని, వేగం, దూరం", "समय, कार्य, चाल और दूरी"],
      ["upsc.csat.num.probability", "Permutations and probability", "ప్రస్తారాలు, సంభావ్యత", "क्रमचय और प्रायिकता"],
      ["upsc.csat.num.di", "Data interpretation and sufficiency", "దత్తాంశ వ్యాఖ్యానం, పర్యాప్తత", "आँकड़ों की व्याख्या और पर्याप्तता"],
    ],
  },
];

const tgRef = (n: number, text: string) => `Preliminary Test, item ${n}: "${text}"`;

export const TG_GS: Section[] = [
  {
    id: "tg.current",
    heading: { en: "Current Affairs: Regional, National and International", te: "వర్తమాన అంశాలు: ప్రాంతీయ, జాతీయ, అంతర్జాతీయ", hi: "समसामयिक घटनाएँ: क्षेत्रीय, राष्ट्रीय और अंतर्राष्ट्रीय", ref: tgRef(1, "Current Affairs - Regional, National & International") },
    topics: [
      ["tg.current.regional", "Telangana current affairs", "తెలంగాణ వర్తమాన అంశాలు", "तेलंगाना की समसामयिक घटनाएँ"],
      ["tg.current.national", "National and world current affairs", "జాతీయ, ప్రపంచ వర్తమాన అంశాలు", "राष्ट्रीय और विश्व समसामयिक घटनाएँ"],
    ],
  },
  {
    id: "tg.ir",
    heading: { en: "International Relations and Events", te: "అంతర్జాతీయ సంబంధాలు, సంఘటనలు", hi: "अंतर्राष्ट्रीय संबंध और घटनाएँ", ref: tgRef(2, "International Relations and Events") },
    topics: [
      ["tg.ir.neighbours", "India and its neighbours", "భారత్, పొరుగు దేశాలు", "भारत और उसके पड़ोसी"],
      ["tg.ir.orgs", "International organisations", "అంతర్జాతీయ సంస్థలు", "अंतर्राष्ट्रीय संगठन"],
    ],
  },
  {
    id: "tg.science",
    heading: { en: "General Science; India's Achievements in Science and Technology", te: "సామాన్య శాస్త్రం; శాస్త్ర సాంకేతిక రంగాల్లో భారత విజయాలు", hi: "सामान्य विज्ञान; विज्ञान और प्रौद्योगिकी में भारत की उपलब्धियाँ", ref: tgRef(3, "General Science; India's Achievements in Science and Technology") },
    topics: [
      ["tg.sci.general", "General science in daily life", "నిత్యజీవితంలో సామాన్య శాస్త్రం", "दैनिक जीवन में सामान्य विज्ञान"],
      ["tg.sci.space", "Space, defence and nuclear programmes", "అంతరిక్ష, రక్షణ, అణు కార్యక్రమాలు", "अंतरिक्ष, रक्षा और परमाणु कार्यक्रम"],
    ],
  },
  {
    id: "tg.env",
    heading: { en: "Environmental Issues and Disaster Management", te: "పర్యావరణ సమస్యలు, విపత్తు నిర్వహణ", hi: "पर्यावरणीय मुद्दे और आपदा प्रबंधन", ref: tgRef(4, "Environmental Issues: Disaster Management - Prevention and Mitigation Strategies") },
    topics: [
      ["tg.env.issues", "Environmental issues", "పర్యావరణ సమస్యలు", "पर्यावरणीय मुद्दे"],
      ["tg.env.disaster", "Disaster prevention and mitigation", "విపత్తు నివారణ, ఉపశమనం", "आपदा रोकथाम और न्यूनीकरण"],
    ],
  },
  {
    id: "tg.economy",
    heading: { en: "Economic and Social Development of India", te: "భారతదేశ ఆర్థిక, సామాజిక అభివృద్ధి", hi: "भारत का आर्थिक और सामाजिक विकास", ref: tgRef(5, "Economic and Social Development of India") },
    topics: [
      ["tg.econ.growth", "Growth, planning and budget", "వృద్ధి, ప్రణాళిక, బడ్జెట్", "संवृद्धि, नियोजन और बजट"],
      ["tg.econ.banking", "Banking and inflation", "బ్యాంకింగ్, ద్రవ్యోల్బణం", "बैंकिंग और मुद्रास्फीति"],
      ["tg.econ.social", "Poverty, employment and social development", "పేదరికం, ఉపాధి, సామాజిక అభివృద్ధి", "गरीबी, रोज़गार और सामाजिक विकास"],
    ],
  },
  {
    id: "tg.geography",
    heading: { en: "World, Indian and Telangana Geography", te: "ప్రపంచ, భారత, తెలంగాణ భూగోళశాస్త్రం", hi: "विश्व, भारत और तेलंगाना का भूगोल", ref: tgRef(6, "World Geography, Indian Geography and Geography of Telangana state") },
    topics: [
      ["tg.geo.world", "World geography", "ప్రపంచ భూగోళశాస్త్రం", "विश्व का भूगोल"],
      ["tg.geo.india", "Geography of India", "భారతదేశ భూగోళశాస్త్రం", "भारत का भूगोल"],
      ["tg.geo.telangana", "Geography of Telangana", "తెలంగాణ భూగోళశాస్త్రం", "तेलंगाना का भूगोल"],
    ],
  },
  {
    id: "tg.india-history",
    heading: { en: "History and Cultural Heritage of India", te: "భారతదేశ చరిత్ర, సాంస్కృతిక వారసత్వం", hi: "भारत का इतिहास और सांस्कृतिक विरासत", ref: tgRef(7, "History and Cultural Heritage of India") },
    topics: [
      ["tg.ihist.ancient", "Ancient India", "ప్రాచీన భారతదేశం", "प्राचीन भारत"],
      ["tg.ihist.medieval", "Medieval India", "మధ్యయుగ భారతదేశం", "मध्यकालीन भारत"],
      ["tg.ihist.modern", "Modern India and the freedom struggle", "ఆధునిక భారతదేశం, స్వాతంత్ర్య పోరాటం", "आधुनिक भारत और स्वतंत्रता संग्राम"],
    ],
  },
  {
    id: "tg.polity",
    topics: [
      ["tg.pol.making", "Making of the Constitution and Preamble", "రాజ్యాంగ నిర్మాణం, ప్రవేశిక", "संविधान निर्माण और प्रस्तावना"],
      ["tg.pol.union", "Union and State governments", "కేంద్ర, రాష్ట్ర ప్రభుత్వాలు", "केंद्र और राज्य सरकारें"],
      ["tg.pol.judiciary", "Judiciary", "న్యాయవ్యవస్థ", "न्यायपालिका"],
      ["tg.pol.local", "Local self-government", "స్థానిక స్వపరిపాలన", "स्थानीय स्वशासन"],
    ],
  },
  {
    id: "tg.governance",
    heading: { en: "Governance and Public Policy in India", te: "భారతదేశంలో పాలన, ప్రజా విధానం", hi: "भारत में शासन और लोक नीति", ref: tgRef(9, "Governance and Public Policy in India") },
    topics: [
      ["tg.gov.accountability", "Transparency and accountability", "పారదర్శకత, జవాబుదారీతనం", "पारदर्शिता और जवाबदेही"],
      ["tg.gov.policy", "Public policy and e-governance", "ప్రజా విధానం, ఇ-గవర్నెన్స్", "लोक नीति और ई-गवर्नेंस"],
    ],
  },
  {
    id: "tg.policies",
    heading: { en: "Policies of Telangana State", te: "తెలంగాణ రాష్ట్ర విధానాలు", hi: "तेलंगाना राज्य की नीतियाँ", ref: tgRef(10, "Policies of Telangana State") },
    topics: [
      ["tg.policies.welfare", "Welfare and agriculture policies", "సంక్షేమ, వ్యవసాయ విధానాలు", "कल्याण और कृषि नीतियाँ"],
      ["tg.policies.industry", "Industry and IT policies", "పారిశ్రామిక, ఐటీ విధానాలు", "उद्योग और आईटी नीतियाँ"],
    ],
  },
  {
    id: "tg.society",
    heading: { en: "Society, Culture, Heritage, Arts and Literature of Telangana", te: "తెలంగాణ సమాజం, సంస్కృతి, వారసత్వం, కళలు, సాహిత్యం", hi: "तेलंगाना का समाज, संस्कृति, विरासत, कला और साहित्य", ref: tgRef(11, "Society, Culture, Heritage, Arts and Literature of Telangana") },
    topics: [
      ["tg.soc.festivals", "Festivals and folk arts", "పండుగలు, జానపద కళలు", "त्योहार और लोक कलाएँ"],
      ["tg.soc.literature", "Literature of Telangana", "తెలంగాణ సాహిత్యం", "तेलंगाना का साहित्य"],
    ],
  },
  {
    id: "tg.exclusion",
    heading: { en: "Social Exclusion, Rights Issues and Inclusive Policies", te: "సామాజిక బహిష్కరణ, హక్కుల సమస్యలు, సమ్మిళిత విధానాలు", hi: "सामाजिक बहिष्करण, अधिकार संबंधी मुद्दे और समावेशी नीतियाँ", ref: tgRef(12, "Social Exclusion: Rights issues such as Gender, Caste, Tribe, Disability etc. and inclusive policies") },
    topics: [
      ["tg.excl.gender-caste", "Gender, caste and tribe", "లింగం, కులం, తెగ", "लिंग, जाति और जनजाति"],
      ["tg.excl.disability", "Disability and inclusive policies", "వైకల్యం, సమ్మిళిత విధానాలు", "दिव्यांगता और समावेशी नीतियाँ"],
    ],
  },
  {
    id: "tg.reasoning",
    heading: { en: "Logical Reasoning, Analytical Ability and Data Interpretation", te: "తార్కిక వివేచన, విశ్లేషణ సామర్థ్యం, దత్తాంశ వ్యాఖ్యానం", hi: "तार्किक क्षमता, विश्लेषणात्मक योग्यता और आँकड़ों की व्याख्या", ref: tgRef(13, "Logical Reasoning: Analytical Ability and Data Interpretation") },
    topics: [
      ["tg.reason.logic", "Logical reasoning", "తార్కిక వివేచన", "तार्किक क्षमता"],
      ["tg.reason.di", "Data interpretation", "దత్తాంశ వ్యాఖ్యానం", "आँकड़ों की व्याख्या"],
    ],
  },
];
