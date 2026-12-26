import React, { createContext, useContext, useEffect, useState } from 'react';

export type AppLanguage = 'en' | 'hi' | 'mr';

export interface LanguageCopy {
  nav: {
    about: string;
    programs: string;
    events: string;
    gallery: string;
    contact: string;
    admissionEnquiry: string;
  };
  mobileBar: {
    call: string;
    whatsapp: string;
    map: string;
    apply: string;
  };
  hero: {
    badgeSuffix: string;
    hindiTagline: string;
    applyBtn: string;
    exploreBtn: string;
    prospectusBtn: string;
    bookVisitBtn: string;
    admissionDesk: string;
    whatsappEnquiry: string;
    statExperience: string;
    statPrograms: string;
    statTimings: string;
    statSafety: string;
    noticeBoard: string;
    viewNotice: string;
    applyNow: string;
  };
  sections: {
    welcomeEyebrow: string;
    welcomeTitle: string;
    readMoreAbout: string;
    programsEyebrow: string;
    programsTitle: string;
    viewAllPrograms: string;
    admissionsOpen: string;
    enquiryClosed: string;
    enquireLink: string;
    whyEyebrow: string;
    whyTitle: string;
    videosEyebrow: string;
    videosTitle: string;
    openVideoGallery: string;
    galleryEyebrow: string;
    galleryTitle: string;
    activitiesLink: string;
    fullGalleryLink: string;
    facilitiesEyebrow: string;
    facilitiesTitle: string;
    exploreFacilities: string;
    eventsEyebrow: string;
    eventsTitle: string;
    viewAll: string;
    noticesEyebrow: string;
    noticesTitle: string;
    noticesLink: string;
    reviewsEyebrow: string;
    reviewsTitle: string;
    readLeaveReview: string;
    visitEyebrow: string;
    visitTitle: string;
    getDirections: string;
    copyAddress: string;
    copied: string;
    whatsappPin: string;
    contactCentre: string;
    ctaTitle: string;
    ctaEnquire: string;
    ctaWhatsapp: string;
  };
}

export const LANGUAGE_OPTIONS: { id: AppLanguage; short: string; label: string }[] = [
  { id: 'en', short: 'EN', label: 'English' },
  { id: 'hi', short: 'हि', label: 'हिन्दी' },
  { id: 'mr', short: 'म', label: 'मराठी' },
];

