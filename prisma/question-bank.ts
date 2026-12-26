/**
 * DEMO ITEMS written for this app. They are not PYQs and not from the TestNova bank.
 * "verified" means checked for the demo only; a subject expert must approve the facts and translations.
 */
type Text = [stem: string, options: string[], explanation: string];
export type BankItem = { id: string; nodes: string[]; correct: number; ref: string; en: Text; te: Text; hi: Text };

const same = (...o: string[]) => o;

export const BANK: BankItem[] = [
  {
    id: "demo-b-rigveda", nodes: ["upsc.hist.vedic", "tg.ihist.ancient"], correct: 0, ref: "NCERT Class XI, Themes in World History and Class VI, Our Pasts I",
    en: ["Which is the oldest of the four Vedas?", ["Rigveda", "Samaveda", "Yajurveda", "Atharvaveda"], "The Rigveda is the earliest of the four Vedas."],
    te: ["నాలుగు వేదాలలో అతి ప్రాచీనమైనది ఏది?", ["ఋగ్వేదం", "సామవేదం", "యజుర్వేదం", "అథర్వవేదం"], "నాలుగు వేదాలలో ఋగ్వేదం అత్యంత ప్రాచీనమైనది."],
    hi: ["चारों वेदों में सबसे प्राचीन कौन-सा है?", ["ऋग्वेद", "सामवेद", "यजुर्वेद", "अथर्ववेद"], "चारों वेदों में ऋग्वेद सबसे प्राचीन है।"],
  },
  {
    id: "demo-b-sarnath", nodes: ["upsc.hist.religion", "tg.ihist.ancient"], correct: 2, ref: "NCERT Class XII, Themes in Indian History Part I",
    en: ["Where did the Buddha give his first sermon?", ["Bodh Gaya", "Lumbini", "Sarnath", "Kushinagar"], "The Buddha gave his first sermon at Sarnath, near Varanasi."],
    te: ["బుద్ధుడు తన మొదటి ఉపదేశాన్ని ఎక్కడ ఇచ్చాడు?", ["బోధ్ గయ", "లుంబిని", "సారనాథ్", "కుశీనగర్"], "బుద్ధుడు వారణాసి సమీపంలోని సారనాథ్‌లో తన మొదటి ఉపదేశం ఇచ్చాడు."],
    hi: ["बुद्ध ने अपना पहला उपदेश कहाँ दिया था?", ["बोधगया", "लुंबिनी", "सारनाथ", "कुशीनगर"], "बुद्ध ने अपना पहला उपदेश वाराणसी के पास सारनाथ में दिया था।"],
  },
  {
    id: "demo-b-kalinga", nodes: ["upsc.hist.maurya-gupta"], correct: 1, ref: "Ashoka, Major Rock Edict XIII",
    en: ["Whose edict expresses remorse for the Kalinga war?", ["Chandragupta Maurya", "Ashoka", "Samudragupta", "Harsha"], "Ashoka's Rock Edict XIII records his remorse after the conquest of Kalinga."],
    te: ["కళింగ యుద్ధం పట్ల పశ్చాత్తాపాన్ని ఎవరి శాసనం తెలియజేస్తుంది?", ["చంద్రగుప్త మౌర్యుడు", "అశోకుడు", "సముద్రగుప్తుడు", "హర్షుడు"], "అశోకుని 13వ శిలాశాసనం కళింగ విజయం తర్వాత అతని పశ్చాత్తాపాన్ని నమోదు చేస్తుంది."],
    hi: ["किसका अभिलेख कलिंग युद्ध पर पश्चाताप व्यक्त करता है?", ["चंद्रगुप्त मौर्य", "अशोक", "समुद्रगुप्त", "हर्ष"], "अशोक का तेरहवाँ शिलालेख कलिंग विजय के बाद उसके पश्चाताप को दर्ज करता है।"],
  },
  {
    id: "demo-b-hampi", nodes: ["upsc.hist.sultanate", "tg.ihist.medieval"], correct: 3, ref: "NCERT Class XII, Themes in Indian History Part II",
    en: ["The ruins at Hampi belong to the capital of which empire?", ["Chola", "Pallava", "Bahmani", "Vijayanagara"], "Hampi is the site of the capital of the Vijayanagara Empire."],
    te: ["హంపిలోని శిథిలాలు ఏ సామ్రాజ్య రాజధానికి చెందినవి?", ["చోళ", "పల్లవ", "బహమనీ", "విజయనగర"], "హంపి విజయనగర సామ్రాజ్య రాజధాని ఉన్న ప్రదేశం."],
    hi: ["हम्पी के खंडहर किस साम्राज्य की राजधानी के हैं?", ["चोल", "पल्लव", "बहमनी", "विजयनगर"], "हम्पी विजयनगर साम्राज्य की राजधानी का स्थल है।"],
  },
  {
    id: "demo-b-panipat", nodes: ["upsc.hist.mughal", "tg.ihist.medieval"], correct: 0, ref: "NCERT Class VII, Our Pasts II",
    en: ["Whom did Babur defeat in the First Battle of Panipat in 1526?", ["Ibrahim Lodi", "Rana Sanga", "Sher Shah Suri", "Hemu"], "Babur defeated Ibrahim Lodi, the Sultan of Delhi, at Panipat in 1526."],
    te: ["1526 మొదటి పానిపట్ యుద్ధంలో బాబర్ ఎవరిని ఓడించాడు?", ["ఇబ్రహీం లోడీ", "రాణా సంగా", "షేర్ షా సూరి", "హేము"], "1526లో పానిపట్ వద్ద బాబర్ ఢిల్లీ సుల్తాన్ ఇబ్రహీం లోడీని ఓడించాడు."],
    hi: ["1526 में पानीपत के प्रथम युद्ध में बाबर ने किसे हराया?", ["इब्राहिम लोदी", "राणा सांगा", "शेरशाह सूरी", "हेमू"], "1526 में पानीपत में बाबर ने दिल्ली के सुल्तान इब्राहिम लोदी को हराया।"],
  },
  {
    id: "demo-b-brahmo", nodes: ["upsc.hist.reform", "tg.ihist.modern"], correct: 1, ref: "NCERT Class VIII, Our Pasts III",
    en: ["Who founded the Brahmo Sabha, later known as the Brahmo Samaj?", ["Dayananda Saraswati", "Raja Rammohun Roy", "Swami Vivekananda", "Jyotirao Phule"], "Raja Rammohun Roy founded the Brahmo Sabha in 1828."],
    te: ["తరువాత బ్రహ్మ సమాజంగా పేరొందిన బ్రహ్మ సభను ఎవరు స్థాపించారు?", ["దయానంద సరస్వతి", "రాజా రామ్మోహన్ రాయ్", "స్వామి వివేకానంద", "జ్యోతిరావు ఫూలే"], "రాజా రామ్మోహన్ రాయ్ 1828లో బ్రహ్మ సభను స్థాపించారు."],
    hi: ["ब्रह्म सभा, जो बाद में ब्रह्म समाज कहलाई, की स्थापना किसने की?", ["दयानंद सरस्वती", "राजा राममोहन राय", "स्वामी विवेकानंद", "ज्योतिराव फुले"], "राजा राममोहन राय ने 1828 में ब्रह्म सभा की स्थापना की।"],
  },
  {
    id: "demo-b-inc", nodes: ["upsc.hist.congress", "tg.ihist.modern"], correct: 2, ref: "Indian National Congress, first session, Bombay, 1885",
    en: ["Who presided over the first session of the Indian National Congress in 1885?", ["Dadabhai Naoroji", "A. O. Hume", "W. C. Bonnerjee", "Surendranath Banerjea"], "W. C. Bonnerjee presided over the first session, held in Bombay in December 1885."],
    te: ["1885లో భారత జాతీయ కాంగ్రెస్ మొదటి సమావేశానికి ఎవరు అధ్యక్షత వహించారు?", ["దాదాభాయ్ నౌరోజీ", "ఎ. ఓ. హ్యూమ్", "డబ్ల్యూ. సి. బెనర్జీ", "సురేంద్రనాథ్ బెనర్జీ"], "1885 డిసెంబర్‌లో బొంబాయిలో జరిగిన మొదటి సమావేశానికి డబ్ల్యూ. సి. బెనర్జీ అధ్యక్షత వహించారు."],
    hi: ["1885 में भारतीय राष्ट्रीय कांग्रेस के पहले अधिवेशन की अध्यक्षता किसने की?", ["दादाभाई नौरोजी", "ए. ओ. ह्यूम", "डब्ल्यू. सी. बनर्जी", "सुरेंद्रनाथ बनर्जी"], "दिसंबर 1885 में बंबई में हुए पहले अधिवेशन की अध्यक्षता डब्ल्यू. सी. बनर्जी ने की।"],
  },
  {
    id: "demo-b-dandi", nodes: ["upsc.hist.gandhi", "tg.ihist.modern"], correct: 1, ref: "NCERT Class XII, Themes in Indian History Part III",
    en: ["The Dandi March of 1930 protested against which law or tax?", ["Land revenue", "Salt law", "Rowlatt Act", "Vernacular Press Act"], "Gandhi marched to Dandi in 1930 to break the salt law."],
    te: ["1930 దండి యాత్ర ఏ చట్టం లేదా పన్నుకు వ్యతిరేకంగా జరిగింది?", ["భూమి శిస్తు", "ఉప్పు చట్టం", "రౌలట్ చట్టం", "దేశీయ పత్రికల చట్టం"], "ఉప్పు చట్టాన్ని ఉల్లంఘించడానికి గాంధీ 1930లో దండి వరకు యాత్ర చేశారు."],
    hi: ["1930 की दांडी यात्रा किस कानून या कर के विरोध में थी?", ["भू-राजस्व", "नमक कानून", "रॉलेट एक्ट", "वर्नाक्यूलर प्रेस एक्ट"], "नमक कानून तोड़ने के लिए गांधीजी ने 1930 में दांडी तक यात्रा की।"],
  },
  {
    id: "demo-b-himalaya", nodes: ["upsc.geo.landforms", "tg.geo.world"], correct: 0, ref: "NCERT Class XI, Fundamentals of Physical Geography",
    en: ["The Himalayas are an example of which type of mountain?", ["Fold", "Block", "Volcanic", "Residual"], "The Himalayas formed by folding when the Indian and Eurasian plates collided."],
    te: ["హిమాలయాలు ఏ రకమైన పర్వతాలకు ఉదాహరణ?", ["ముడుత పర్వతాలు", "ఖండ పర్వతాలు", "అగ్నిపర్వతాలు", "అవశిష్ట పర్వతాలు"], "భారత, యురేషియా ఫలకాలు ఢీకొన్నప్పుడు ముడుతలు పడి హిమాలయాలు ఏర్పడ్డాయి."],
    hi: ["हिमालय किस प्रकार के पर्वत का उदाहरण है?", ["वलित", "भ्रंशोत्थ", "ज्वालामुखीय", "अवशिष्ट"], "भारतीय और यूरेशियाई प्लेटों के टकराने से वलन द्वारा हिमालय बना।"],
  },
  {
    id: "demo-b-troposphere", nodes: ["upsc.geo.climate", "tg.geo.world"], correct: 3, ref: "NCERT Class XI, Fundamentals of Physical Geography",
    en: ["In which layer of the atmosphere does most weather occur?", ["Stratosphere", "Mesosphere", "Thermosphere", "Troposphere"], "The troposphere holds most water vapour, so most weather occurs there."],
    te: ["వాతావరణంలోని ఏ పొరలో అధిక శాతం వాతావరణ మార్పులు జరుగుతాయి?", ["స్ట్రాటో ఆవరణం", "మీసో ఆవరణం", "థర్మో ఆవరణం", "ట్రోపో ఆవరణం"], "ట్రోపో ఆవరణంలో నీటి ఆవిరి ఎక్కువగా ఉండటం వల్ల వాతావరణ మార్పులు అక్కడే ఎక్కువగా జరుగుతాయి."],
    hi: ["अधिकांश मौसमी घटनाएँ वायुमंडल की किस परत में होती हैं?", ["समताप मंडल", "मध्य मंडल", "बाह्य ताप मंडल", "क्षोभ मंडल"], "क्षोभ मंडल में अधिकांश जलवाष्प होती है, इसलिए अधिकांश मौसमी घटनाएँ वहीं होती हैं।"],
  },
  {
    id: "demo-b-narmada", nodes: ["upsc.geo.rivers", "tg.geo.india"], correct: 2, ref: "NCERT Class IX, Contemporary India I",
    en: ["Which of these rivers flows west into the Arabian Sea?", ["Godavari", "Krishna", "Narmada", "Mahanadi"], "The Narmada flows west to the Arabian Sea. The other three flow into the Bay of Bengal."],
    te: ["ఈ నదులలో పశ్చిమంగా ప్రవహించి అరేబియా సముద్రంలో కలిసేది ఏది?", ["గోదావరి", "కృష్ణా", "నర్మదా", "మహానది"], "నర్మదా పశ్చిమంగా ప్రవహించి అరేబియా సముద్రంలో కలుస్తుంది. మిగతా మూడు బంగాళాఖాతంలో కలుస్తాయి."],
    hi: ["इनमें से कौन-सी नदी पश्चिम की ओर बहकर अरब सागर में गिरती है?", ["गोदावरी", "कृष्णा", "नर्मदा", "महानदी"], "नर्मदा पश्चिम की ओर बहकर अरब सागर में गिरती है। अन्य तीन बंगाल की खाड़ी में गिरती हैं।"],
  },
  {
    id: "demo-b-blacksoil", nodes: ["upsc.geo.soil", "tg.geo.india"], correct: 1, ref: "NCERT Class X, Contemporary India II",
    en: ["Black soil is best known for growing which crop?", ["Tea", "Cotton", "Jute", "Coffee"], "Black soil holds moisture well and is also called black cotton soil."],
    te: ["నల్లరేగడి నేల ఏ పంటకు ప్రసిద్ధి చెందింది?", ["తేయాకు", "పత్తి", "జనపనార", "కాఫీ"], "నల్లరేగడి నేల తేమను బాగా నిలుపుకుంటుంది. దీనిని నల్ల పత్తి నేల అని కూడా అంటారు."],
    hi: ["काली मिट्टी किस फसल के लिए सबसे प्रसिद्ध है?", ["चाय", "कपास", "जूट", "कॉफ़ी"], "काली मिट्टी नमी को अच्छी तरह रोकती है और इसे काली कपासी मिट्टी भी कहते हैं।"],
  },
  {
    id: "demo-b-drafting", nodes: ["upsc.pol.making", "tg.pol.making"], correct: 0, ref: "Constituent Assembly of India, Drafting Committee, 1947",
    en: ["Who chaired the Drafting Committee of the Constituent Assembly?", ["B. R. Ambedkar", "Rajendra Prasad", "Jawaharlal Nehru", "K. M. Munshi"], "B. R. Ambedkar chaired the Drafting Committee."],
    te: ["రాజ్యాంగ సభ ముసాయిదా కమిటీకి ఎవరు అధ్యక్షత వహించారు?", ["బి. ఆర్. అంబేద్కర్", "రాజేంద్ర ప్రసాద్", "జవహర్‌లాల్ నెహ్రూ", "కె. ఎం. మున్షీ"], "ముసాయిదా కమిటీకి బి. ఆర్. అంబేద్కర్ అధ్యక్షత వహించారు."],
    hi: ["संविधान सभा की प्रारूप समिति के अध्यक्ष कौन थे?", ["बी. आर. अंबेडकर", "राजेंद्र प्रसाद", "जवाहरलाल नेहरू", "के. एम. मुंशी"], "प्रारूप समिति के अध्यक्ष बी. आर. अंबेडकर थे।"],
  },
  {
    id: "demo-b-dpsp", nodes: ["upsc.pol.dpsp"], correct: 2, ref: "Constitution of India, Part IV",
    en: ["Which Part of the Constitution contains the Directive Principles of State Policy?", ["Part II", "Part III", "Part IV", "Part V"], "Part IV, Articles 36 to 51, contains the Directive Principles."],
    te: ["రాజ్యాంగంలోని ఏ భాగంలో రాజ్య విధాన ఆదేశిక సూత్రాలు ఉన్నాయి?", ["భాగం II", "భాగం III", "భాగం IV", "భాగం V"], "భాగం IVలోని 36 నుండి 51 వరకు అధికరణలు ఆదేశిక సూత్రాలను కలిగి ఉన్నాయి."],
    hi: ["संविधान के किस भाग में राज्य के नीति निदेशक तत्व हैं?", ["भाग II", "भाग III", "भाग IV", "भाग V"], "भाग IV के अनुच्छेद 36 से 51 में नीति निदेशक तत्व हैं।"],
  },
  {
    id: "demo-b-president-age", nodes: ["upsc.pol.union", "tg.pol.union"], correct: 2, ref: "Constitution of India, Article 58",
    en: ["What is the minimum age to be eligible for election as President of India?", ["25 years", "30 years", "35 years", "40 years"], "Article 58 requires a candidate to have completed thirty-five years."],
    te: ["భారత రాష్ట్రపతిగా ఎన్నికకు అర్హత పొందడానికి కనీస వయస్సు ఎంత?", ["25 సంవత్సరాలు", "30 సంవత్సరాలు", "35 సంవత్సరాలు", "40 సంవత్సరాలు"], "అధికరణ 58 ప్రకారం అభ్యర్థికి ముప్పై ఐదు సంవత్సరాలు నిండి ఉండాలి."],
    hi: ["भारत के राष्ट्रपति पद के चुनाव के लिए न्यूनतम आयु क्या है?", ["25 वर्ष", "30 वर्ष", "35 वर्ष", "40 वर्ष"], "अनुच्छेद 58 के अनुसार उम्मीदवार की आयु पैंतीस वर्ष पूरी होनी चाहिए।"],
  },
  {
    id: "demo-b-moneybill", nodes: ["upsc.pol.parliament", "tg.pol.union"], correct: 1, ref: "Constitution of India, Article 109(1)",
    en: ["Where can a Money Bill be introduced in Parliament?", ["Rajya Sabha only", "Lok Sabha only", "Either House", "A joint sitting only"], "Article 109 says a Money Bill shall not be introduced in the Council of States."],
    te: ["పార్లమెంటులో ద్రవ్య బిల్లును ఎక్కడ ప్రవేశపెట్టవచ్చు?", ["రాజ్యసభలో మాత్రమే", "లోక్‌సభలో మాత్రమే", "ఏ సభలోనైనా", "సంయుక్త సమావేశంలో మాత్రమే"], "అధికరణ 109 ప్రకారం ద్రవ్య బిల్లును రాజ్యసభలో ప్రవేశపెట్టరాదు."],
    hi: ["संसद में धन विधेयक कहाँ पेश किया जा सकता है?", ["केवल राज्यसभा में", "केवल लोकसभा में", "किसी भी सदन में", "केवल संयुक्त बैठक में"], "अनुच्छेद 109 के अनुसार धन विधेयक राज्यसभा में पेश नहीं किया जाएगा।"],
  },
  {
    id: "demo-b-scjudge", nodes: ["upsc.pol.judiciary", "tg.pol.judiciary"], correct: 3, ref: "Constitution of India, Article 124(2)",
    en: ["Until what age does a Supreme Court judge hold office?", ["58 years", "60 years", "62 years", "65 years"], "Article 124(2) sets the age at sixty-five years."],
    te: ["సుప్రీంకోర్టు న్యాయమూర్తి ఏ వయస్సు వరకు పదవిలో ఉంటారు?", ["58 సంవత్సరాలు", "60 సంవత్సరాలు", "62 సంవత్సరాలు", "65 సంవత్సరాలు"], "అధికరణ 124(2) ఈ వయస్సును అరవై ఐదు సంవత్సరాలుగా నిర్ణయించింది."],
    hi: ["उच्चतम न्यायालय का न्यायाधीश किस आयु तक पद पर रहता है?", ["58 वर्ष", "60 वर्ष", "62 वर्ष", "65 वर्ष"], "अनुच्छेद 124(2) में यह आयु पैंसठ वर्ष है।"],
  },
  {
    id: "demo-b-73rd", nodes: ["upsc.pol.local", "tg.pol.local"], correct: 1, ref: "Constitution (Seventy-third Amendment) Act, 1992",
    en: ["Which amendment gave constitutional status to Panchayats?", ["42nd", "73rd", "74th", "86th"], "The 73rd Amendment added Part IX on Panchayats. The 74th covers municipalities."],
    te: ["పంచాయతీలకు రాజ్యాంగ హోదా కల్పించిన సవరణ ఏది?", ["42వ", "73వ", "74వ", "86వ"], "73వ సవరణ పంచాయతీలపై భాగం IXను చేర్చింది. 74వ సవరణ పురపాలక సంఘాలకు సంబంధించినది."],
    hi: ["किस संशोधन ने पंचायतों को संवैधानिक दर्जा दिया?", ["42वाँ", "73वाँ", "74वाँ", "86वाँ"], "73वें संशोधन ने पंचायतों पर भाग IX जोड़ा। 74वाँ नगरपालिकाओं से संबंधित है।"],
  },
  {
    id: "demo-b-352", nodes: ["upsc.pol.emergency"], correct: 0, ref: "Constitution of India, Article 352",
    en: ["Under which Article is a National Emergency proclaimed?", ["Article 352", "Article 356", "Article 360", "Article 368"], "Article 352 covers National Emergency. Article 356 covers failure of State machinery and 360 financial emergency."],
    te: ["జాతీయ అత్యవసర పరిస్థితిని ఏ అధికరణ కింద ప్రకటిస్తారు?", ["అధికరణ 352", "అధికరణ 356", "అధికరణ 360", "అధికరణ 368"], "అధికరణ 352 జాతీయ అత్యవసర పరిస్థితికి, 356 రాష్ట్ర యంత్రాంగ వైఫల్యానికి, 360 ఆర్థిక అత్యవసర పరిస్థితికి సంబంధించినవి."],
    hi: ["राष्ट्रीय आपातकाल की उद्घोषणा किस अनुच्छेद के तहत होती है?", ["अनुच्छेद 352", "अनुच्छेद 356", "अनुच्छेद 360", "अनुच्छेद 368"], "अनुच्छेद 352 राष्ट्रीय आपातकाल, 356 राज्य तंत्र की विफलता और 360 वित्तीय आपातकाल से संबंधित है।"],
  },
  {
    id: "demo-b-112", nodes: ["upsc.econ.budget", "tg.econ.growth"], correct: 2, ref: "Constitution of India, Article 112",
    en: ["What does the Constitution call the Union Budget?", ["Finance Bill", "Appropriation Bill", "Annual financial statement", "Economic Survey"], "Article 112 uses the words \"annual financial statement\"."],
    te: ["కేంద్ర బడ్జెట్‌ను రాజ్యాంగం ఏమని పేర్కొంటుంది?", ["ఆర్థిక బిల్లు", "ద్రవ్య వినియోగ బిల్లు", "వార్షిక ఆర్థిక నివేదిక", "ఆర్థిక సర్వే"], "అధికరణ 112 \"వార్షిక ఆర్థిక నివేదిక\" అనే పదాన్ని ఉపయోగిస్తుంది."],
    hi: ["संविधान में केंद्रीय बजट को क्या कहा गया है?", ["वित्त विधेयक", "विनियोग विधेयक", "वार्षिक वित्तीय विवरण", "आर्थिक सर्वेक्षण"], "अनुच्छेद 112 में \"वार्षिक वित्तीय विवरण\" शब्द का प्रयोग है।"],
  },
  {
    id: "demo-b-rbi1935", nodes: ["upsc.econ.banking", "tg.econ.banking"], correct: 1, ref: "Reserve Bank of India Act, 1934",
    en: ["In which year did the Reserve Bank of India begin operations?", same("1921", "1935", "1947", "1949"), "The RBI began operations on 1 April 1935 and was nationalised in 1949."],
    te: ["భారతీయ రిజర్వ్ బ్యాంక్ ఏ సంవత్సరంలో కార్యకలాపాలు ప్రారంభించింది?", same("1921", "1935", "1947", "1949"), "ఆర్‌బిఐ 1935 ఏప్రిల్ 1న ప్రారంభమై 1949లో జాతీయం చేయబడింది."],
    hi: ["भारतीय रिज़र्व बैंक ने किस वर्ष कार्य आरंभ किया?", same("1921", "1935", "1947", "1949"), "आरबीआई ने 1 अप्रैल 1935 को कार्य आरंभ किया और 1949 में उसका राष्ट्रीयकरण हुआ।"],
  },
  {
    id: "demo-b-sdg", nodes: ["upsc.econ.sustainable", "tg.econ.social"], correct: 2, ref: "UN General Assembly Resolution 70/1, 2015",
    en: ["How many Sustainable Development Goals did the UN adopt in 2015?", same("8", "15", "17", "21"), "The 2030 Agenda sets out 17 Sustainable Development Goals."],
    te: ["2015లో ఐక్యరాజ్యసమితి ఎన్ని సుస్థిర అభివృద్ధి లక్ష్యాలను ఆమోదించింది?", same("8", "15", "17", "21"), "2030 ఎజెండాలో 17 సుస్థిర అభివృద్ధి లక్ష్యాలు ఉన్నాయి."],
    hi: ["2015 में संयुक्त राष्ट्र ने कितने सतत विकास लक्ष्य अपनाए?", same("8", "15", "17", "21"), "2030 एजेंडा में 17 सतत विकास लक्ष्य हैं।"],
  },
  {
    id: "demo-b-producers", nodes: ["upsc.env.ecosystem", "tg.env.issues"], correct: 0, ref: "NCERT Class X, Science",
    en: ["Which organisms are the producers in a grassland food chain?", ["Grasses", "Grasshoppers", "Frogs", "Snakes"], "Green plants make their own food by photosynthesis, so they are producers."],
    te: ["గడ్డిభూమి ఆహార గొలుసులో ఉత్పత్తిదారులు ఏవి?", ["గడ్డి మొక్కలు", "మిడతలు", "కప్పలు", "పాములు"], "ఆకుపచ్చ మొక్కలు కిరణజన్య సంయోగక్రియ ద్వారా ఆహారాన్ని తయారు చేసుకుంటాయి కాబట్టి అవి ఉత్పత్తిదారులు."],
    hi: ["घासस्थल की खाद्य श्रृंखला में उत्पादक कौन हैं?", ["घास", "टिड्डे", "मेंढक", "साँप"], "हरे पौधे प्रकाश संश्लेषण से अपना भोजन बनाते हैं, इसलिए वे उत्पादक हैं।"],
  },
  {
    id: "demo-b-corbett", nodes: ["upsc.env.protected"], correct: 3, ref: "Corbett Tiger Reserve, Uttarakhand Forest Department",
    en: ["Which was India's first national park, set up in 1936?", ["Kaziranga", "Kanha", "Gir", "Jim Corbett"], "It was set up in 1936 as Hailey National Park and later renamed after Jim Corbett."],
    te: ["1936లో ఏర్పాటైన భారతదేశపు మొదటి జాతీయ పార్కు ఏది?", ["కజిరంగా", "కన్హా", "గిర్", "జిమ్ కార్బెట్"], "ఇది 1936లో హేలీ జాతీయ పార్కుగా ఏర్పడి, తరువాత జిమ్ కార్బెట్ పేరు పొందింది."],
    hi: ["1936 में स्थापित भारत का पहला राष्ट्रीय उद्यान कौन-सा था?", ["काज़ीरंगा", "कान्हा", "गिर", "जिम कॉर्बेट"], "यह 1936 में हेली राष्ट्रीय उद्यान के रूप में बना और बाद में इसका नाम जिम कॉर्बेट पर रखा गया।"],
  },
  {
    id: "demo-b-montreal", nodes: ["upsc.env.pollution", "tg.env.issues"], correct: 1, ref: "Montreal Protocol, 1987",
    en: ["The Montreal Protocol deals with substances that damage what?", ["Coral reefs", "The ozone layer", "Wetlands", "Topsoil"], "The 1987 protocol phases out substances that deplete the ozone layer."],
    te: ["మాంట్రియల్ ప్రోటోకాల్ దేనిని దెబ్బతీసే పదార్థాలకు సంబంధించినది?", ["పగడపు దిబ్బలు", "ఓజోన్ పొర", "చిత్తడి నేలలు", "పై నేల"], "1987 నాటి ఈ ప్రోటోకాల్ ఓజోన్ పొరను క్షీణింపజేసే పదార్థాలను దశలవారీగా తొలగిస్తుంది."],
    hi: ["मॉन्ट्रियल प्रोटोकॉल किसे हानि पहुँचाने वाले पदार्थों से संबंधित है?", ["प्रवाल भित्तियाँ", "ओज़ोन परत", "आर्द्रभूमि", "ऊपरी मृदा"], "1987 का यह प्रोटोकॉल ओज़ोन परत को क्षीण करने वाले पदार्थों को चरणबद्ध ढंग से हटाता है।"],
  },
  {
    id: "demo-b-vacuum", nodes: ["upsc.sci.physics", "tg.sci.general"], correct: 3, ref: "NCERT Class IX, Science",
    en: ["Sound cannot travel through which of these?", ["Steel", "Water", "Air", "Vacuum"], "Sound needs a material medium, so it cannot travel through a vacuum."],
    te: ["ధ్వని వీటిలో దేని గుండా ప్రయాణించలేదు?", ["ఉక్కు", "నీరు", "గాలి", "శూన్యం"], "ధ్వని ప్రయాణానికి యానకం అవసరం, కాబట్టి అది శూన్యంలో ప్రయాణించలేదు."],
    hi: ["ध्वनि इनमें से किसमें से होकर नहीं चल सकती?", ["इस्पात", "जल", "वायु", "निर्वात"], "ध्वनि को माध्यम चाहिए, इसलिए वह निर्वात में नहीं चल सकती।"],
  },
  {
    id: "demo-b-insulin", nodes: ["upsc.sci.biology", "tg.sci.general"], correct: 0, ref: "NCERT Class X, Science",
    en: ["Which organ produces insulin?", ["Pancreas", "Liver", "Kidney", "Thyroid"], "The pancreas releases insulin, which regulates blood sugar."],
    te: ["ఇన్సులిన్‌ను ఉత్పత్తి చేసే అవయవం ఏది?", ["క్లోమం", "కాలేయం", "మూత్రపిండం", "థైరాయిడ్"], "రక్తంలో చక్కెరను నియంత్రించే ఇన్సులిన్‌ను క్లోమం విడుదల చేస్తుంది."],
    hi: ["इंसुलिन किस अंग में बनता है?", ["अग्न्याशय", "यकृत", "वृक्क", "थायरॉइड"], "अग्न्याशय इंसुलिन छोड़ता है, जो रक्त शर्करा को नियंत्रित करता है।"],
  },
  {
    id: "demo-b-ph", nodes: ["upsc.sci.chemistry"], correct: 2, ref: "NCERT Class X, Science",
    en: ["What is the pH of a neutral solution at 25 °C?", same("0", "5", "7", "14"), "A neutral solution has a pH of 7 at 25 °C. Lower values are acidic."],
    te: ["25 °C వద్ద తటస్థ ద్రావణం pH ఎంత?", same("0", "5", "7", "14"), "25 °C వద్ద తటస్థ ద్రావణం pH 7. అంతకంటే తక్కువ విలువలు ఆమ్లత్వాన్ని సూచిస్తాయి."],
    hi: ["25 °C पर उदासीन विलयन का pH कितना होता है?", same("0", "5", "7", "14"), "25 °C पर उदासीन विलयन का pH 7 होता है। इससे कम मान अम्लीय होते हैं।"],
  },
  {
    id: "demo-b-chandrayaan", nodes: ["upsc.sci.space", "tg.sci.space"], correct: 2, ref: "ISRO, Chandrayaan-3 mission, 23 August 2023",
    en: ["Which Indian mission made a soft landing on the Moon in August 2023?", ["Chandrayaan-1", "Chandrayaan-2", "Chandrayaan-3", "Aditya-L1"], "Chandrayaan-3 landed on the Moon on 23 August 2023."],
    te: ["2023 ఆగస్టులో చంద్రునిపై సాఫ్ట్ ల్యాండింగ్ చేసిన భారత మిషన్ ఏది?", ["చంద్రయాన్-1", "చంద్రయాన్-2", "చంద్రయాన్-3", "ఆదిత్య-L1"], "చంద్రయాన్-3 2023 ఆగస్టు 23న చంద్రునిపై దిగింది."],
    hi: ["अगस्त 2023 में किस भारतीय मिशन ने चंद्रमा पर सॉफ्ट लैंडिंग की?", ["चंद्रयान-1", "चंद्रयान-2", "चंद्रयान-3", "आदित्य-L1"], "चंद्रयान-3 23 अगस्त 2023 को चंद्रमा पर उतरा।"],
  },
  {
    id: "demo-b-percent", nodes: ["upsc.csat.num.percent"], correct: 1, ref: "Worked arithmetic",
    en: ["What is 20% of 250?", same("25", "50", "75", "100"), "20% of 250 is 250 × 20 / 100 = 50."],
    te: ["250లో 20% ఎంత?", same("25", "50", "75", "100"), "250లో 20% = 250 × 20 / 100 = 50."],
    hi: ["250 का 20% कितना है?", same("25", "50", "75", "100"), "250 का 20% = 250 × 20 / 100 = 50."],
  },
  {
    id: "demo-b-lcm", nodes: ["upsc.csat.num.numbers"], correct: 2, ref: "Worked arithmetic",
    en: ["What is the least common multiple of 12 and 18?", same("6", "24", "36", "72"), "12 = 2² × 3 and 18 = 2 × 3², so the LCM is 2² × 3² = 36."],
    te: ["12, 18ల క.సా.గు. ఎంత?", same("6", "24", "36", "72"), "12 = 2² × 3, 18 = 2 × 3², కాబట్టి క.సా.గు. 2² × 3² = 36."],
    hi: ["12 और 18 का लघुत्तम समापवर्त्य क्या है?", same("6", "24", "36", "72"), "12 = 2² × 3 और 18 = 2 × 3², इसलिए LCM 2² × 3² = 36."],
  },
  {
    id: "demo-b-speed", nodes: ["upsc.csat.num.time-work"], correct: 3, ref: "Worked arithmetic",
    en: ["A bus travels at 60 km/h for 2 hours 30 minutes. How far does it go?", same("120 km", "130 km", "140 km", "150 km"), "Distance is 60 × 2.5 = 150 km."],
    te: ["ఒక బస్సు గంటకు 60 కి.మీ. వేగంతో 2 గంటల 30 నిమిషాలు ప్రయాణిస్తే ఎంత దూరం వెళ్తుంది?", same("120 km", "130 km", "140 km", "150 km"), "దూరం = 60 × 2.5 = 150 కి.మీ."],
    hi: ["एक बस 60 किमी/घंटा की चाल से 2 घंटे 30 मिनट चलती है। वह कितनी दूर जाएगी?", same("120 km", "130 km", "140 km", "150 km"), "दूरी = 60 × 2.5 = 150 किमी।"],
  },
  {
    id: "demo-b-coins", nodes: ["upsc.csat.num.probability"], correct: 1, ref: "Worked arithmetic",
    en: ["Two fair coins are tossed. What is the probability of two heads?", same("1/8", "1/4", "1/2", "3/4"), "One of the four equally likely outcomes is two heads, so it is 1/4."],
    te: ["రెండు నిష్పాక్షిక నాణేలను ఎగురవేస్తే రెండూ బొమ్మలు పడే సంభావ్యత ఎంత?", same("1/8", "1/4", "1/2", "3/4"), "నాలుగు సమసంభవ ఫలితాలలో ఒకటి రెండు బొమ్మలు, కాబట్టి సంభావ్యత 1/4."],
    hi: ["दो निष्पक्ष सिक्के उछाले जाते हैं। दोनों पर चित आने की प्रायिकता क्या है?", same("1/8", "1/4", "1/2", "3/4"), "चार समान संभावित परिणामों में से एक दो चित है, इसलिए प्रायिकता 1/4 है।"],
  },
  {
    id: "demo-b-series", nodes: ["upsc.csat.mental.series", "tg.reason.logic"], correct: 2, ref: "Worked reasoning",
    en: ["Which number comes next: 2, 6, 12, 20, ?", same("26", "28", "30", "32"), "The differences are 4, 6, 8, so the next is 10: 20 + 10 = 30."],
    te: ["తరువాత వచ్చే సంఖ్య ఏది: 2, 6, 12, 20, ?", same("26", "28", "30", "32"), "తేడాలు 4, 6, 8, కాబట్టి తరువాతది 10: 20 + 10 = 30."],
    hi: ["अगली संख्या कौन-सी है: 2, 6, 12, 20, ?", same("26", "28", "30", "32"), "अंतर 4, 6, 8 हैं, इसलिए अगला 10 है: 20 + 10 = 30."],
  },
  {
    id: "demo-b-direction", nodes: ["upsc.csat.mental.direction", "tg.reason.logic"], correct: 0, ref: "Worked reasoning",
    en: ["Ravi faces north and turns right twice. Which way does he face now?", ["South", "East", "West", "North"], "North to east, then east to south."],
    te: ["రవి ఉత్తరం వైపు నిలబడి రెండుసార్లు కుడివైపు తిరిగాడు. ఇప్పుడు ఏ దిశలో ఉన్నాడు?", ["దక్షిణం", "తూర్పు", "పడమర", "ఉత్తరం"], "ఉత్తరం నుండి తూర్పు, తరువాత తూర్పు నుండి దక్షిణం."],
    hi: ["रवि उत्तर की ओर मुख करके दो बार दाएँ मुड़ता है। अब उसका मुख किस ओर है?", ["दक्षिण", "पूर्व", "पश्चिम", "उत्तर"], "उत्तर से पूर्व, फिर पूर्व से दक्षिण।"],
  },
  {
    id: "demo-b-average", nodes: ["upsc.csat.num.di", "tg.reason.di"], correct: 1, ref: "Worked arithmetic",
    en: ["A shop sold 10, 20, 30 and 40 books on four days. What was the daily average?", same("20", "25", "30", "35"), "The total is 100 over 4 days, so the average is 25."],
    te: ["ఒక దుకాణం నాలుగు రోజుల్లో 10, 20, 30, 40 పుస్తకాలు అమ్మింది. రోజువారీ సగటు ఎంత?", same("20", "25", "30", "35"), "4 రోజుల్లో మొత్తం 100, కాబట్టి సగటు 25."],
    hi: ["एक दुकान ने चार दिनों में 10, 20, 30 और 40 पुस्तकें बेचीं। दैनिक औसत क्या था?", same("20", "25", "30", "35"), "4 दिनों का कुल 100 है, इसलिए औसत 25 है।"],
  },
  {
    id: "demo-b-syllogism", nodes: ["upsc.csat.reason.syllogism", "tg.reason.logic"], correct: 0, ref: "Worked reasoning",
    en: ["All roses are flowers. All flowers are plants. What must be true?", ["All roses are plants", "All plants are roses", "No plant is a rose", "All plants are flowers"], "Roses are inside flowers and flowers are inside plants, so all roses are plants."],
    te: ["అన్ని గులాబీలు పువ్వులు. అన్ని పువ్వులు మొక్కలు. ఏది తప్పనిసరిగా నిజం?", ["అన్ని గులాబీలు మొక్కలు", "అన్ని మొక్కలు గులాబీలు", "ఏ మొక్కా గులాబీ కాదు", "అన్ని మొక్కలు పువ్వులు"], "గులాబీలు పువ్వులలో, పువ్వులు మొక్కలలో ఉంటాయి కాబట్టి అన్ని గులాబీలు మొక్కలే."],
    hi: ["सभी गुलाब फूल हैं। सभी फूल पौधे हैं। क्या अनिवार्यतः सत्य है?", ["सभी गुलाब पौधे हैं", "सभी पौधे गुलाब हैं", "कोई पौधा गुलाब नहीं है", "सभी पौधे फूल हैं"], "गुलाब फूलों में और फूल पौधों में आते हैं, इसलिए सभी गुलाब पौधे हैं।"],
  },
  {
    id: "demo-b-tg-formation", nodes: ["tg.hist.movement"], correct: 1, ref: "Andhra Pradesh Reorganisation Act, 2014",
    en: ["On which date was Telangana formed as a State?", ["1 November 1956", "2 June 2014", "15 August 2014", "26 January 2015"], "2 June 2014 was the appointed day under the Reorganisation Act."],
    te: ["తెలంగాణ రాష్ట్రం ఏ తేదీన ఏర్పడింది?", ["1 నవంబర్ 1956", "2 జూన్ 2014", "15 ఆగస్టు 2014", "26 జనవరి 2015"], "పునర్వ్యవస్థీకరణ చట్టం ప్రకారం 2 జూన్ 2014 నియమిత దినం."],
    hi: ["तेलंगाना राज्य का गठन किस तिथि को हुआ?", ["1 नवंबर 1956", "2 जून 2014", "15 अगस्त 2014", "26 जनवरी 2015"], "पुनर्गठन अधिनियम के तहत 2 जून 2014 नियत दिन था।"],
  },
  {
    id: "demo-b-bathukamma", nodes: ["tg.soc.festivals"], correct: 2, ref: "Government of Telangana, State festivals",
    en: ["Which Telangana festival is celebrated with stacked arrangements of flowers?", ["Bonalu", "Ugadi", "Bathukamma", "Sammakka Saralamma Jatara"], "Women arrange seasonal flowers in layers for Bathukamma."],
    te: ["పువ్వులను పొరలుగా పేర్చి జరుపుకునే తెలంగాణ పండుగ ఏది?", ["బోనాలు", "ఉగాది", "బతుకమ్మ", "సమ్మక్క సారలమ్మ జాతర"], "బతుకమ్మ కోసం మహిళలు కాలానుగుణ పువ్వులను పొరలుగా పేరుస్తారు."],
    hi: ["तेलंगाना का कौन-सा त्योहार फूलों को परतों में सजाकर मनाया जाता है?", ["बोनालु", "उगादि", "बतुकम्मा", "सम्मक्का सारलम्मा जातरा"], "बतुकम्मा में महिलाएँ मौसमी फूलों को परतों में सजाती हैं।"],
  },
  {
    id: "demo-b-ramappa", nodes: ["tg.hist.kakatiya"], correct: 0, ref: "UNESCO World Heritage List, 2021",
    en: ["Which Kakatiya temple became a UNESCO World Heritage Site in 2021?", ["Ramappa Temple", "Thousand Pillar Temple", "Bhadrakali Temple", "Yadadri Temple"], "The Kakatiya Rudreshwara (Ramappa) Temple at Palampet was inscribed in 2021."],
    te: ["2021లో యునెస్కో ప్రపంచ వారసత్వ ప్రదేశంగా గుర్తింపు పొందిన కాకతీయ ఆలయం ఏది?", ["రామప్ప ఆలయం", "వేయి స్తంభాల గుడి", "భద్రకాళి ఆలయం", "యాదాద్రి ఆలయం"], "పాలంపేటలోని కాకతీయ రుద్రేశ్వర (రామప్ప) ఆలయం 2021లో జాబితాలో చేరింది."],
    hi: ["2021 में कौन-सा काकतीय मंदिर यूनेस्को विश्व धरोहर स्थल बना?", ["रामप्पा मंदिर", "हज़ार स्तंभ मंदिर", "भद्रकाली मंदिर", "यादाद्री मंदिर"], "पालमपेट का काकतीय रुद्रेश्वर (रामप्पा) मंदिर 2021 में सूची में शामिल हुआ।"],
  },
  {
    id: "demo-b-nsagar", nodes: ["tg.geo.telangana"], correct: 1, ref: "Nagarjuna Sagar Project, Krishna basin",
    en: ["The Nagarjuna Sagar dam is built on which river?", ["Godavari", "Krishna", "Manjira", "Musi"], "Nagarjuna Sagar is on the Krishna, between Telangana and Andhra Pradesh."],
    te: ["నాగార్జున సాగర్ ఆనకట్ట ఏ నదిపై నిర్మించబడింది?", ["గోదావరి", "కృష్ణా", "మంజీరా", "మూసీ"], "నాగార్జున సాగర్ తెలంగాణ, ఆంధ్రప్రదేశ్ మధ్య కృష్ణా నదిపై ఉంది."],
    hi: ["नागार्जुन सागर बाँध किस नदी पर बना है?", ["गोदावरी", "कृष्णा", "मंजीरा", "मूसी"], "नागार्जुन सागर तेलंगाना और आंध्र प्रदेश के बीच कृष्णा नदी पर है।"],
  },
  {
    id: "demo-b-rti", nodes: ["tg.gov.accountability", "upsc.pol.policy"], correct: 2, ref: "Right to Information Act, 2005, Section 7(1)",
    en: ["Within how many days must a normal RTI request be answered?", same("7", "15", "30", "90"), "Section 7(1) sets 30 days, or 48 hours where life or liberty is concerned."],
    te: ["సాధారణ ఆర్‌టిఐ దరఖాస్తుకు ఎన్ని రోజుల్లో సమాధానం ఇవ్వాలి?", same("7", "15", "30", "90"), "సెక్షన్ 7(1) ప్రకారం 30 రోజులు; ప్రాణం లేదా స్వేచ్ఛకు సంబంధించినదైతే 48 గంటలు."],
    hi: ["सामान्य आरटीआई आवेदन का उत्तर कितने दिनों में देना होता है?", same("7", "15", "30", "90"), "धारा 7(1) में 30 दिन हैं; जीवन या स्वतंत्रता से जुड़े मामलों में 48 घंटे।"],
  },
  {
    id: "demo-b-unhq", nodes: ["tg.ir.orgs", "upsc.current.world"], correct: 0, ref: "United Nations, Headquarters",
    en: ["Where is the headquarters of the United Nations?", ["New York", "Geneva", "Vienna", "Paris"], "The UN headquarters is in New York. Geneva and Vienna host other UN offices."],
    te: ["ఐక్యరాజ్యసమితి ప్రధాన కార్యాలయం ఎక్కడ ఉంది?", ["న్యూయార్క్", "జెనీవా", "వియన్నా", "పారిస్"], "ఐరాస ప్రధాన కార్యాలయం న్యూయార్క్‌లో ఉంది. జెనీవా, వియన్నాలో ఇతర కార్యాలయాలు ఉన్నాయి."],
    hi: ["संयुक्त राष्ट्र का मुख्यालय कहाँ है?", ["न्यूयॉर्क", "जिनेवा", "वियना", "पेरिस"], "संयुक्त राष्ट्र का मुख्यालय न्यूयॉर्क में है। जिनेवा और वियना में अन्य कार्यालय हैं।"],
  },
  {
    id: "demo-b-ndma", nodes: ["tg.env.disaster"], correct: 3, ref: "Disaster Management Act, 2005, Section 3",
    en: ["Who chairs the National Disaster Management Authority?", ["President", "Home Minister", "Cabinet Secretary", "Prime Minister"], "Section 3 of the Act makes the Prime Minister the ex officio Chairperson."],
    te: ["జాతీయ విపత్తు నిర్వహణ ప్రాధికార సంస్థకు ఎవరు అధ్యక్షత వహిస్తారు?", ["రాష్ట్రపతి", "హోం మంత్రి", "కేబినెట్ కార్యదర్శి", "ప్రధానమంత్రి"], "చట్టంలోని సెక్షన్ 3 ప్రకారం ప్రధానమంత్రి ఎక్స్-అఫీషియో అధ్యక్షుడు."],
    hi: ["राष्ट्रीय आपदा प्रबंधन प्राधिकरण का अध्यक्ष कौन होता है?", ["राष्ट्रपति", "गृह मंत्री", "मंत्रिमंडल सचिव", "प्रधानमंत्री"], "अधिनियम की धारा 3 के अनुसार प्रधानमंत्री पदेन अध्यक्ष होते हैं।"],
  },
  {
    id: "demo-b-rpwd", nodes: ["tg.excl.disability"], correct: 1, ref: "Rights of Persons with Disabilities Act, 2016, Schedule",
    en: ["How many specified disabilities does the 2016 Act on the rights of persons with disabilities list?", same("7", "21", "28", "35"), "The 2016 Act lists 21 specified disabilities. The 1995 Act listed seven."],
    te: ["దివ్యాంగుల హక్కుల చట్టం 2016 ఎన్ని నిర్దిష్ట వైకల్యాలను పేర్కొంటుంది?", same("7", "21", "28", "35"), "2016 చట్టం 21 నిర్దిష్ట వైకల్యాలను పేర్కొంటుంది. 1995 చట్టంలో ఏడు ఉన్నాయి."],
    hi: ["दिव्यांगजन अधिकार अधिनियम 2016 में कितनी निर्दिष्ट दिव्यांगताएँ हैं?", same("7", "21", "28", "35"), "2016 के अधिनियम में 21 निर्दिष्ट दिव्यांगताएँ हैं। 1995 के अधिनियम में सात थीं।"],
  },
];

