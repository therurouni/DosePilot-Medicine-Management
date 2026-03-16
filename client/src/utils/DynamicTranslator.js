/**
 * DynamicTranslator - A free multilingual translation utility
 * Uses MyMemory API (primary) and LibreTranslate (backup)
 * Implements caching, rate limiting, and circuit breaker pattern
 */

class DynamicTranslator {
  constructor() {
    this.cache = new Map();
    this.currentLanguage = localStorage.getItem('app_language') || 'en';
    this.apiLimitReached = false;
    this.apiLimitResetTime = null;
    this.failureCount = 0;
    this.maxFailures = 5;
    this.circuitBreakerTimeout = 5 * 60 * 1000; // 5 minutes
    this.listeners = new Set();
    
    // Language configurations
    this.languages = {
      en: { code: 'en', name: 'English', flag: '🇺🇸', nativeName: 'English' },
      hi: { code: 'hi', name: 'Hindi', flag: '🇮🇳', nativeName: 'हिंदी' },
      te: { code: 'te', name: 'Telugu', flag: '🇮🇳', nativeName: 'తెలుగు' },
    };

    // Common translations cache (pre-loaded for better UX)
    this.staticTranslations = {
      hi: {
        // Navigation
        'Home': 'होम',
        'Medicines': 'दवाइयाँ',
        'Prescriptions': 'नुस्खे',
        'Database': 'डेटाबेस',
        'Track': 'ट्रैक',
        'Profile': 'प्रोफ़ाइल',
        'Logout': 'लॉग आउट',
        'Sign In': 'साइन इन',
        'Sign Up': 'साइन अप',
        
        // Greetings
        'Welcome': 'स्वागत',
        'Good Morning': 'सुप्रभात',
        'Good Afternoon': 'शुभ दोपहर',
        'Good Evening': 'शुभ संध्या',
        
        // Medicine Schedule
        'Today\'s Medicine Schedule': 'आज की दवाई अनुसूची',
        'Take Now': 'अभी लें',
        'Taking...': 'ले रहे हैं...',
        'Taken': 'ले लिया',
        'Undo': 'पूर्ववत करें',
        'Before Breakfast': 'नाश्ते से पहले',
        'After Breakfast': 'नाश्ते के बाद',
        'Before Lunch': 'दोपहर के भोजन से पहले',
        'After Lunch': 'दोपहर के भोजन के बाद',
        'Before Dinner': 'रात के खाने से पहले',
        'After Dinner': 'रात के खाने के बाद',
        
        // Medicine Stats
        'tablets left': 'गोलियाँ बाकी',
        'tablets': 'गोलियाँ',
        'tablet': 'गोली',
        'Total Taken': 'कुल ली गई',
        'Total Missed': 'कुल छूटी',
        'Scheduled Today': 'आज निर्धारित',
        'Taken Today': 'आज ली गई',
        'Pending Today': 'आज बाकी',
        'Pending': 'बाकी',
        'Scheduled': 'निर्धारित',
        'Adherence Rate': 'अनुपालन दर',
        'No medicines scheduled for today': 'आज के लिए कोई दवाई निर्धारित नहीं',
        'All Done': 'सब हो गया',
        'Medicine Statistics': 'दवाई आँकड़े',
        'Retry': 'पुनः प्रयास करें',
        'Failed to fetch data': 'डेटा लाने में विफल',
        
        // Medicines Page
        'My Medicines': 'मेरी दवाइयाँ',
        'Track and manage your medication': 'अपनी दवाई को ट्रैक और प्रबंधित करें',
        'Active Medicines': 'सक्रिय दवाइयाँ',
        'Today\'s Progress': 'आज की प्रगति',
        'Overall Adherence': 'समग्र अनुपालन',
        'Doses Taken': 'खुराक ली गई',
        'Doses Missed': 'खुराक छूटी',
        'Medicine Breakdown': 'दवाई विवरण',
        'Quantity Left': 'मात्रा बाकी',
        'Status': 'स्थिति',
        'Today\'s Medicines': 'आज की दवाइयाँ',
        'All Medicines': 'सभी दवाइयाँ',
        'Statistics': 'आँकड़े',
        'Medicine': 'दवाई',
        'Today': 'आज',
        'taken': 'ली गई',
        'missed': 'छूटी',
        'Completed': 'पूर्ण',
        'Progress': 'प्रगति',
        'Prescribed by': 'द्वारा निर्धारित',
        
        // Prescriptions
        'My Prescriptions': 'मेरे नुस्खे',
        'Filter by Healthcare Provider': 'स्वास्थ्य प्रदाता द्वारा फ़िल्टर करें',
        'Search by provider name or email...': 'प्रदाता का नाम या ईमेल खोजें...',
        'Showing': 'दिखा रहा है',
        'of': 'में से',
        'prescriptions': 'नुस्खे',
        'Clear filter': 'फ़िल्टर साफ़ करें',
        'Loading...': 'लोड हो रहा है...',
        'Loading prescriptions...': 'नुस्खे लोड हो रहे हैं...',
        'You have no prescriptions yet.': 'आपके पास अभी कोई नुस्खा नहीं है।',
        'When to take': 'कब लें',
        'Duration': 'अवधि',
        'Quantity': 'मात्रा',
        'Created': 'बनाया गया',
        
        // Common
        'Search': 'खोजें',
        'Cancel': 'रद्द करें',
        'Save': 'सहेजें',
        'Delete': 'हटाएं',
        'Edit': 'संपादित करें',
        'Close': 'बंद करें',
        'Submit': 'जमा करें',
        'Loading': 'लोड हो रहा है',
        'Error': 'त्रुटि',
        'Success': 'सफलता',
        
        // Auth
        'Email': 'ईमेल',
        'Password': 'पासवर्ड',
        'Confirm Password': 'पासवर्ड की पुष्टि करें',
        'Name': 'नाम',
        'Phone Number': 'फ़ोन नंबर',
        'Signing in...': 'साइन इन हो रहा है...',
        'Signing up...': 'साइन अप हो रहा है...',
        "Don't have an account?": 'खाता नहीं है?',
        'Already have an account?': 'पहले से खाता है?',
        'Get Started': 'शुरू करें',
        'Sign Out': 'साइन आउट',
        'My Profile': 'मेरी प्रोफ़ाइल',
        'Language': 'भाषा',
        'Passwords do not match': 'पासवर्ड मेल नहीं खाते',
        'Password must be at least 6 characters': 'पासवर्ड कम से कम 6 अक्षर का होना चाहिए',
        'Network error. Please try again.': 'नेटवर्क त्रुटि। कृपया पुनः प्रयास करें।',
        'Sign in failed': 'साइन इन विफल',
        'Signup failed': 'साइन अप विफल',
        
        // Profile
        'Personal Information': 'व्यक्तिगत जानकारी',
        'Full Name': 'पूरा नाम',
        'Email Address': 'ईमेल पता',
        'Age': 'उम्र',
        'Blood Group': 'रक्त समूह',
        'Additional Details': 'अतिरिक्त विवरण',
        'Address': 'पता',
        'Member Since': 'सदस्य तब से',
        'Emergency Contact': 'आपातकालीन संपर्क',
        'Contact Name': 'संपर्क नाम',
        'Relationship': 'रिश्ता',
        'Family Members': 'परिवार के सदस्य',
        'Relation': 'संबंध',
        'Contact': 'संपर्क',
        'Not provided': 'प्रदान नहीं किया गया',
        'Not available': 'उपलब्ध नहीं',
        'N/A': 'लागू नहीं',
        'Edit Profile': 'प्रोफ़ाइल संपादित करें',
        'Delete Account': 'खाता हटाएं',
        'Loading profile...': 'प्रोफ़ाइल लोड हो रही है...',
        'No family members added yet': 'अभी तक कोई परिवार का सदस्य नहीं जोड़ा गया',
        'Click "Edit Profile" to add family members': 'परिवार के सदस्य जोड़ने के लिए "प्रोफ़ाइल संपादित करें" पर क्लिक करें',
        
        // Medicine Database
        'Medicine Database': 'दवाई डेटाबेस',
        'Comprehensive medicine information repository': 'व्यापक दवाई जानकारी भंडार',
        'Add Medicine': 'दवाई जोड़ें',
        'Search Medicine': 'दवाई खोजें',
        'Search by name, composition, or manufacturer...': 'नाम, संरचना या निर्माता द्वारा खोजें...',
        'Filter by Category': 'श्रेणी द्वारा फ़िल्टर करें',
        'Loading medicines...': 'दवाइयाँ लोड हो रही हैं...',
        'No medicines found': 'कोई दवाई नहीं मिली',
        'Composition': 'संरचना',
        'Manufacturer': 'निर्माता',
        'Add New Medicine': 'नई दवाई जोड़ें',
        'Medicine Name': 'दवाई का नाम',
        'Composition (Active Ingredients + Strength)': 'संरचना (सक्रिय तत्व + शक्ति)',
        'Purpose / When to Use': 'उद्देश्य / कब उपयोग करें',
        'Category': 'श्रेणी',
        'Dosage (Adults)': 'खुराक (वयस्क)',
        'Dosage (Children)': 'खुराक (बच्चे)',
        'Common Side Effects': 'सामान्य दुष्प्रभाव',
        'Rare Side Effects': 'दुर्लभ दुष्प्रभाव',
        'Contraindications (When NOT to use)': 'मतभेद (कब उपयोग न करें)',
        'Image URL (optional)': 'छवि URL (वैकल्पिक)',
        'Prescription Required': 'नुस्खा आवश्यक',
        'Adding...': 'जोड़ा जा रहा है...',
        'Dosage Information': 'खुराक जानकारी',
        'Adults': 'वयस्क',
        'Children': 'बच्चे',
        'Side Effects': 'दुष्प्रभाव',
        'Common': 'सामान्य',
        'Rare': 'दुर्लभ',
        'All': 'सभी',
        
        // Track Medicines
        'Track Medicines': 'दवाइयाँ ट्रैक करें',
        'View and manage all your prescribed medicines': 'अपनी सभी निर्धारित दवाइयों को देखें और प्रबंधित करें',
        'No Medicines Yet': 'अभी कोई दवाई नहीं',
        'Your prescribed medicines will appear here once they are added by your healthcare provider.': 'आपकी निर्धारित दवाइयाँ यहाँ दिखाई देंगी जब आपके स्वास्थ्य प्रदाता द्वारा जोड़ी जाएंगी।',
        'Active': 'सक्रिय',
        'Expired': 'समाप्त',
        'Upcoming': 'आगामी',
        'Qty': 'मात्रा',
        'Deleting...': 'हटाया जा रहा है...',
        
        // Reports
        'Medicine Reports': 'दवाई रिपोर्ट',
        'Track your medicine adherence and statistics': 'अपनी दवाई अनुपालन और आँकड़े ट्रैक करें',
        'Download PDF': 'PDF डाउनलोड करें',
        'No Medicine Data': 'कोई दवाई डेटा नहीं',
        "You don't have any medicine records yet.": 'आपके पास अभी कोई दवाई रिकॉर्ड नहीं है।',
        'Total Medicines': 'कुल दवाइयाँ',
        'Medicine Details': 'दवाई विवरण',
        'Most Missed Medicine': 'सबसे ज्यादा छूटी दवाई',
        'has been missed': 'छूट गई है',
        'times': 'बार',
        'Consider setting reminders!': 'रिमाइंडर सेट करने पर विचार करें!',
        'Medicine Taken vs Missed': 'ली गई vs छूटी दवाई',
        'Medicine Adherence Report': 'दवाई अनुपालन रिपोर्ट',
        'Generated on': 'उत्पन्न',
        'Summary': 'सारांश',
        'Total Doses Taken': 'कुल ली गई खुराक',
        'Total Doses Missed': 'कुल छूटी खुराक',
        'Overall Adherence Rate': 'समग्र अनुपालन दर',
        'Most Missed': 'सबसे ज्यादा छूटी',
        'doses': 'खुराक',
        'Total': 'कुल',
        'Adherence': 'अनुपालन',
        'This report was generated automatically by Zignasa Medicine Tracker.': 'यह रिपोर्ट ज़िग्नासा मेडिसिन ट्रैकर द्वारा स्वचालित रूप से जेनरेट की गई।',
        
        // Daily Checklist
        'doses taken': 'खुराक ली गई',
        'completed': 'पूर्ण',
        'left': 'बाकी',
        'All medicines taken for today!': 'आज की सभी दवाइयाँ ली गईं!',
        'B.Bfast': 'न.पहले',
        'A.Bfast': 'न.बाद',
        'B.Lunch': 'दो.पहले',
        'A.Lunch': 'दो.बाद',
        'B.Dinner': 'रा.पहले',
        'A.Dinner': 'रा.बाद',
        
        // Prescriptions - Organisation View
        'Prescriptions Management': 'नुस्खे प्रबंधन',
        'Create Prescription': 'नुस्खा बनाएं',
        'View Patient Prescriptions': 'रोगी के नुस्खे देखें',
        'Search Patient': 'रोगी खोजें',
        'Search by name or email...': 'नाम या ईमेल से खोजें...',
        'patients found': 'रोगी मिले',
        'patient found': 'रोगी मिला',
        'No patients found': 'कोई रोगी नहीं मिला',
        'Try searching with a different name or email': 'किसी अलग नाम या ईमेल से खोजने का प्रयास करें',
        'Change': 'बदलें',
        'Upload Prescription Image': 'नुस्खा छवि अपलोड करें',
        'Upload a photo of the prescription to auto-fill medicine details': 'दवाई विवरण स्वतः भरने के लिए नुस्खे की फोटो अपलोड करें',
        'Clear Image': 'छवि साफ़ करें',
        'Click to upload prescription image': 'नुस्खा छवि अपलोड करने के लिए क्लिक करें',
        'PNG, JPG, JPEG up to 10MB': 'PNG, JPG, JPEG 10MB तक',
        'Extract Data from Prescription': 'नुस्खे से डेटा निकालें',
        'Processing image...': 'छवि प्रोसेस हो रही है...',
        'Recognizing text from prescription...': 'नुस्खे से टेक्स्ट पहचाना जा रहा है...',
        'Data Extracted Successfully!': 'डेटा सफलतापूर्वक निकाला गया!',
        'Medicine details have been auto-filled below. Please review and edit if needed before submitting.': 'दवाई विवरण नीचे स्वतः भर दिए गए हैं। कृपया जमा करने से पहले समीक्षा करें और यदि आवश्यक हो तो संपादित करें।',
        'View Raw Extracted Text': 'निकाला गया कच्चा टेक्स्ट देखें',
        'Add Medicine': 'दवाई जोड़ें',
        'Remove': 'हटाएं',
        'Start Date': 'प्रारंभ तिथि',
        'End Date': 'समाप्ति तिथि',
        'Timing (Select when to take this medicine)': 'समय (यह दवाई कब लेनी है चुनें)',
        'Creating Prescription...': 'नुस्खा बनाया जा रहा है...',
        'Please select a patient': 'कृपया एक रोगी चुनें',
        'Please fill in all medicine details including dates': 'कृपया तिथियों सहित सभी दवाई विवरण भरें',
        'Prescription created successfully': 'नुस्खा सफलतापूर्वक बनाया गया',
        'Search another patient': 'दूसरे रोगी को खोजें',
        'No prescriptions found for this patient.': 'इस रोगी के लिए कोई नुस्खा नहीं मिला।',
        'Prescription ID': 'नुस्खा आईडी',
        'Prescribed by': 'द्वारा निर्धारित',
        'Access Denied': 'पहुंच अस्वीकृत',
        'Only organisations can create prescriptions.': 'केवल संगठन नुस्खे बना सकते हैं।',
        'No prescriptions found from this healthcare provider.': 'इस स्वास्थ्य प्रदाता से कोई नुस्खा नहीं मिला।',
        'Viewing prescriptions for': 'नुस्खे देख रहे हैं',
        'Search medicine from database...': 'डेटाबेस से दवाई खोजें...',
        'medicines found': 'दवाइयाँ मिलीं',
        'medicine found': 'दवाई मिली',
        'Reports': 'रिपोर्ट',
      },
      te: {
        // Navigation
        'Home': 'హోమ్',
        'Medicines': 'మందులు',
        'Prescriptions': 'ప్రిస్క్రిప్షన్లు',
        'Database': 'డేటాబేస్',
        'Track': 'ట్రాక్',
        'Profile': 'ప్రొఫైల్',
        'Logout': 'లాగ్ అవుట్',
        'Sign In': 'సైన్ ఇన్',
        'Sign Up': 'సైన్ అప్',
        
        // Greetings
        'Welcome': 'స్వాగతం',
        'Good Morning': 'శుభోదయం',
        'Good Afternoon': 'శుభ మధ్యాహ్నం',
        'Good Evening': 'శుభ సాయంత్రం',
        
        // Medicine Schedule
        'Today\'s Medicine Schedule': 'ఈరోజు మందుల షెడ్యూల్',
        'Take Now': 'ఇప్పుడు తీసుకోండి',
        'Taking...': 'తీసుకుంటున్నారు...',
        'Taken': 'తీసుకున్నారు',
        'Undo': 'రద్దు చేయి',
        'Before Breakfast': 'అల్పాహారానికి ముందు',
        'After Breakfast': 'అల్పాహారం తర్వాత',
        'Before Lunch': 'భోజనానికి ముందు',
        'After Lunch': 'భోజనం తర్వాత',
        'Before Dinner': 'రాత్రి భోజనానికి ముందు',
        'After Dinner': 'రాత్రి భోజనం తర్వాత',
        
        // Medicine Stats
        'tablets left': 'టాబ్లెట్లు మిగిలి ఉన్నాయి',
        'tablets': 'టాబ్లెట్లు',
        'tablet': 'టాబ్లెట్',
        'Total Taken': 'మొత్తం తీసుకున్నవి',
        'Total Missed': 'మొత్తం మిస్ అయినవి',
        'Scheduled Today': 'ఈరోజు షెడ్యూల్',
        'Taken Today': 'ఈరోజు తీసుకున్నవి',
        'Pending Today': 'ఈరోజు పెండింగ్',
        'Pending': 'పెండింగ్',
        'Scheduled': 'షెడ్యూల్',
        'Adherence Rate': 'అనుసరణ రేటు',
        'No medicines scheduled for today': 'ఈరోజు మందులు షెడ్యూల్ చేయబడలేదు',
        'All Done': 'అన్నీ పూర్తయ్యాయి',
        'Medicine Statistics': 'మందుల గణాంకాలు',
        'Retry': 'మళ్ళీ ప్రయత్నించండి',
        'Failed to fetch data': 'డేటా పొందడంలో విఫలమైంది',
        
        // Medicines Page
        'My Medicines': 'నా మందులు',
        'Track and manage your medication': 'మీ మందులను ట్రాక్ చేసి నిర్వహించండి',
        'Active Medicines': 'సక్రియ మందులు',
        'Today\'s Progress': 'ఈరోజు పురోగతి',
        'Overall Adherence': 'మొత్తం అనుసరణ',
        'Doses Taken': 'తీసుకున్న మోతాదులు',
        'Doses Missed': 'మిస్ అయిన మోతాదులు',
        'Medicine Breakdown': 'మందుల వివరాలు',
        'Quantity Left': 'మిగిలిన పరిమాణం',
        'Status': 'స్థితి',
        'Today\'s Medicines': 'ఈరోజు మందులు',
        'All Medicines': 'అన్ని మందులు',
        'Statistics': 'గణాంకాలు',
        'Medicine': 'మందు',
        'Today': 'ఈరోజు',
        'taken': 'తీసుకున్నవి',
        'missed': 'మిస్ అయినవి',
        'Completed': 'పూర్తయింది',
        'Progress': 'పురోగతి',
        'Prescribed by': 'ద్వారా సూచించబడింది',
        
        // Prescriptions
        'My Prescriptions': 'నా ప్రిస్క్రిప్షన్లు',
        'Filter by Healthcare Provider': 'ఆరోగ్య సంరక్షణ ప్రొవైడర్ ద్వారా ఫిల్టర్ చేయండి',
        'Search by provider name or email...': 'ప్రొవైడర్ పేరు లేదా ఇమెయిల్ ద్వారా శోధించండి...',
        'Showing': 'చూపిస్తోంది',
        'of': 'లో',
        'prescriptions': 'ప్రిస్క్రిప్షన్లు',
        'Clear filter': 'ఫిల్టర్ క్లియర్ చేయండి',
        'Loading...': 'లోడ్ అవుతోంది...',
        'Loading prescriptions...': 'ప్రిస్క్రిప్షన్లు లోడ్ అవుతున్నాయి...',
        'You have no prescriptions yet.': 'మీకు ఇంకా ప్రిస్క్రిప్షన్లు లేవు.',
        'When to take': 'ఎప్పుడు తీసుకోవాలి',
        'Duration': 'వ్యవధి',
        'Quantity': 'పరిమాణం',
        'Created': 'సృష్టించబడింది',
        
        // Common
        'Search': 'శోధించండి',
        'Cancel': 'రద్దు చేయి',
        'Save': 'సేవ్ చేయి',
        'Delete': 'తొలగించు',
        'Edit': 'మార్చు',
        'Close': 'మూసివేయి',
        'Submit': 'సమర్పించు',
        'Loading': 'లోడ్ అవుతోంది',
        'Error': 'లోపం',
        'Success': 'విజయం',
        
        // Auth
        'Email': 'ఇమెయిల్',
        'Password': 'పాస్‌వర్డ్',
        'Confirm Password': 'పాస్‌వర్డ్ నిర్ధారించండి',
        'Name': 'పేరు',
        'Phone Number': 'ఫోన్ నంబర్',
        'Signing in...': 'సైన్ ఇన్ అవుతోంది...',
        'Signing up...': 'సైన్ అప్ అవుతోంది...',
        "Don't have an account?": 'ఖాతా లేదా?',
        'Already have an account?': 'ఇప్పటికే ఖాతా ఉందా?',
        'Get Started': 'ప్రారంభించండి',
        'Sign Out': 'సైన్ అవుట్',
        'My Profile': 'నా ప్రొఫైల్',
        'Language': 'భాష',
        'Passwords do not match': 'పాస్‌వర్డ్‌లు సరిపోలడం లేదు',
        'Password must be at least 6 characters': 'పాస్‌వర్డ్ కనీసం 6 అక్షరాలు ఉండాలి',
        'Network error. Please try again.': 'నెట్‌వర్క్ లోపం. దయచేసి మళ్ళీ ప్రయత్నించండి.',
        'Sign in failed': 'సైన్ ఇన్ విఫలమైంది',
        'Signup failed': 'సైన్ అప్ విఫలమైంది',
        
        // Profile
        'Personal Information': 'వ్యక్తిగత సమాచారం',
        'Full Name': 'పూర్తి పేరు',
        'Email Address': 'ఇమెయిల్ చిరునామా',
        'Age': 'వయస్సు',
        'Blood Group': 'రక్త వర్గం',
        'Additional Details': 'అదనపు వివరాలు',
        'Address': 'చిరునామా',
        'Member Since': 'సభ్యుడు నుండి',
        'Emergency Contact': 'అత్యవసర సంప్రదింపు',
        'Contact Name': 'సంప్రదింపు పేరు',
        'Relationship': 'సంబంధం',
        'Family Members': 'కుటుంబ సభ్యులు',
        'Relation': 'బంధం',
        'Contact': 'సంప్రదింపు',
        'Not provided': 'అందించలేదు',
        'Not available': 'అందుబాటులో లేదు',
        'N/A': 'వర్తించదు',
        'Edit Profile': 'ప్రొఫైల్ మార్చండి',
        'Delete Account': 'ఖాతా తొలగించండి',
        'Loading profile...': 'ప్రొఫైల్ లోడ్ అవుతోంది...',
        'No family members added yet': 'ఇంకా కుటుంబ సభ్యులు జోడించలేదు',
        'Click "Edit Profile" to add family members': 'కుటుంబ సభ్యులను జోడించడానికి "ప్రొఫైల్ మార్చండి" క్లిక్ చేయండి',
        
        // Medicine Database
        'Medicine Database': 'మందుల డేటాబేస్',
        'Comprehensive medicine information repository': 'సమగ్ర మందుల సమాచార భండారం',
        'Add Medicine': 'మందు జోడించండి',
        'Search Medicine': 'మందు శోధించండి',
        'Search by name, composition, or manufacturer...': 'పేరు, కూర్పు లేదా తయారీదారు ద్వారా శోధించండి...',
        'Filter by Category': 'వర్గం ద్వారా ఫిల్టర్ చేయండి',
        'Loading medicines...': 'మందులు లోడ్ అవుతున్నాయి...',
        'No medicines found': 'మందులు కనుగొనబడలేదు',
        'Composition': 'కూర్పు',
        'Manufacturer': 'తయారీదారు',
        'Add New Medicine': 'కొత్త మందు జోడించండి',
        'Medicine Name': 'మందు పేరు',
        'Composition (Active Ingredients + Strength)': 'కూర్పు (క్రియాశీల పదార్థాలు + బలం)',
        'Purpose / When to Use': 'ఉద్దేశ్యం / ఎప్పుడు ఉపయోగించాలి',
        'Category': 'వర్గం',
        'Dosage (Adults)': 'మోతాదు (వయోజనులు)',
        'Dosage (Children)': 'మోతాదు (పిల్లలు)',
        'Common Side Effects': 'సాధారణ దుష్ప్రభావాలు',
        'Rare Side Effects': 'అరుదైన దుష్ప్రభావాలు',
        'Contraindications (When NOT to use)': 'వ్యతిరేక సూచనలు (ఉపయోగించకూడని సందర్భాలు)',
        'Image URL (optional)': 'చిత్ర URL (ఐచ్ఛికం)',
        'Prescription Required': 'ప్రిస్క్రిప్షన్ అవసరం',
        'Adding...': 'జోడిస్తోంది...',
        'Dosage Information': 'మోతాదు సమాచారం',
        'Adults': 'వయోజనులు',
        'Children': 'పిల్లలు',
        'Side Effects': 'దుష్ప్రభావాలు',
        'Common': 'సాధారణ',
        'Rare': 'అరుదైన',
        'All': 'అన్నీ',
        
        // Track Medicines
        'Track Medicines': 'మందులను ట్రాక్ చేయండి',
        'View and manage all your prescribed medicines': 'మీ అన్ని సూచించిన మందులను చూడండి మరియు నిర్వహించండి',
        'No Medicines Yet': 'ఇంకా మందులు లేవు',
        'Your prescribed medicines will appear here once they are added by your healthcare provider.': 'మీ ఆరోగ్య సంరక్షణ ప్రొవైడర్ జోడించిన తర్వాత మీ సూచించిన మందులు ఇక్కడ కనిపిస్తాయి.',
        'Active': 'క్రియాశీలం',
        'Expired': 'గడువు ముగిసింది',
        'Upcoming': 'రాబోయే',
        'Qty': 'పరిమాణం',
        'Deleting...': 'తొలగిస్తోంది...',
        
        // Reports
        'Medicine Reports': 'మందుల నివేదికలు',
        'Track your medicine adherence and statistics': 'మీ మందుల అనుసరణ మరియు గణాంకాలను ట్రాక్ చేయండి',
        'Download PDF': 'PDF డౌన్‌లోడ్ చేయండి',
        'No Medicine Data': 'మందుల డేటా లేదు',
        "You don't have any medicine records yet.": 'మీకు ఇంకా మందుల రికార్డులు లేవు.',
        'Total Medicines': 'మొత్తం మందులు',
        'Medicine Details': 'మందుల వివరాలు',
        'Most Missed Medicine': 'అత్యధికంగా మిస్ అయిన మందు',
        'has been missed': 'మిస్ అయింది',
        'times': 'సార్లు',
        'Consider setting reminders!': 'రిమైండర్లు సెట్ చేయడాన్ని పరిగణించండి!',
        'Medicine Taken vs Missed': 'తీసుకున్న vs మిస్ అయిన మందు',
        'Medicine Adherence Report': 'మందుల అనుసరణ నివేదిక',
        'Generated on': 'సృష్టించబడింది',
        'Summary': 'సారాంశం',
        'Total Doses Taken': 'మొత్తం తీసుకున్న మోతాదులు',
        'Total Doses Missed': 'మొత్తం మిస్ అయిన మోతాదులు',
        'Overall Adherence Rate': 'మొత్తం అనుసరణ రేటు',
        'Most Missed': 'అత్యధికంగా మిస్ అయినది',
        'doses': 'మోతాదులు',
        'Total': 'మొత్తం',
        'Adherence': 'అనుసరణ',
        'This report was generated automatically by Zignasa Medicine Tracker.': 'ఈ నివేదిక Zignasa మెడిసిన్ ట్రాకర్ ద్వారా స్వయంచాలకంగా రూపొందించబడింది.',
        
        // Daily Checklist
        'doses taken': 'మోతాదులు తీసుకున్నారు',
        'completed': 'పూర్తయింది',
        'left': 'మిగిలి ఉంది',
        'All medicines taken for today!': 'ఈరోజు అన్ని మందులు తీసుకున్నారు!',
        'B.Bfast': 'అ.ముందు',
        'A.Bfast': 'అ.తర్వాత',
        'B.Lunch': 'భో.ముందు',
        'A.Lunch': 'భో.తర్వాత',
        'B.Dinner': 'రా.ముందు',
        'A.Dinner': 'రా.తర్వాత',
        
        // Prescriptions - Organisation View
        'Prescriptions Management': 'ప్రిస్క్రిప్షన్ల నిర్వహణ',
        'Create Prescription': 'ప్రిస్క్రిప్షన్ సృష్టించండి',
        'View Patient Prescriptions': 'రోగి ప్రిస్క్రిప్షన్లు చూడండి',
        'Search Patient': 'రోగిని శోధించండి',
        'Search by name or email...': 'పేరు లేదా ఇమెయిల్ ద్వారా శోధించండి...',
        'patients found': 'రోగులు కనుగొనబడ్డారు',
        'patient found': 'రోగి కనుగొనబడ్డారు',
        'No patients found': 'రోగులు కనుగొనబడలేదు',
        'Try searching with a different name or email': 'వేరే పేరు లేదా ఇమెయిల్‌తో శోధించడానికి ప్రయత్నించండి',
        'Change': 'మార్చు',
        'Upload Prescription Image': 'ప్రిస్క్రిప్షన్ చిత్రాన్ని అప్‌లోడ్ చేయండి',
        'Upload a photo of the prescription to auto-fill medicine details': 'మందుల వివరాలను ఆటో-ఫిల్ చేయడానికి ప్రిస్క్రిప్షన్ ఫోటోను అప్‌లోడ్ చేయండి',
        'Clear Image': 'చిత్రాన్ని క్లియర్ చేయండి',
        'Click to upload prescription image': 'ప్రిస్క్రిప్షన్ చిత్రాన్ని అప్‌లోడ్ చేయడానికి క్లిక్ చేయండి',
        'PNG, JPG, JPEG up to 10MB': 'PNG, JPG, JPEG 10MB వరకు',
        'Extract Data from Prescription': 'ప్రిస్క్రిప్షన్ నుండి డేటాను సంగ్రహించండి',
        'Processing image...': 'చిత్రం ప్రాసెస్ అవుతోంది...',
        'Recognizing text from prescription...': 'ప్రిస్క్రిప్షన్ నుండి టెక్స్ట్ గుర్తించబడుతోంది...',
        'Data Extracted Successfully!': 'డేటా విజయవంతంగా సంగ్రహించబడింది!',
        'Medicine details have been auto-filled below. Please review and edit if needed before submitting.': 'మందుల వివరాలు క్రింద ఆటో-ఫిల్ చేయబడ్డాయి. దయచేసి సమర్పించే ముందు సమీక్షించండి మరియు అవసరమైతే సవరించండి.',
        'View Raw Extracted Text': 'సంగ్రహించిన రా టెక్స్ట్ చూడండి',
        'Add Medicine': 'మందు జోడించండి',
        'Remove': 'తొలగించు',
        'Start Date': 'ప్రారంభ తేదీ',
        'End Date': 'ముగింపు తేదీ',
        'Timing (Select when to take this medicine)': 'సమయం (ఈ మందు ఎప్పుడు తీసుకోవాలో ఎంచుకోండి)',
        'Creating Prescription...': 'ప్రిస్క్రిప్షన్ సృష్టించబడుతోంది...',
        'Please select a patient': 'దయచేసి రోగిని ఎంచుకోండి',
        'Please fill in all medicine details including dates': 'దయచేసి తేదీలతో సహా అన్ని మందుల వివరాలను నింపండి',
        'Prescription created successfully': 'ప్రిస్క్రిప్షన్ విజయవంతంగా సృష్టించబడింది',
        'Search another patient': 'మరొక రోగిని శోధించండి',
        'No prescriptions found for this patient.': 'ఈ రోగికి ప్రిస్క్రిప్షన్లు కనుగొనబడలేదు.',
        'Prescription ID': 'ప్రిస్క్రిప్షన్ ID',
        'Prescribed by': 'ద్వారా సూచించబడింది',
        'Access Denied': 'ప్రవేశం నిరాకరించబడింది',
        'Only organisations can create prescriptions.': 'సంస్థలు మాత్రమే ప్రిస్క్రిప్షన్లను సృష్టించగలవు.',
        'No prescriptions found from this healthcare provider.': 'ఈ ఆరోగ్య సంరక్షణ ప్రొవైడర్ నుండి ప్రిస్క్రిప్షన్లు కనుగొనబడలేదు.',
        'Viewing prescriptions for': 'ప్రిస్క్రిప్షన్లను చూస్తున్నారు',
        'Search medicine from database...': 'డేటాబేస్ నుండి మందును శోధించండి...',
        'medicines found': 'మందులు కనుగొనబడ్డాయి',
        'medicine found': 'మందు కనుగొనబడింది',
        'Reports': 'నివేదికలు',
      },
    };

    // Load cache from localStorage
    this.loadCache();
  }

