/**
 * Mithran Automations — Multilingual Website Translator (EN / TA / HI / ML)
 * Default language: English ('en')
 * Persists selected language across all 5 pages via localStorage.
 */

(function () {
  const TRANSLATIONS = {
    en: {
      nav_home: 'Home',
      nav_solutions: 'Solutions',
      nav_industries: 'Industries',
      nav_about: 'About Mithran',
      nav_contact: 'Contact',
      nav_book: 'Book 15-Min Sync',

      hero_pill: 'AI & BUSINESS PROCESS AUTOMATION · MULTILINGUAL SYSTEMS',
      hero_title: 'Intelligent Automation Systems Built for <em>Real-World</em> Operations.',
      hero_sub: "I'm <strong>Mithran</strong>, Lead Automation Architect at <strong>Mithran Automations</strong>. We turn repetitive manual workflows, slow DM responses, and disconnected spreadsheets into 24/7 intelligent automation systems for manufacturing, retail, and service businesses.",
      hero_lang_label: 'Language:',
      cta_book: 'Book a 15-Min Google Meet',
      cta_wa: 'Message on WhatsApp',
      cta_ig: 'DM on Instagram',

      arch_title: 'SYSTEM ARCHITECTURE · LIVE PATTERN',
      arch_sim: 'Simulated Demo',
      arch_step1_title: 'Inbound Channel',
      arch_step1_desc: 'Website / Instagram DM / WhatsApp',
      arch_step2_title: 'AI Consultant',
      arch_step2_desc: 'Multilingual AI Engine (EN / TA / HI / ML)',
      arch_step3_title: 'Lead & CRM Sync',
      arch_step3_desc: 'Google Sheets + Owner Summary',
      arch_step4_title: 'Instant Action',
      arch_step4_desc: 'Telegram Bot Alert + Opt-In Follow-Up',
      arch_replay: 'Replay Flow',

      hub_pill: 'Directory',
      hub_title: 'Explore Mithran Automations',
      hub_sub: 'Browse our core automation capabilities, South India industry blueprints, founder background, or book a 15-minute discovery sync.',
      hub_sol_title: 'Automation Systems',
      hub_sol_desc: 'Instagram & WhatsApp AI agents, Google Sheets + Telegram pipelines, custom workflow pipelines, and engineering.',
      hub_ind_title: 'South India Blueprints',
      hub_ind_desc: 'Workflow architectures for Textiles, Food & FMCG, Automotive, Jewellery, Healthcare, Solar, and more.',
      hub_about_title: 'Mithran & Process',
      hub_about_desc: 'Meet the Lead Automation Architect, capability stack, and our 3-step engagement process.',
      hub_contact_title: 'Book 15-Min Sync',
      hub_contact_desc: 'Direct WhatsApp, Instagram DM, Google Meet booking form, and workflow assessment.',

      sol_pill: 'Core Automation Capabilities',
      sol_title: 'Business <span class="brand-gradient-text">Automation</span> Systems',
      sol_sub: 'Built on official APIs, clean data ownership, Google Sheets CRM sync, and instant Telegram owner alerts.',
      sol_cap1_title: 'AI DM & Conversational Sales Agents',
      sol_cap1_desc: '24/7 multilingual customer engagement on Instagram, Website & WhatsApp (English, Tamil, Hindi, Malayalam). Understands business intent naturally, recommends relevant workflows, and captures qualified leads without robotic scripts.',
      sol_cap2_title: 'End-to-End Lead Capture & CRM Pipelines',
      sol_cap2_desc: 'Automatically extracts buyer name, industry, requirement, and consent, syncs directly into structured Google Sheets / CRMs, and sends instant structured alerts to your Telegram Bot.',
      sol_cap3_title: 'Workflow & Operations Automation',
      sol_cap3_desc: 'Connects disconnected spreadsheets, order forms, inventory logs, and notifications into automated daily reporting and status tracking.',
      sol_cap4_title: 'Opt-In Follow-Up & Retention Systems',
      sol_cap4_desc: 'Policy-compliant Instagram 24-hour window handling and opt-in WhatsApp follow-ups so high-intent enquiries never go cold.',

      ind_pill: 'South India Industry Blueprints',
      ind_title: 'Top 10 Industries Across <span class="brand-gradient-text">South India</span>',
      ind_sub: 'Automation blueprints built for high-concentration industries across Tamil Nadu, Kerala, Karnataka, Andhra Pradesh, and Telangana.',
      ind_discuss: 'Discuss This Blueprint',

      about_pill: 'About Mithran',
      about_title: 'Practical AI Engineering Built for <span class="brand-gradient-text">Ground-Level</span> Operations',
      about_desc: 'I bridge modern AI engineering with practical, ground-level business workflows across Tamil Nadu and India. Instead of selling bloated software or generic templates, I architect lean, reliable automation systems tailored to how your team already communicates on WhatsApp, Instagram, Telegram, and spreadsheets.',
      proc_pill: 'Engagement Process',
      proc_title: 'How We Work',
      proc_sub: 'A structured, three-step consulting flow designed to move from manual bottlenecks to live automation cleanly.',

      contact_pill: 'Discovery & Direct Contact',
      contact_title: 'Ready to Automate Your <span class="brand-gradient-text">Next Workflow</span>?',
      contact_sub: 'Book a 15-minute Google Meet discovery sync or start an instant consultation via WhatsApp or Instagram DM.',
      form_title: 'Book Your 15-Minute Discovery Sync',
      form_submit: 'Book 15-Min Sync',

      cookie_title: 'Cookie Preferences',
      cookie_desc: 'We use essential cookies to remember your display and language preferences and ensure smooth site navigation.',
      cookie_accept: 'Accept Cookies',
      cookie_essential: 'Essential Only'
    },

    ta: {
      nav_home: 'முகப்பு',
      nav_solutions: 'தீர்வுகள்',
      nav_industries: 'தொழில்கள்',
      nav_about: 'மித்ரன் பற்றி',
      nav_contact: 'தொடர்பு',
      nav_book: '15-நிமிட சந்திப்பு',

      hero_pill: 'AI & வணிக செயல்முறை ஆட்டோமேஷன் · பன்மொழி அமைப்புகள்',
      hero_title: 'உண்மையான வணிக செயல்பாடுகளுக்காக உருவாக்கப்பட்ட <em>அறிவார்ந்த ஆட்டோமேஷன்</em>.',
      hero_sub: 'நான் <strong>மித்ரன்</strong>, <strong>Mithran Automations</strong> நிறுவனத்தின் முதன்மை ஆட்டோமேஷன் ஆர்க்கிடெக்ட். உற்பத்தி, சில்லறை மற்றும் சேவை நிறுவனங்களுக்கான கையேடு பணிகள், மெதுவான DM பதில்கள் மற்றும் எக்செல் பணிகளை 24/7 தானியங்கி அமைப்புகளாக மாற்றுகிறோம்.',
      hero_lang_label: 'மொழி:',
      cta_book: '15-நிமிட Google Meet பதிவு செய்க',
      cta_wa: 'WhatsApp-ல் பேசவும்',
      cta_ig: 'Instagram DM',

      arch_title: 'கணினி கட்டமைப்பு · நேரடி மாதிரி',
      arch_sim: 'மாதிரி காட்சி',
      arch_step1_title: 'உள்வரும் சேனல்',
      arch_step1_desc: 'இணையதளம் / Instagram DM / WhatsApp',
      arch_step2_title: 'AI ஆலோசகர்',
      arch_step2_desc: 'பன்மொழி AI இயந்திரம் (EN / TA / HI / ML)',
      arch_step3_title: 'CRM & பதிவு',
      arch_step3_desc: 'Google Sheets + உரிமையாளர் சுருக்கம்',
      arch_step4_title: 'உடனடி நடவடிக்கை',
      arch_step4_desc: 'Telegram எச்சரிக்கை + WhatsApp பின்தொடர்தல்',
      arch_replay: 'மீண்டும் இயக்குக',

      hub_pill: 'பகுதிகள்',
      hub_title: 'Mithran Automations சேவைகள்',
      hub_sub: 'எங்கள் முக்கிய ஆட்டோமேஷன் தீர்வுகள், தென்னிந்திய தொழில் திட்டங்கள் மற்றும் 15-நிமிட ஆலோசனை முன்பதிவைப் பார்க்கவும்.',
      hub_sol_title: 'ஆட்டோமேஷன் அமைப்புகள்',
      hub_sol_desc: 'Instagram & WhatsApp AI முகவர்கள், Google Sheets + Telegram இணைப்புகள் மற்றும் தனிப்பயன் மென்பொருள்.',
      hub_ind_title: 'தென்னிந்திய தொழில்கள்',
      hub_ind_desc: 'ஜவுளி, உணவு & FMCG, ஆட்டோமொபைல், நகைக்கடை, மருத்துவம் மற்றும் சோலார் துறைகளுக்கான தீர்வுகள்.',
      hub_about_title: 'மித்ரன் & செயல்முறை',
      hub_about_desc: 'முதன்மை ஆட்டோமேஷன் ஆர்க்கிடெக்ட் மற்றும் எங்கள் 3-படி பணி முறையைப் பற்றி அறியவும்.',
      hub_contact_title: '15-நிமிட சந்திப்பு',
      hub_contact_desc: 'நேரடி WhatsApp, Instagram DM மற்றும் Google Meet முன்பதிவு படிவம்.',

      sol_pill: 'முக்கிய ஆட்டோமேஷன் திறன்கள்',
      sol_title: 'வணிக <span class="brand-gradient-text">ஆட்டோமேஷன்</span> அமைப்புகள்',
      sol_sub: 'அதிகாரப்பூர்வ API-கள், Google Sheets CRM மற்றும் உடனடி Telegram எச்சரிக்கைகளுடன் உருவாக்கப்பட்டது.',
      sol_cap1_title: 'AI DM & உரையாடல் விற்பனை முகவர்கள்',
      sol_cap1_desc: 'Instagram, இணையதளம் மற்றும் WhatsApp-ல் 24/7 தமிழ், ஆங்கிலம், இந்தி மற்றும் மலையாளத்தில் வாடிக்கையாளர்களுடன் இயல்பாக உரையாடி Leads சேகரிக்கிறது.',
      sol_cap2_title: 'முழுமையான Lead சேகரிப்பு & CRM இணைப்பு',
      sol_cap2_desc: 'வாடிக்கையாளர் பெயர், தொழில் மற்றும் தேவையைத் தானாகப் பிரித்தெடுத்து Google Sheets-ல் சேமித்து, Telegram-க்கு உடனடி தகவல் அனுப்புகிறது.',
      sol_cap3_title: 'பணி & செயல்பாட்டு ஆட்டோமேஷன்',
      sol_cap3_desc: 'தனித்தனி எக்செல் கோப்புகள், ஆர்டர் படிவங்கள் மற்றும் சரக்குப் பதிவுகளை ஒன்றாக இணைத்து தினசரி அறிக்கைகளைத் தானியங்குபடுத்துகிறது.',
      sol_cap4_title: 'Opt-In பின்தொடர்தல் அமைப்புகள்',
      sol_cap4_desc: 'விதிகளுக்கு உட்பட்ட Instagram 24-மணி நேர பதில் மற்றும் WhatsApp பின்தொடர்தல் மூலம் எந்த விசாரணையும் தவறவிடப்படாது.',

      ind_pill: 'தென்னிந்திய தொழில் திட்டங்கள்',
      ind_title: '<span class="brand-gradient-text">தென்னிந்தியாவின்</span> சிறந்த 10 தொழில்கள்',
      ind_sub: 'தமிழ்நாடு, கேரளா, கர்நாடகா, ஆந்திரா மற்றும் தெலுங்கானாவில் உள்ள முக்கிய தொழில்களுக்கான ஆட்டோமேஷன் திட்டங்கள்.',
      ind_discuss: 'இந்த திட்டத்தைப் பற்றி பேசவும்',

      about_pill: 'மித்ரன் பற்றி',
      about_title: 'நடைமுறை வணிகங்களுக்கான <span class="brand-gradient-text">AI பொறியியல்</span>',
      about_desc: 'தமிழ்நாடு மற்றும் இந்தியா முழுவதும் உள்ள வணிகங்களின் அன்றாட செயல்பாடுகளுக்கு ஏற்ப எளிமையான, நம்பகமான ஆட்டோமேஷன் அமைப்புகளை WhatsApp, Instagram, Telegram மற்றும் Google Sheets-ல் உருவாக்குகிறேன்.',
      proc_pill: 'பணி முறை',
      proc_title: 'நாம் எவ்வாறு செயல்படுகிறோம்',
      proc_sub: 'உங்கள் கையேடு பணிகளைத் தானியங்கி அமைப்பாக மாற்றும் 3-படி ஆலோசனை முறை.',

      contact_pill: 'நேரடி தொடர்பு',
      contact_title: 'உங்கள் பணியை <span class="brand-gradient-text">ஆட்டோமேட்</span> செய்யத் தயாரா?',
      contact_sub: '15-நிமிட Google Meet சந்திப்பைப் பதிவு செய்யவும் அல்லது WhatsApp / Instagram மூலம் உடனடியாகத் தொடர்பு கொள்ளவும்.',
      form_title: '15-நிமிட ஆலோசனை சந்திப்பைப் பதிவு செய்க',
      form_submit: '15-நிமிட சந்திப்பைப் பதிவு செய்க',

      cookie_title: 'குக்கீ விருப்பங்கள்',
      cookie_desc: 'உங்கள் மொழி மற்றும் திரை விருப்பங்களைச் சேமிக்க அத்தியாவசிய குக்கீகளைப் பயன்படுத்துகிறோம்.',
      cookie_accept: 'குக்கீகளை ஏற்கவும்',
      cookie_essential: 'அத்தியாவசியம் மட்டும்'
    },

    hi: {
      nav_home: 'होम',
      nav_solutions: 'समाधान',
      nav_industries: 'उद्योग',
      nav_about: 'मिथ्रन के बारे में',
      nav_contact: 'संपर्क',
      nav_book: '15-मिनट मीटिंग बुक करें',

      hero_pill: 'AI और बिज़नेस प्रोसेस ऑटोमेशन · बहुभाषी सिस्टम',
      hero_title: 'वास्तविक व्यावसायिक संचालन के लिए निर्मित <em>इंटेलिजेंट ऑटोमेशन</em>।',
      hero_sub: 'मैं <strong>मिथ्रन</strong> हूँ, <strong>Mithran Automations</strong> का लीड ऑटोमेशन आर्किटेक्ट। हम मैन्युफैक्चरिंग, रिटेल और सर्विस व्यवसायों के दोहराव वाले काम, धीमे DM रिप्लाई और स्प्रेडशीट को 24/7 ऑटोमेशन सिस्टम में बदलते हैं।',
      hero_lang_label: 'भाषा:',
      cta_book: '15-मिनट Google Meet बुक करें',
      cta_wa: 'WhatsApp पर संदेश भेजें',
      cta_ig: 'Instagram DM',

      arch_title: 'सिस्टम आर्किटेक्चर · लाइव पैटर्न',
      arch_sim: 'सिम्युलेटेड डेमो',
      arch_step1_title: 'इनबाउंड चैनल',
      arch_step1_desc: 'वेबसाइट / Instagram DM / WhatsApp',
      arch_step2_title: 'AI कंसल्टेंट',
      arch_step2_desc: 'बहुभाषी AI इंजन (EN / TA / HI / ML)',
      arch_step3_title: 'लीड और CRM सिंक',
      arch_step3_desc: 'Google Sheets + सारांश',
      arch_step4_title: 'तुरंत कार्रवाई',
      arch_step4_desc: 'Telegram अलर्ट + WhatsApp फॉलो-अप',
      arch_replay: 'दोबारा चलाएं',

      hub_pill: 'डायरेक्टरी',
      hub_title: 'Mithran Automations देखें',
      hub_sub: 'हमारी ऑटोमेशन क्षमताएं, दक्षिण भारत इंडस्ट्री ब्लूप्रिंट और 15-मिनट डिस्कवरी कॉल बुक करें।',
      hub_sol_title: 'ऑटोमेशन सिस्टम',
      hub_sol_desc: 'Instagram और WhatsApp AI एजेंट, Google Sheets + Telegram पाइपलाइन और कस्टम इंजीनियरिंग।',
      hub_ind_title: 'दक्षिण भारत उद्योग',
      hub_ind_desc: 'टेक्सटाइल, फूड और FMCG, ऑटोमोटिव, ज्वेलरी, हेल्थकेयर और सोलर सेक्टर के समाधान।',
      hub_about_title: 'मिथ्रन और प्रक्रिया',
      hub_about_desc: 'लीड ऑटोमेशन आर्किटेक्ट और हमारी 3-चरण कार्य प्रक्रिया के बारे में जानें।',
      hub_contact_title: '15-मिनट मीटिंग बुक करें',
      hub_contact_desc: 'सीधा WhatsApp, Instagram DM और Google Meet बुकिंग फॉर्म।',

      sol_pill: 'मुख्य ऑटोमेशन क्षमताएं',
      sol_title: 'बिज़नेस <span class="brand-gradient-text">ऑटोमेशन</span> सिस्टम',
      sol_sub: 'आधिकारिक API, Google Sheets CRM और तुरंत Telegram अलर्ट के साथ निर्मित।',
      sol_cap1_title: 'AI DM और संवादात्मक सेल्स एजेंट',
      sol_cap1_desc: 'Instagram, वेबसाइट और WhatsApp पर 24/7 हिंदी, अंग्रेजी, तमिल और मलयालम में ग्राहकों से स्वाभाविक संवाद और लीड कैप्चर।',
      sol_cap2_title: 'एंड-टू-एंड लीड कैप्चर और CRM पाइपलाइन',
      sol_cap2_desc: 'ग्राहक का नाम, उद्योग और आवश्यकता निकालकर सीधे Google Sheets में सेव करता है और Telegram पर तुरंत अलर्ट भेजता है।',
      sol_cap3_title: 'वर्कफ़्लो और ऑपरेशंस ऑटोमेशन',
      sol_cap3_desc: 'अलग-अलग स्प्रेडशीट, ऑर्डर फॉर्म और इन्वेंटरी लॉग को जोड़कर दैनिक रिपोर्टिंग को स्वचालित बनाता है।',
      sol_cap4_title: 'ऑप्ट-इन फॉलो-अप और रिटेंशन सिस्टम',
      sol_cap4_desc: 'नियमों के अनुसार Instagram 24-घंटे विंडो और WhatsApp ऑप्ट-इन फॉलो-अप ताकि कोई भी लीड न छूटे।',

      ind_pill: 'दक्षिण भारत इंडस्ट्री ब्लूप्रिंट',
      ind_title: '<span class="brand-gradient-text">दक्षिण भारत</span> के शीर्ष 10 उद्योग',
      ind_sub: 'तमिलनाडु, केरल, कर्नाटक, आंध्र प्रदेश और तेलंगाना के प्रमुख उद्योगों के लिए ऑटोमेशन ब्लूप्रिंट।',
      ind_discuss: 'इस ब्लूप्रिंट पर चर्चा करें',

      about_pill: 'मिथ्रन के बारे में',
      about_title: 'जमीनी संचालन के लिए <span class="brand-gradient-text">व्यावहारिक AI इंजीनियरिंग</span>',
      about_desc: 'मैं भारत भर के व्यवसायों के लिए WhatsApp, Instagram, Telegram और स्प्रेडशीट से जुड़े सरल और विश्वसनीय ऑटोमेशन सिस्टम बनाता हूँ।',
      proc_pill: 'कार्य प्रक्रिया',
      proc_title: 'हम कैसे काम करते हैं',
      proc_sub: 'मैन्युअल काम को लाइव ऑटोमेशन में बदलने की सरल 3-चरण प्रक्रिया।',

      contact_pill: 'सीधा संपर्क',
      contact_title: 'अपने अगले वर्कफ़्लो को <span class="brand-gradient-text">ऑटोमेट</span> करने के लिए तैयार?',
      contact_sub: '15-मिनट Google Meet बुक करें या WhatsApp / Instagram DM पर तुरंत बात करें।',
      form_title: 'अपनी 15-मिनट डिस्कवरी मीटिंग बुक करें',
      form_submit: '15-मिनट मीटिंग बुक करें',

      cookie_title: 'कुकी प्राथमिकताएं',
      cookie_desc: 'हम आपकी भाषा और डिस्प्ले प्राथमिकताएं सहेजने के लिए आवश्यक कुकीज़ का उपयोग करते हैं।',
      cookie_accept: 'कुकीज़ स्वीकार करें',
      cookie_essential: 'केवल आवश्यक'
    },

    ml: {
      nav_home: 'ഹോം',
      nav_solutions: 'സൊല്യൂഷൻസ്',
      nav_industries: 'വ്യവസായങ്ങൾ',
      nav_about: 'മിത്രനെക്കുറിച്ച്',
      nav_contact: 'ബന്ധപ്പെടുക',
      nav_book: '15-മിനിറ്റ് മീറ്റിംഗ്',

      hero_pill: 'AI & ബിസിനസ് പ്രോസസ് ഓട്ടോമേഷൻ · ബഹുഭാഷാ സംവിധാനങ്ങൾ',
      hero_title: 'യഥാർത്ഥ ബിസിനസ് പ്രവർത്തനങ്ങൾക്കായി നിർമ്മിച്ച <em>ഇന്റലിജന്റ് ഓട്ടോമേഷൻ</em>.',
      hero_sub: 'ഞാൻ <strong>മിത്രൻ</strong>, <strong>Mithran Automations</strong> ലീഡ് ഓട്ടോമേഷൻ ആർക്കിടെക്റ്റ്. മാനുവൽ വർക്കുകൾ, വൈകുന്ന DM മറുപടികൾ, എക്സൽ ഷീറ്റുകൾ എന്നിവയെ 24/7 ഓട്ടോമേഷൻ സംവിധാനങ്ങളാക്കി മാറ്റുന്നു.',
      hero_lang_label: 'ഭാഷ:',
      cta_book: '15-മിനിറ്റ് Google Meet ബുക്ക് ചെയ്യുക',
      cta_wa: 'WhatsApp-ൽ മെസ്സേജ് അയക്കുക',
      cta_ig: 'Instagram DM',

      arch_title: 'സിസ്റ്റം ആർക്കിടെക്ചർ · ലൈവ് പാറ്റേൺ',
      arch_sim: 'സിമുലേറ്റഡ് ഡെമോ',
      arch_step1_title: 'ഇൻബൗണ്ട് ചാനൽ',
      arch_step1_desc: 'വെബ്സൈറ്റ് / Instagram DM / WhatsApp',
      arch_step2_title: 'AI കൺസൾട്ടന്റ്',
      arch_step2_desc: 'ബഹുഭാഷാ AI എഞ്ചിൻ (EN / TA / HI / ML)',
      arch_step3_title: 'ലീഡ് & CRM സിങ്ക്',
      arch_step3_desc: 'Google Sheets + സംഗ്രഹം',
      arch_step4_title: 'തൽക്ഷണ നടപടി',
      arch_step4_desc: 'Telegram അലർട്ട് + WhatsApp ഫോളോ-അപ്പ്',
      arch_replay: 'വീണ്ടും കാണുക',

      hub_pill: 'ഡയറക്ടറി',
      hub_title: 'Mithran Automations സേവനങ്ങൾ',
      hub_sub: 'ഞങ്ങളുടെ ഓട്ടോമേഷൻ സംവിധാനങ്ങളും ദക്ഷിണേന്ത്യൻ വ്യവസായ ബ്ലൂപ്രിന്റുകളും പരിശോധിക്കുക.',
      hub_sol_title: 'ഓട്ടോമേഷൻ സംവിധാനങ്ങൾ',
      hub_sol_desc: 'Instagram & WhatsApp AI ഏജന്റുമാർ, Google Sheets + Telegram പൈപ്പ്ലൈനുകൾ.',
      hub_ind_title: 'ദക്ഷിണേന്ത്യൻ വ്യവസായങ്ങൾ',
      hub_ind_desc: 'ടെക്സ്റ്റൈൽസ്, ഫുഡ് & FMCG, ഓട്ടോമോട്ടീവ്, ജ്വല്ലറി, ഹെൽത്ത്കെയർ, സോളാർ മേഖലകൾ.',
      hub_about_title: 'മിത്രൻ & പ്രവർത്തന രീതി',
      hub_about_desc: 'ലീഡ് ഓട്ടോമേഷൻ ആർക്കിടെക്റ്റിനെയും 3-ഘട്ട പ്രവർത്തന രീതിയെയും അറിയുക.',
      hub_contact_title: '15-മിനിറ്റ് മീറ്റിംഗ് ബുക്ക് ചെയ്യുക',
      hub_contact_desc: 'നേരിട്ടുള്ള WhatsApp, Instagram DM, Google Meet ബുക്കിംഗ് ഫോം.',

      sol_pill: 'പ്രധാന ഓട്ടോമേഷൻ ശേഷികൾ',
      sol_title: 'ബിസിനസ് <span class="brand-gradient-text">ഓട്ടോമേഷൻ</span> സംവിധാനങ്ങൾ',
      sol_sub: 'ഔദ്യോഗിക API-കൾ, Google Sheets CRM, തൽക്ഷണ Telegram അലർട്ടുകൾ എന്നിവയോടെ നിർമ്മിച്ചത്.',
      sol_cap1_title: 'AI DM & സംഭാഷണ സെയിൽസ് ഏജന്റുമാർ',
      sol_cap1_desc: 'Instagram, വെബ്സൈറ്റ്, WhatsApp എന്നിവയിൽ 24/7 മലയാളം, ഇംഗ്ലീഷ്, തമിഴ്, ഹിന്ദി ഭാഷകളിൽ ഉപഭോക്താക്കളോട് സംസാരിച്ച് ലീഡുകൾ ശേഖരിക്കുന്നു.',
      sol_cap2_title: 'എൻഡ്-ടു-എൻഡ് ലീഡ് & CRM പൈപ്പ്ലൈൻ',
      sol_cap2_desc: 'ഉപഭോക്താവിന്റെ പേര്, വ്യവസായം, ആവശ്യം എന്നിവ Google Sheets-ൽ രേഖപ്പെടുത്തി Telegram-ലേക്ക് തൽക്ഷണ അലർട്ട് അയക്കുന്നു.',
      sol_cap3_title: 'വർക്ക്ഫ്ലോ & ഓപ്പറേഷൻസ് ഓട്ടോമേഷൻ',
      sol_cap3_desc: 'വിവിധ സ്പ്രെഡ്ഷീറ്റുകളും ഓർഡർ ഫോമുകളും ഇൻവെന്ററി ലോഗുകളും ബന്ധിപ്പിച്ച് ദൈനംദിന റിപ്പോർട്ടിംഗ് ഓട്ടോമേറ്റ് ചെയ്യുന്നു.',
      sol_cap4_title: 'ഓപ്റ്റ്-ഇൻ ഫോളോ-അപ്പ് സംവിധാനങ്ങൾ',
      sol_cap4_desc: 'നിയമാനുസൃതമായ Instagram 24-മണിക്കൂർ മറുപടിയും WhatsApp ഫോളോ-അപ്പും വഴി ഒരു അന്വേഷണവും നഷ്ടപ്പെടില്ല.',

      ind_pill: 'ദക്ഷിണേന്ത്യൻ വ്യവസായ ബ്ലൂപ്രിന്റുകൾ',
      ind_title: '<span class="brand-gradient-text">ദക്ഷിണേന്ത്യയിലെ</span> പ്രധാന 10 വ്യവസായങ്ങൾ',
      ind_sub: 'കേരളം, തമിഴ്നാട്, കർണാടക, ആന്ധ്രാപ്രദേശ്, തെലങ്കാന എന്നിവിടങ്ങളിലെ പ്രമുഖ വ്യവസായങ്ങൾക്കായുള്ള ഓട്ടോമേഷൻ.',
      ind_discuss: 'ഈ ബ്ലൂപ്രിന്റ് ചർച്ച ചെയ്യുക',

      about_pill: 'മിത്രനെക്കുറിച്ച്',
      about_title: 'യഥാർത്ഥ ബിസിനസുകൾക്കായുള്ള <span class="brand-gradient-text">പ്രായോഗിക AI എഞ്ചിനീയറിംഗ്</span>',
      about_desc: 'WhatsApp, Instagram, Telegram, സ്പ്രെഡ്ഷീറ്റുകൾ എന്നിവയുമായി യോജിക്കുന്ന ലളിതവും വിശ്വസനീയവുമായ ഓട്ടോമേഷൻ സംവിധാനങ്ങൾ ഞാൻ നിർമ്മിക്കുന്നു.',
      proc_pill: 'പ്രവർത്തന രീതി',
      proc_title: 'ഞങ്ങൾ പ്രവർത്തിക്കുന്ന രീതി',
      proc_sub: 'മാനുവൽ ജോലികളെ ലൈവ് ഓട്ടോമേഷനിലേക്ക് മാറ്റുന്ന 3-ഘട്ട പ്രക്രിയ.',

      contact_pill: 'നേരിട്ടുള്ള ബന്ധപ്പെടൽ',
      contact_title: 'നിങ്ങളുടെ അടുത്ത വർക്ക്ഫ്ലോ <span class="brand-gradient-text">ഓട്ടോമേറ്റ്</span> ചെയ്യാൻ തയ്യാറാണോ?',
      contact_sub: '15-മിനിറ്റ് Google Meet ബുക്ക് ചെയ്യുക അല്ലെങ്കിൽ WhatsApp / Instagram വഴി ഉടൻ ബന്ധപ്പെടുക.',
      form_title: '15-മിനിറ്റ് ഡിസ്കവറി മീറ്റിംഗ് ബുക്ക് ചെയ്യുക',
      form_submit: '15-മിനിറ്റ് മീറ്റിംഗ് ബുക്ക് ചെയ്യുക',

      cookie_title: 'കുക്കി മുൻഗണനകൾ',
      cookie_desc: 'നിങ്ങളുടെ ഭാഷയും ഡിസ്പ്ലേ മുൻഗണനകളും ഓർമ്മിക്കാൻ ഞങ്ങൾ അവശ്യ കുക്കികൾ ഉപയോഗിക്കുന്നു.',
      cookie_accept: 'കുക്കികൾ സ്വീകരിക്കുക',
      cookie_essential: 'അവശ്യം മാത്രം'
    }
  };

  window.applySiteLanguage = function (langCode) {
    const lang = TRANSLATIONS[langCode] ? langCode : 'en';
    localStorage.setItem('mithran_lang', lang);
    document.documentElement.lang = lang;

    const dict = TRANSLATIONS[lang];

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) {
        el.innerHTML = dict[key];
      }
    });

    // Sync any navbar <select> or pill buttons
    const navSelect = document.getElementById('nav-lang-select');
    if (navSelect && navSelect.value !== lang) {
      navSelect.value = lang;
    }

    document.querySelectorAll('.lang-switch-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    const saved = localStorage.getItem('mithran_lang') || 'en';
    window.applySiteLanguage(saved);

    const navSelect = document.getElementById('nav-lang-select');
    if (navSelect) {
      navSelect.addEventListener('change', (e) => {
        window.applySiteLanguage(e.target.value);
      });
    }

    document.querySelectorAll('.lang-switch-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.applySiteLanguage(btn.dataset.lang);
      });
    });
  });
})();