export const COPY: Record<AppLanguage, LanguageCopy> = {
  en: {
    nav: {
      about: 'About',
      programs: 'Programs',
      events: 'Events',
      gallery: 'Gallery',
      contact: 'Contact',
      admissionEnquiry: 'Admission Enquiry',
    },
    mobileBar: {
      call: 'Call',
      whatsapp: 'WhatsApp',
      map: 'Map',
      apply: 'Apply',
    },
    hero: {
      badgeSuffix: 'Lohegaon, Pune',
      hindiTagline: 'जहाँ हर बच्चा सीखे, खेले और आगे बढ़े!',
      applyBtn: 'Apply for Admission',
      exploreBtn: 'Explore Our School',
      prospectusBtn: 'Download Prospectus',
      bookVisitBtn: 'Book Campus Visit',
      admissionDesk: 'Admission Desk:',
      whatsappEnquiry: 'WhatsApp Enquiry',
      statExperience: 'Operating Experience',
      statPrograms: 'Playgroup to Senior KG',
      statTimings: 'School Timings',
      statSafety: 'Safe Lohegaon, Pune 411047',
      noticeBoard: 'Notice Board',
      viewNotice: 'View Notice →',
      applyNow: 'Apply Now →',
    },
    sections: {
      welcomeEyebrow: 'Namaste, Dear Parents · Welcome',
      welcomeTitle: 'Welcome to Our Preschool in Lohegaon',
      readMoreAbout: 'Read More About Us',
      programsEyebrow: 'Classes & Programs',
      programsTitle: 'Playgroup, Nursery & Kindergarten in Lohegaon Pune',
      viewAllPrograms: 'View All Programs',
      admissionsOpen: 'Admissions Open',
      enquiryClosed: 'Enquiry Closed',
      enquireLink: 'Enquire →',
      whyEyebrow: 'Why Choose Us',
      whyTitle: 'Why parents trust London Kids Lohegaon',
      videosEyebrow: 'Watch Our School in Action',
      videosTitle: 'Campus tour & celebrations',
      openVideoGallery: 'Open Video Gallery',
      galleryEyebrow: 'Learning Through Play & Gallery',
      galleryTitle: 'Real moments from London Kids Lohegaon',
      activitiesLink: 'Activities',
      fullGalleryLink: 'Full Gallery',
      facilitiesEyebrow: 'Facilities & Learning',
      facilitiesTitle: 'Designed for safe discovery every day',
      exploreFacilities: 'Explore Facilities',
      eventsEyebrow: 'Campus Calendar',
      eventsTitle: 'Upcoming Events',
      viewAll: 'View All →',
      noticesEyebrow: 'Parent Circulars',
      noticesTitle: 'Notice Board',
      noticesLink: 'Notices →',
      reviewsEyebrow: 'Parent Reviews & Verified Public Listings',
      reviewsTitle: 'Trusted by families in Lohegaon, Pune',
      readLeaveReview: 'Read & Leave a Review on Google Maps',
      visitEyebrow: 'Visit Our Campus',
      visitTitle: 'Find London Kids Preschool in Lohegaon',
      getDirections: 'Get Directions',
      copyAddress: 'Copy Address',
      copied: 'Copied!',
      whatsappPin: 'WhatsApp Pin',
      contactCentre: 'Contact Centre',
      ctaTitle: 'Preschool Admission in Lohegaon Is Open!',
      ctaEnquire: 'Enquire for Admission',
      ctaWhatsapp: 'Enquire on WhatsApp',
    },
  },
  hi: {
    nav: {
      about: 'हमारे बारे में',
      programs: 'कक्षाएँ',
      events: 'कार्यक्रम',
      gallery: 'गैलरी',
      contact: 'संपर्क',
      admissionEnquiry: 'प्रवेश पूछताछ',
    },
    mobileBar: {
      call: 'कॉल',
      whatsapp: 'व्हाट्सएप',
      map: 'नक्शा',
      apply: 'प्रवेश',
    },
    hero: {
      badgeSuffix: 'लोहेगाँव, पुणे',
      hindiTagline: 'जहाँ हर बच्चा सीखे, खेले और आगे बढ़े!',
      applyBtn: 'प्रवेश के लिए आवेदन करें',
      exploreBtn: 'हमारा स्कूल देखें',
      prospectusBtn: 'प्रोस्पेक्टस डाउनलोड करें',
      bookVisitBtn: 'कैंपस विज़िट बुक करें',
      admissionDesk: 'प्रवेश हेल्पलाइन:',
      whatsappEnquiry: 'व्हाट्सएप पूछताछ',
      statExperience: 'संचालन अनुभव',
      statPrograms: 'प्लेग्रुप से सीनियर केजी',
      statTimings: 'स्कूल समय',
      statSafety: 'सुरक्षित लोहेगाँव, पुणे 411047',
      noticeBoard: 'सूचना पट्ट',
      viewNotice: 'सूचना देखें →',
      applyNow: 'आवेदन करें →',
    },
    sections: {
      welcomeEyebrow: 'नमस्ते, प्रिय अभिभावक · स्वागत है',
      welcomeTitle: 'लंदन किड्स प्रीस्कूल में आपका स्वागत है',
      readMoreAbout: 'हमारे बारे में और जानें',
      programsEyebrow: 'कक्षाएँ और कार्यक्रम',
      programsTitle: 'उम्र के अनुसार सीखने के चरण',
      viewAllPrograms: 'सभी कक्षाएँ देखें',
      admissionsOpen: 'प्रवेश शुरू',
      enquiryClosed: 'पूछताछ बंद',
      enquireLink: 'पूछताछ करें →',
      whyEyebrow: 'हमें क्यों चुनें',
      whyTitle: 'माता-पिता लंदन किड्स लोहेगाँव पर भरोसा क्यों करते हैं',
      videosEyebrow: 'हमारे स्कूल की झलक',
      videosTitle: 'कैंपस टूर और उत्सव',
      openVideoGallery: 'वीडियो गैलरी खोलें',
      galleryEyebrow: 'खेल-खेल में सीखना और गैलरी',
      galleryTitle: 'लंदन किड्स लोहेगाँव के वास्तविक पल',
      activitiesLink: 'गतिविधियाँ',
      fullGalleryLink: 'पूरी गैलरी',
      facilitiesEyebrow: 'सुविधाएँ और सुरक्षा',
      facilitiesTitle: 'हर दिन सुरक्षित सीखने के लिए निर्मित',
      exploreFacilities: 'सुविधाएँ देखें',
      eventsEyebrow: 'स्कूल कैलेंडर',
      eventsTitle: 'आगामी कार्यक्रम',
      viewAll: 'सभी देखें →',
      noticesEyebrow: 'अभिभावक सूचनाएँ',
      noticesTitle: 'सूचना पट्ट',
      noticesLink: 'सूचनाएँ →',
      reviewsEyebrow: 'अभिभावक समीक्षाएँ और सत्यापित लिस्टिंग',
      reviewsTitle: 'लोहेगाँव, पुणे के परिवारों का विश्वास',
      readLeaveReview: 'गूगल मैप्स पर समीक्षा पढ़ें व लिखें',
      visitEyebrow: 'हमारे कैंपस में पधारें',
      visitTitle: 'लोहेगाँव में लंदन किड्स प्रीस्कूल का पता',
      getDirections: 'रास्ता देखें',
      copyAddress: 'पता कॉपी करें',
      copied: 'कॉपी हुआ!',
      whatsappPin: 'व्हाट्सएप लोकेशन',
      contactCentre: 'संपर्क करें',
      ctaTitle: 'अपने बच्चे को दें एक उज्ज्वल शुरुआत!',
      ctaEnquire: 'प्रवेश हेतु पूछताछ करें',
      ctaWhatsapp: 'व्हाट्सएप पर पूछें',
    },
  },
  mr: {
    nav: {
      about: 'आमच्याबद्दल',
      programs: 'वर्ग',
      events: 'कार्यक्रम',
      gallery: 'गॅलरी',
      contact: 'संपर्क',
      admissionEnquiry: 'प्रवेश चौकशी',
    },
    mobileBar: {
      call: 'कॉल',
      whatsapp: 'व्हॉट्सअॅप',
      map: 'नकाशा',
      apply: 'प्रवेश',
    },
    hero: {
      badgeSuffix: 'लोहगाव, पुणे',
      hindiTagline: 'जिथे प्रत्येक मूल खेळातून शिकते आणि घडते!',
      applyBtn: 'प्रवेशासाठी अर्ज करा',
      exploreBtn: 'आमची शाळा पहा',
      prospectusBtn: 'माहितीपत्रक डाउनलोड करा',
      bookVisitBtn: 'कॅम्पस भेट बुक करा',
      admissionDesk: 'प्रवेश संपर्क:',
      whatsappEnquiry: 'व्हॉट्सअॅप चौकशी',
      statExperience: 'अनुभव',
      statPrograms: 'प्लेग्रुप ते सीनियर केजी',
      statTimings: 'शाळेची वेळ',
      statSafety: 'सुरक्षित लोहगाव, पुणे ४११०४७',
      noticeBoard: 'सूचना फलक',
      viewNotice: 'सूचना पहा →',
      applyNow: 'अर्ज करा →',
    },
    sections: {
      welcomeEyebrow: 'नमस्कार, प्रिय पालक · स्वागत आहे',
      welcomeTitle: 'लंडन किड्स प्रीस्कूलमध्ये आपले स्वागत आहे',
      readMoreAbout: 'आमच्याबद्दल अधिक वाचा',
      programsEyebrow: 'वर्ग आणि उपक्रम',
      programsTitle: 'वयोगटानुसार शिक्षणाचे टप्पे',
      viewAllPrograms: 'सर्व वर्ग पहा',
      admissionsOpen: 'प्रवेश सुरू',
      enquiryClosed: 'चौकशी बंद',
      enquireLink: 'चौकशी करा →',
      whyEyebrow: 'आम्हालाच का निवडावे',
      whyTitle: 'लोहगावमधील पालक लंडन किड्सवर विश्वास का ठेवतात',
      videosEyebrow: 'आमच्या शाळेची झलक',
      videosTitle: 'कॅम्पस टूर आणि सण-उत्सव',
      openVideoGallery: 'व्हिडिओ गॅलरी पहा',
      galleryEyebrow: 'खेळातून शिक्षण व गॅलरी',
      galleryTitle: 'लंडन किड्स लोहगावमधील खरे क्षण',
      activitiesLink: 'उपक्रम',
      fullGalleryLink: 'संपूर्ण गॅलरी',
      facilitiesEyebrow: 'सुविधा आणि सुरक्षितता',
      facilitiesTitle: 'दररोज सुरक्षित शोधासाठी तयार केलेला कॅम्पस',
      exploreFacilities: 'सुविधा पहा',
      eventsEyebrow: 'शाळा दिनदर्शिका',
      eventsTitle: 'आगामी कार्यक्रम',
      viewAll: 'सर्व पहा →',
      noticesEyebrow: 'पालक परिपत्रके',
      noticesTitle: 'सूचना फलक',
      noticesLink: 'सूचना →',
      reviewsEyebrow: 'पालकांचे अभिप्राय आणि सत्यापित याद्या',
      reviewsTitle: 'लोहगाव, पुणे येथील कुटुंबांचा विश्वास',
      readLeaveReview: 'गुगल मॅप्सवर अभिप्राय वाचा व द्या',
      visitEyebrow: 'आमच्या कॅम्पसला भेट द्या',
      visitTitle: 'लोहगावमध्ये लंडन किड्स प्रीस्कूल शोधा',
      getDirections: 'मार्ग पहा',
      copyAddress: 'पत्ता कॉपी करा',
      copied: 'कॉपी झाले!',
      whatsappPin: 'व्हॉट्सअॅप पिन',
      contactCentre: 'संपर्क करा',
      ctaTitle: 'तुमच्या बाळाला द्या उज्ज्वल सुरुवात!',
      ctaEnquire: 'प्रवेश चौकशी करा',
      ctaWhatsapp: 'व्हॉट्सअॅपवर विचारा',
    },
  },
};

const LANG_STORAGE_KEY = 'lk_lang';

function readStoredLanguage(): AppLanguage {
  try {
    const val = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (val === 'en' || val === 'hi' || val === 'mr') return val;
  } catch {
    // Ignore storage errors
  }
  return 'en';
}

interface LanguageContextValue {
  lang: AppLanguage;
  setLang: (next: AppLanguage) => void;
  t: LanguageCopy;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  t: COPY.en,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<AppLanguage>(readStoredLanguage);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  return React.createElement(
    LanguageContext.Provider,
    { value: { lang, setLang: setLangState, t: COPY[lang] } },
    children,
  );
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