  /**
   * Load cached translations from localStorage
   */
  loadCache() {
    try {
      const cached = localStorage.getItem('translation_cache');
      if (cached) {
        const parsed = JSON.parse(cached);
        this.cache = new Map(Object.entries(parsed));
      }
    } catch (e) {
      console.warn('Failed to load translation cache:', e);
    }
  }

  /**
   * Save cache to localStorage
   */
  saveCache() {
    try {
      const cacheObj = Object.fromEntries(this.cache);
      localStorage.setItem('translation_cache', JSON.stringify(cacheObj));
    } catch (e) {
      console.warn('Failed to save translation cache:', e);
    }
  }

  /**
   * Get cache key for a translation
   */
  getCacheKey(text, targetLang) {
    return `${targetLang}:${text}`;
  }

  /**
   * Check if API limit is reached
   */
  isApiLimitReached() {
    if (this.apiLimitReached && this.apiLimitResetTime) {
      if (Date.now() > this.apiLimitResetTime) {
        this.resetApiLimit();
        return false;
      }
      return true;
    }
    return false;
  }

  /**
   * Set API limit reached status
   */
  setApiLimitReached() {
    this.apiLimitReached = true;
    this.apiLimitResetTime = Date.now() + this.circuitBreakerTimeout;
    console.warn(`Translation API limit reached. Will retry after ${this.circuitBreakerTimeout / 1000} seconds.`);
  }