/** Translations missing from the first demo questions. */
export const EXTRA_TRANSLATIONS: Record<string, { te?: Text; hi?: Text }> = {
  "demo-q-art19-assembly": {
    te: ["అధికరణ 19(1)(b) పౌరులకు ఏ విధంగా సమావేశమయ్యే హక్కును ఇస్తుంది?", ["ముందస్తు వ్రాతపూర్వక అనుమతితో మాత్రమే", "ప్రైవేట్ ప్రాంగణంలో మాత్రమే", "శాంతియుతంగా, ఆయుధాలు లేకుండా", "ఎన్నికల సమయంలో మాత్రమే"], "అధికరణ 19(1)(b) శాంతియుతంగా, ఆయుధాలు లేకుండా సమావేశమయ్యే హక్కును క్లాజ్ (3) పరిమితులకు లోబడి రక్షిస్తుంది."],
    hi: ["अनुच्छेद 19(1)(ख) नागरिकों को किस प्रकार सम्मेलन करने का अधिकार देता है?", ["केवल पूर्व लिखित अनुमति से", "केवल निजी परिसर में", "शांतिपूर्वक और बिना हथियारों के", "केवल चुनाव के दौरान"], "अनुच्छेद 19(1)(ख) खंड (3) के युक्तियुक्त निर्बंधनों के अधीन शांतिपूर्वक और निरायुध सम्मेलन का अधिकार देता है।"],
  },
  "demo-q-art14-phrases": {
    te: ["\"చట్టం ముందు సమానత్వం\", \"చట్టాల సమాన రక్షణ\" రెండూ ఏ అధికరణలో ఉన్నాయి?", ["అధికరణ 14", "అధికరణ 16", "అధికరణ 19", "అధికరణ 21"], "రెండు పదబంధాలు అధికరణ 14లో ఉన్నాయి. ఇది పౌరులకే కాక ప్రతి వ్యక్తికీ వర్తిస్తుంది."],
    hi: ["किस अनुच्छेद में \"विधि के समक्ष समता\" और \"विधियों का समान संरक्षण\" दोनों हैं?", ["अनुच्छेद 14", "अनुच्छेद 16", "अनुच्छेद 19", "अनुच्छेद 21"], "दोनों पद अनुच्छेद 14 में हैं, जो केवल नागरिकों पर नहीं, हर व्यक्ति पर लागू होता है।"],
  },
  "demo-q-art21-procedure": {
    te: ["అధికరణ 21 ప్రకారం ఒక వ్యక్తి ప్రాణాన్ని లేదా వ్యక్తిగత స్వేచ్ఛను దేని ప్రకారం మాత్రమే హరించవచ్చు?", ["పార్లమెంటు తీర్మానం", "చట్టం ద్వారా ఏర్పరచిన పద్ధతి", "రాష్ట్రపతి ఉత్తర్వు", "రాష్ట్ర మంత్రివర్గ నిర్ణయం"], "అధికరణ 21 \"చట్టం ద్వారా ఏర్పరచిన పద్ధతి\" అనే పదాలను ఉపయోగిస్తుంది."],
    hi: ["अनुच्छेद 21 के अनुसार किसी व्यक्ति को प्राण या दैहिक स्वतंत्रता से केवल किसके अनुसार वंचित किया जा सकता है?", ["संसद का संकल्प", "विधि द्वारा स्थापित प्रक्रिया", "राष्ट्रपति का आदेश", "राज्य मंत्रिमंडल का निर्णय"], "अनुच्छेद 21 में \"विधि द्वारा स्थापित प्रक्रिया\" शब्द हैं।"],
  },
  "demo-q-art32-soul": {
    te: ["రాజ్యాంగ పరిహారాల హక్కును రాజ్యాంగానికి హృదయం, ఆత్మ అని ఎవరు వర్ణించారు?", ["జవహర్‌లాల్ నెహ్రూ", "రాజేంద్ర ప్రసాద్", "సర్దార్ పటేల్", "బి. ఆర్. అంబేద్కర్"], "అధికరణ 32గా మారిన నిబంధన గురించి డాక్టర్ అంబేద్కర్ రాజ్యాంగ సభలో ఇలా అన్నారు."],
    hi: ["संवैधानिक उपचारों के अधिकार को संविधान का हृदय और आत्मा किसने कहा?", ["जवाहरलाल नेहरू", "राजेंद्र प्रसाद", "सरदार पटेल", "बी. आर. अंबेडकर"], "डॉ. अंबेडकर ने संविधान सभा में उस प्रावधान के बारे में यह कहा जो अनुच्छेद 32 बना।"],
  },
  "demo-q-art21a-age": {
    te: ["అధికరణ 21A ఏ వయస్సు పిల్లలకు ఉచిత, నిర్బంధ విద్యను అందిస్తుంది?", ["3 నుండి 10 సంవత్సరాలు", "6 నుండి 14 సంవత్సరాలు", "5 నుండి 16 సంవత్సరాలు", "6 నుండి 18 సంవత్సరాలు"], "అధికరణ 21A ఆరు నుండి పద్నాలుగు సంవత్సరాల పిల్లలందరికీ వర్తిస్తుంది."],
    hi: ["अनुच्छेद 21क किस आयु वर्ग के बच्चों को निःशुल्क और अनिवार्य शिक्षा देता है?", ["3 से 10 वर्ष", "6 से 14 वर्ष", "5 से 16 वर्ष", "6 से 18 वर्ष"], "अनुच्छेद 21क छह से चौदह वर्ष के सभी बच्चों पर लागू होता है।"],
  },
  "demo-q-art16-scope": {
    te: ["అధికరణ 16 ఏ రంగంలో సమాన అవకాశానికి హామీ ఇస్తుంది?", ["ప్రైవేట్ ఒప్పందాలు", "మత బోధన", "ప్రభుత్వ ఉద్యోగం", "విదేశీ ప్రయాణం"], "అధికరణ 16(1) రాజ్యం కింద ఉన్న ఉద్యోగం లేదా నియామకానికి సంబంధించినది."],
    hi: ["अनुच्छेद 16 किस क्षेत्र में अवसर की समानता की गारंटी देता है?", ["निजी अनुबंध", "धार्मिक शिक्षा", "लोक नियोजन", "विदेश यात्रा"], "अनुच्छेद 16(1) राज्य के अधीन नियोजन या नियुक्ति से संबंधित है।"],
  },
  "demo-q-tg-kakatiya": {
    te: ["తెలంగాణలో సైనిక మరియు భూ పరిపాలనకు చెందిన నాయంకర విధానం ఏ రాజవంశ కాలంలో ప్రసిద్ధి చెందింది?", ["శాతవాహనులు", "కాకతీయులు", "కుతుబ్ షాహీలు", "అసఫ్ జాహీలు"], "కాకతీయ పాలకులు, ముఖ్యంగా రుద్రమదేవి, ప్రతాపరుద్రుడు, నాయంకర విధానంలో సైనిక మండలాలను ఏర్పాటు చేశారు."],
    hi: ["तेलंगाना में सैन्य और भूमि प्रशासन की नायंकर व्यवस्था किस राजवंश के अधीन प्रमुख थी?", ["सातवाहन", "काकतीय", "कुतुब शाही", "आसफ़ जाही"], "काकतीय शासकों, विशेषकर रुद्रमा देवी और प्रतापरुद्र, ने नायंकर व्यवस्था में सैन्य जागीरें संगठित कीं।"],
  },
};