  /**
   * Reset API limit status
   */
  resetApiLimit() {
    this.apiLimitReached = false;
    this.apiLimitResetTime = null;
    this.failureCount = 0;
  }

  /**
   * Clear all cached translations
   */
  clearCache() {
    this.cache.clear();
    localStorage.removeItem('translation_cache');
  }

  /**
   * Get current language
   */
  getLanguage() {
    return this.currentLanguage;
  }

  /**
   * Get language info
   */
  getLanguageInfo(code = this.currentLanguage) {
    return this.languages[code] || this.languages.en;
  }

  /**
   * Get all available languages
   */
  getAvailableLanguages() {
    return Object.values(this.languages);
  }

  /**
   * Set current language
   */
  setLanguage(lang) {
    if (this.languages[lang]) {
      this.currentLanguage = lang;
      localStorage.setItem('app_language', lang);
      
      // Emit language change event
      window.dispatchEvent(new CustomEvent('languageChange', { 
        detail: { language: lang, languageInfo: this.languages[lang] }
      }));
      
      // Notify listeners
      this.listeners.forEach(listener => listener(lang));
      
      return true;
    }
    return false;
  }

  /**
   * Subscribe to language changes
   */
  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /**
   * Extract and restore placeholders like {0}, {1}, etc.
   */
  extractPlaceholders(text) {
    const placeholders = [];
    const placeholderRegex = /\{(\d+)\}/g;
    let match;
    
    while ((match = placeholderRegex.exec(text)) !== null) {
      placeholders.push({ full: match[0], index: match[1] });
    }
    
    let cleanText = text.replace(placeholderRegex, '___PLACEHOLDER___');
    return { cleanText, placeholders };
  }

  /**
   * Restore placeholders in translated text
   */
  restorePlaceholders(translatedText, placeholders) {
    let result = translatedText;
    placeholders.forEach(p => {
      result = result.replace('___PLACEHOLDER___', p.full);
    });
    return result;
  }

  /**
   * Translate using MyMemory API (free, 5000 chars/day)
   */
  async translateWithMyMemory(text, targetLang) {
    const sourceLang = 'en';
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLang}|${targetLang}`;
    
    const response = await fetch(url);
    
    if (response.status === 429 || response.status === 403) {
      throw new Error('RATE_LIMIT');
    }
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.responseStatus === 429) {
      throw new Error('RATE_LIMIT');
    }
    
    if (data.responseData && data.responseData.translatedText) {
      // Check if it's a valid translation (not an error message)
      const translated = data.responseData.translatedText;
      if (translated.toLowerCase().includes('mymemory') || 
          translated.toLowerCase().includes('limit') ||
          translated.toLowerCase().includes('error')) {
        throw new Error('RATE_LIMIT');
      }
      return translated;
    }
    
    throw new Error('Invalid response');
  }

  /**
   * Translate using LibreTranslate (backup, may have CORS issues)
   */
  async translateWithLibreTranslate(text, targetLang) {
    const mirrors = [
      'https://libretranslate.de',
      'https://translate.argosopentech.com',
    ];
    
    for (const mirror of mirrors) {
      try {
        const response = await fetch(`${mirror}/translate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            q: text,
            source: 'en',
            target: targetLang,
          }),
        });
        
        if (response.status === 429 || response.status === 403) {
          continue;
        }
        
        if (response.ok) {
          const data = await response.json();
          if (data.translatedText) {
            return data.translatedText;
          }
        }
      } catch (e) {
        continue;
      }
    }
    
    throw new Error('All LibreTranslate mirrors failed');
  }

  /**
   * Main translation method
   */
  async translateText(text, targetLang = this.currentLanguage) {
    // Return original if target is English or text is empty
    if (!text || targetLang === 'en') {
      return text;
    }

    // Check static translations first (instant, no API call)
    if (this.staticTranslations[targetLang] && this.staticTranslations[targetLang][text]) {
      return this.staticTranslations[targetLang][text];
    }

    // Check cache
    const cacheKey = this.getCacheKey(text, targetLang);
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    // Check if API is disabled due to rate limiting
    if (this.isApiLimitReached()) {
      return text; // Return original text
    }

    // Handle placeholders
    const { cleanText, placeholders } = this.extractPlaceholders(text);

    try {
      // Try MyMemory first
      let translated;
      try {
        translated = await this.translateWithMyMemory(cleanText, targetLang);
      } catch (e) {
        if (e.message === 'RATE_LIMIT') {
          // Try backup
          translated = await this.translateWithLibreTranslate(cleanText, targetLang);
        } else {
          throw e;
        }
      }

      // Restore placeholders
      const finalTranslation = this.restorePlaceholders(translated, placeholders);

      // Cache the result
      this.cache.set(cacheKey, finalTranslation);
      this.saveCache();

      // Reset failure count on success
      this.failureCount = 0;

      return finalTranslation;
    } catch (error) {
      this.failureCount++;
      
      if (error.message === 'RATE_LIMIT' || this.failureCount >= this.maxFailures) {
        this.setApiLimitReached();
      }
      
      console.warn('Translation failed:', error.message);
      return text; // Return original text on failure
    }
  }

  /**
   * Translate multiple texts at once
   */
  async translateBatch(texts, targetLang = this.currentLanguage) {
    const results = await Promise.all(
      texts.map(text => this.translateText(text, targetLang))
    );
    return results;
  }

  /**
   * Quick translate (sync) - uses cache/static only, no API
   */
  t(text, targetLang = this.currentLanguage) {
    if (!text || targetLang === 'en') return text;

    // Check static translations
    if (this.staticTranslations[targetLang]?.[text]) {
      return this.staticTranslations[targetLang][text];
    }

    // Check cache
    const cacheKey = this.getCacheKey(text, targetLang);
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    return text;
  }
}

// Singleton instance
const translator = new DynamicTranslator();

export default translator;
export { DynamicTranslator };
