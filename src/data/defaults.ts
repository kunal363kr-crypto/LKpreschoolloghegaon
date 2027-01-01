import type {
  AdmissionSettings,
  ClassProgram,
  Facility,
  GalleryItem,
  HeroBanner,
  ProspectusSettings,
  SchoolProfile,
  SchoolSettings,
  SocialLink,
  Teacher,
} from '../types/school';

export const SCHOOL_IMAGES = {
  logo: '/assets/aistudio/logo_a377b49b.jpeg',
  principal: '/assets/aistudio/PRINCIPLE_305b096f.jpeg',
  centreHead: '/assets/aistudio/image_53eb9eae.png',
  independenceDay: '/assets/aistudio/P1_5f542757.jpeg',
  foundationDay: '/assets/aistudio/P_9e56497e.jpeg',
  scholarship: '/assets/aistudio/scholrship_bcfcd35e.jpeg',
  trustAbout: '/assets/aistudio/about_us_71c9b4f7.jpeg',
  staffTeam: '/assets/aistudio/staff_image_77f5e226.jpeg',
};

export const PRINCIPAL_INFO = {
  name: 'Barkha Shrivastav',
  role: 'Principal',
  photoUrl: SCHOOL_IMAGES.principal,
};

export const CENTRE_HEAD_INFO = {
  name: 'Vikas Mogadpalli',
  role: 'Main Trustee',
  designation: 'Founder',
  qualification: 'M.Sc., B.Ed, UGC-NET, Ph.d.',
  photoUrl: SCHOOL_IMAGES.centreHead,
};

export const TRUST_INFO = {
  name: 'Hitarth Public Charitable Trust',
  marathiName: 'हितार्थ सेवाभावी संस्था, पुणे',
  regNo: 'E0009606 PUN',
  bannerUrl: SCHOOL_IMAGES.trustAbout,
  missionQuote: 'किफायती और गुणवत्तापूर्ण शिक्षा के माध्यम से सशक्तिकरण।',
  missionText:
    'समाज के सभी वर्गों, विशेषकर वंचितों को सुलभ, समावेशी और उच्च गुणवत्ता वाली शिक्षा प्रदान करना, ताकि व्यक्ति बेहतर भविष्य के लिए ज्ञान, कौशल और मूल्यों का विकास कर सकें। ट्रस्ट अकादमिक उत्कृष्टता, कौशल विकास और सामाजिक जागरूकता पहलों के माध्यम से समग्र विकास को बढ़ावा देने के लिए प्रतिबद्ध है।',
  visionText:
    'एक ऐसे समतावादी और सशक्त समाज का निर्माण करना जहाँ प्रत्येक व्यक्ति, चाहे उसकी पृष्ठभूमि कुछ भी हो, गुणवत्तापूर्ण शिक्षा और विकास के अवसरों तक पहुँच प्राप्त कर सके, जिससे सतत विकास और सामाजिक परिवर्तन हो सके।',
  trustees: [
    {
      srNo: 1,
      name: 'Mr. Vikas Mogadpalli',
      qualification: 'M.Sc., B.Ed, UGC-NET, Ph.d.',
      designation: 'Founder',
    },
    {
      srNo: 2,
      name: 'Dr. Kailas Tehare',
      qualification: 'M.Sc., B.Ed., M. Phil, Ph.d., Postdoctrate',
      designation: 'Managing Trustee',
    },
    {
      srNo: 3,
      name: 'Mr. Sanjay Gaikwad',
      qualification: 'M.Sc., CSIR-NET',
      designation: 'Managing Trustee',
    },
    {
      srNo: 4,
      name: 'Namrata Lokhande - Mogadpalli',
      qualification: 'B.Tech, CDAC',
      designation: 'Managing Trustee',
    },
  ],
};

export const SCHOLARSHIP_INFO = {
  trustName: 'Hitarth Public Charitable Trust, Pune',
  title: 'Scholarship for Preschool Admission',
  subtitle: 'Helping Your Child Begin Their Education Journey!',
  posterUrl: SCHOOL_IMAGES.scholarship,
  tiers: [
    {
      eligibility: 'Income range up to ₹3.5 Lakh',
      benefit: 'Full Scholarship',
    },
    {
      eligibility: 'Income range ₹3.5 to ₹5 Lakh / Two girl child',
      benefit: 'Scholarship up to 50%',
    },
  ],
  documentsRequired: [
    'Child Birth Certificate',
    'Parent Income Proof',
    'Aadhaar Card',
  ],
  phone: '+91 9011011320',
};

export const DEFAULT_DEMO_TRUSTEES: Teacher[] = [
  {
    id: 'trustee-dr-kailas-tehare',
    name: 'Dr. Kailas Tehare',
    role: 'Managing Trustee',
    qualification: 'M.Sc., B.Ed., M. Phil, Ph.d., Postdoctrate',
    experience: '',
    bio: 'Managing Trustee, Hitarth Public Charitable Trust (Reg No. E0009606 PUN).',
    photoUrl: '',
    sortOrder: 3,
    isVisible: true,
  },
  {
    id: 'trustee-sanjay-gaikwad',
    name: 'Mr. Sanjay Gaikwad',
    role: 'Managing Trustee',
    qualification: 'M.Sc., CSIR-NET',
    experience: '',
    bio: 'Managing Trustee, Hitarth Public Charitable Trust (Reg No. E0009606 PUN).',
    photoUrl: '',
    sortOrder: 4,
    isVisible: true,
  },
  {
    id: 'trustee-namrata-mogadpalli',
    name: 'Namrata Lokhande - Mogadpalli',
    role: 'Managing Trustee',
    qualification: 'B.Tech, CDAC',
    experience: '',
    bio: 'Managing Trustee, Hitarth Public Charitable Trust (Reg No. E0009606 PUN).',
    photoUrl: '',
    sortOrder: 5,
    isVisible: true,
  },
];

export const VERIFIED_LISTINGS = {
  googleMapsUrl: 'https://maps.app.goo.gl/pz6GVafpj5uWgjqm6',
  justdialUrl:
    'https://www.justdial.com/Pune/London-Kids-Preschool-Lohegaon-Moje-Chal/020PXX20-XX20-230614201134-P8H9_BZDET',
  officialWebsiteUrl: 'https://www.londonkids.co.in',
  youtubeUrl: 'https://youtube.com/@londonkidslohegaonpune',
  facebookUrl: 'https://www.facebook.com/p/LondonKids-Lohegaon-100092115633987/',
  ratingSummary: '4.8 – 5.0 / 5',
  ratingNote:
    'Summary across public listings for London Kids Preschool branches in Lohegaon, Pune (Justdial & official centre directory). Check Google Maps or Justdial for the latest individual parent reviews.',
};

export const SCHOOL_VIDEOS = {
  campusTour: '/assets/aistudio/V_1db01c9f.mp4',
  greenRainyDay: '/assets/aistudio/V2_17934768.mp4',
};

export const DEFAULT_SCHOOL_MEDIA: GalleryItem[] = [
  {
    id: 'school-video-campus-tour',
    title: 'Campus Tour – London Kids Preschool, Lohegaon',
    mediaType: 'video',
    category: 'Classrooms & Campus',
    url: SCHOOL_VIDEOS.campusTour,
    caption: 'Walk through our Lohegaon entrance, green outdoor lawn, and theme-painted classrooms with solar system, water cycle, community helpers, good habits, and air transport murals.',
    eventDate: '',
    consentConfirmed: true,
    published: true,
  },
  {
    id: 'school-video-green-rainy-day',
    title: 'Green Day & Rainy Day Celebration',
    mediaType: 'video',
    category: 'Celebrations & Events',
    url: SCHOOL_VIDEOS.greenRainyDay,
    caption: 'Children celebrating Rainy Season and Green Colour Day with colourful umbrellas, microphone speaking activities, rhymes, and handmade classroom boards.',
    eventDate: '',
    consentConfirmed: true,
    published: true,
  },
  {
    id: 'school-photo-independence-day',
    title: 'Independence Day Celebration',
    mediaType: 'photo',
    category: 'Celebrations & Events',
    url: SCHOOL_IMAGES.independenceDay,
    caption: 'Students and educators gathered at our hand-crafted Happy Independence Day display board.',
    eventDate: '',
    consentConfirmed: true,
    published: true,
  },
  {
    id: 'school-photo-foundation-day',
    title: 'Foundation Day at London Kids Lohegaon',
    mediaType: 'photo',
    category: 'Celebrations & Events',
    url: SCHOOL_IMAGES.foundationDay,
    caption: 'Celebrating Foundation Day together in front of our cheerful London Kids Lohegaon mural wall with CCTV monitoring.',
    eventDate: '',
    consentConfirmed: true,
    published: true,
  },
  {
    id: 'school-photo-principal-office',
    title: 'Barkha Shrivastav – Principal',
    mediaType: 'photo',
    category: 'Classrooms & Campus',
    url: SCHOOL_IMAGES.principal,
    caption: 'Principal Barkha Shrivastav at the London Kids Preschool, Lohegaon campus office.',
    eventDate: '',
    consentConfirmed: true,
    published: true,
  },
  {
    id: 'school-photo-centre-head',
    title: 'Vikas Mogadpalli – Main Trustee',
    mediaType: 'photo',
    category: 'Classrooms & Campus',
    url: SCHOOL_IMAGES.centreHead,
    caption: 'Main Trustee & Founder Vikas Mogadpalli of London Kids Preschool, Lohegaon.',
    eventDate: '',
    consentConfirmed: true,
    published: true,
  },
  {
    id: 'school-photo-staff-team',
    title: 'Our Teaching Team – Raksha Bandhan Celebration',
    mediaType: 'photo',
    category: 'Celebrations & Events',
    url: SCHOOL_IMAGES.staffTeam,
    caption: 'Our dedicated educators and teaching team together during Happy Raksha Bandhan at London Kids Preschool, Lohegaon.',
    eventDate: '',
    consentConfirmed: true,
    published: true,
  },
  {
    id: 'school-photo-scholarship',
    title: 'Scholarship for Preschool Admission',
    mediaType: 'photo',
    category: 'Admissions & Trust',
    url: SCHOOL_IMAGES.scholarship,
    caption: 'Full scholarship (income up to ₹3.5 Lakh) and up to 50% scholarship (income ₹3.5–5 Lakh / two girl child) by Hitarth Public Charitable Trust, Pune.',
    eventDate: '',
    consentConfirmed: true,
    published: true,
  },
  {
    id: 'school-photo-hitarth-trust',
    title: 'Hitarth Public Charitable Trust (Reg No. E0009606 PUN)',
    mediaType: 'photo',
    category: 'Admissions & Trust',
    url: SCHOOL_IMAGES.trustAbout,
    caption: 'Official Mission, Vision, and Board of Trustees of Hitarth Public Charitable Trust, Pune.',
    eventDate: '',
    consentConfirmed: true,
    published: true,
  },
];

export const ADMIN_EMAILS = [
  'kunal363kr@gmail.com',
  'vikasmogadpalli@gmail.com',
];

export const ALLOWED_ADMIN_ID = 'LONDONKIDSADMIN';

export const ALLOWED_ADMIN_LOGINS = [
  ...ADMIN_EMAILS,
  ALLOWED_ADMIN_ID,
];

export const DEFAULT_SCHOOL_PROFILE: SchoolProfile = {
  schoolName: 'London Kids Preschool, Lohegaon',
  tagline: 'A warm, joyful foundation for curious young learners in Lohegaon, Pune.',
  address: 'JW2G+FF7, Lohgaon-Shinde Vadgaon Road, Moje Chal, Lohegaon, Pune, Maharashtra 411047',
  contactNumber: '+91 9011011320',
  admissionNumber: '+91 9011011320',
  whatsappNumber: '919011011320',
  centreHead: 'Vikas Mogadpalli',
  email: 'vikasmogadpalli@gmail.com',
  experienceYears: '4 Years',
  timings: '9:00 AM – 2:00 PM',
  timingsConfirmed: false,
  mapsUrl: 'https://maps.app.goo.gl/pz6GVafpj5uWgjqm6',
  mapsEmbedUrl:
    'https://www.google.com/maps?q=London+Kids+Preschool,+JW2G%2BFF7,+Lohgaon-Shinde+Vadgaon+Road,+Moje+Chal,+Lohegaon,+Pune,+Maharashtra+411047&output=embed',
  logoUrl: '/assets/aistudio/logo_a377b49b.jpeg',
  aboutSummary:
    'London Kids Preschool, Lohegaon is a caring preschool and playschool in Lohegaon, Pune offering Playgroup, Nursery, Junior KG, and Senior KG. With 4 years of operating experience, our nursery school focuses on joyful discovery, foundational readiness, and a safe campus monitored by CCTV security.',
  vision:
    'To nurture confident, kind, and curious children in a welcoming preschool environment that respects each child’s pace of growth.',
  mission:
    'To combine structured early childhood routines with smart classrooms, indoor and outdoor play, and hands-on activities guided by dedicated educators.',
  methodology:
    'Activity-based learning blending storytelling, creative arts, sensory exploration, guided play, and interactive smart classroom sessions.',
  centreHeadMessage:
    'Welcome to London Kids Preschool, Lohegaon. We believe the earliest school years should feel joyful, reassuring, and stimulating for both children and parents. We invite you to visit our campus, meet our educators, and experience how our daily activities support your child’s curiosity and confidence.',
  admissionsOpenBadge: 'Admissions Open',
};

export const DEFAULT_SCHOOL_SETTINGS: SchoolSettings = {
  siteTitle: 'London Kids Preschool, Lohegaon | Playschool & Nursery Pune',
  metaDescription:
    'Preschool & playschool in Lohegaon, Pune offering Nursery, Playgroup, Junior KG & Senior KG with CCTV safety and smart classrooms. Apply for admission.',
  footerNote: 'London Kids Preschool, Lohegaon, Pune, Maharashtra.',
  showTestimonials: true,
  showGallery: true,
  showHolidays: true,
  showPrincipal: true,
  heroBannerEnabled: true,
  defaultTheme: 'navy',
  defaultLanguage: 'en',
  showProspectusButton: true,
  showBookVisitButton: true,
  showLanguageSwitcher: true,
  showThemeSwitcher: true,
  showDarkModeToggle: true,
  showWelcomeSplash: true,
  showPrintableCalendar: true,
  showVideosSection: true,
  showReviewsSection: true,
  showCampusMapSection: true,
  showFaqSection: true,
  visitSlots: '9:30 AM, 10:30 AM, 11:30 AM, 12:30 PM',
};

export const DEFAULT_PROSPECTUS_SETTINGS: ProspectusSettings = {
  enabled: true,
  heading: 'Admission Prospectus',
  tagline: 'जहाँ खेल-खेल में सीखते हैं बच्चे!',
  note: 'Note: Fee structure and exact age cut-offs are shared directly at our campus admission desk during counselling. We do not offer a daycare facility.',
  qrLabel: 'Scan for Google Maps',
  externalPdfUrl: '',
  showLeadership: true,
  showFacilities: true,
  showDocuments: true,
  showSteps: true,
  showQrCode: true,
};

export const DEFAULT_HERO_BANNER: HeroBanner = {
  id: 'main',
  heading: 'Preschool & Playschool in Lohegaon, Pune',
  subtitle:
    'A warm, joyful nursery school and kindergarten in Lohegaon offering Playgroup, Nursery, Junior KG, and Senior KG with smart classrooms and CCTV security.',
  ctaText: 'Apply for Admission',
  ctaLink: '/admissions',
  desktopImageUrl: SCHOOL_IMAGES.foundationDay,
  mobileImageUrl: SCHOOL_IMAGES.foundationDay,
  enabled: true,
};

export const DEFAULT_CLASSES: ClassProgram[] = [
  {
    id: 'playgroup',
    name: 'Playgroup',
    slug: 'playgroup',
    ageGroup: '2 – 3 Years',
    ageConfirmed: false,
    timings: '9:00 AM – 2:00 PM',
    description:
      'A gentle first school experience focused on social comfort, sensory play, rhymes, movement, and everyday independence.',
    activities: ['Sensory play', 'Music & rhymes', 'Storytelling', 'Fine motor games'],
    admissionsOpen: true,
    accent: 'yellow',
    sortOrder: 1,
    isVisible: true,
  },
  {
    id: 'nursery',
    name: 'Nursery',
    slug: 'nursery',
    ageGroup: '3 – 4 Years',
    ageConfirmed: false,
    timings: '9:00 AM – 2:00 PM',
    description:
      'Early language, number awareness, creative art, and group play that build curiosity and classroom confidence.',
    activities: ['Phonics songs', 'Colour & shape play', 'Arts & crafts', 'Outdoor movement'],
    admissionsOpen: true,
    accent: 'sky',
    sortOrder: 2,
    isVisible: true,
  },
  {
    id: 'junior-kg',
    name: 'Junior Kindergarten',
    slug: 'junior-kg',
    ageGroup: '4 – 5 Years',
    ageConfirmed: false,
    timings: '9:00 AM – 2:00 PM',
    description:
      'Structured pre-reading, early writing readiness, numeracy games, and collaborative project activities.',
    activities: ['Pre-reading phonics', 'Number concepts', 'Guided craft projects', 'Smart board lessons'],
    admissionsOpen: true,
    accent: 'pink',
    sortOrder: 3,
    isVisible: true,
  },
  {
    id: 'senior-kg',
    name: 'Senior Kindergarten',
    slug: 'senior-kg',
    ageGroup: '5 – 6 Years',
    ageConfirmed: false,
    timings: '9:00 AM – 2:00 PM',
    description:
      'Primary school readiness balancing literacy, early mathematics, expressive communication, and independent thinking.',
    activities: ['Early reading & writing', 'Logic & math games', 'Show & tell speaking', 'Theme exploration'],
    admissionsOpen: true,
    accent: 'purple',
    sortOrder: 4,
    isVisible: true,
  },
];

export const DEFAULT_FACILITIES: Facility[] = [
  {
    id: 'smart-classrooms',
    title: 'Smart Classrooms',
    description:
      'Theme-painted classrooms with solar system, water cycle, community helpers, good habits, and air transport murals paired with child-sized seating.',
    imageUrl: '',
    category: 'Learning',
    accent: 'sky',
    sortOrder: 1,
    isVisible: true,
  },
  {
    id: 'indoor-play-area',
    title: 'Indoor Play Area',
    description:
      'Clean indoor activity space designed for active balance, motor skills, rhymes, and all-weather group play.',
    imageUrl: '',
    category: 'Play',
    accent: 'yellow',
    sortOrder: 2,
    isVisible: true,
  },
  {
    id: 'outdoor-play-area',
    title: 'Outdoor Play Area',
    description:
      'Painted green outdoor play lawn at our Lohegaon campus encouraging fresh air, movement, and joyful morning play.',
    imageUrl: '',
    category: 'Play',
    accent: 'pink',
    sortOrder: 3,
    isVisible: true,
  },
  {
    id: 'cctv-security',
    title: 'CCTV Security',
    description:
      'Campus-wide CCTV monitoring supports parent peace of mind and attentive supervision across classrooms and entry points.',
    imageUrl: SCHOOL_IMAGES.foundationDay,
    category: 'Safety',
    accent: 'purple',
    sortOrder: 4,
    isVisible: true,
  },
  {
    id: 'activity-based-learning',
    title: 'Activity-Based Learning',
    description:
      'Hands-on activities including festival boards, microphone speaking practice, Green Day & Rainy Day themes, and creative crafts.',
    imageUrl: SCHOOL_IMAGES.independenceDay,
    category: 'Learning',
    accent: 'yellow',
    sortOrder: 5,
    isVisible: true,
  },
];

export const DEFAULT_ADMISSION_SETTINGS: AdmissionSettings = {
  isOpen: true,
  academicYear: 'Current Admission Cycle',
  statusNote: 'Enquiries are open. Contact the centre to confirm age criteria, seat availability, and timings.',
  brochureUrl: '',
  brochureLabel: 'Admission Brochure (PDF)',
  procedureSteps: [
    'Submit the online admission enquiry form or call +91 9011011320.',
    'Schedule a campus visit at Lohegaon to meet Main Trustee Vikas Mogadpalli and tour our classrooms.',
    'Review program placement, timings, and required documents with the admissions desk.',
    'Complete the registration form and document verification to confirm your child’s seat.',
  ],
  requiredDocuments: [
    'Birth certificate of the child',
    'Recent passport-size photographs of the child',
    'Parent / Guardian ID proof',
    'Address proof',
  ],
};

export const DEFAULT_SOCIAL_LINKS: SocialLink[] = [
  {
    id: 'youtube',
    platform: 'YouTube',
    label: 'YouTube Channel',
    url: 'https://youtube.com/@londonkidslohegaonpune',
    isVisible: true,
    sortOrder: 1,
  },
  {
    id: 'facebook',
    platform: 'Facebook',
    label: 'Facebook Page',
    url: 'https://www.facebook.com/p/LondonKids-Lohegaon-100092115633987/',
    isVisible: true,
    sortOrder: 2,
  },
  {
    id: 'whatsapp',
    platform: 'WhatsApp',
    label: 'WhatsApp Enquiry',
    url: 'https://wa.me/919011011320',
    isVisible: true,
    sortOrder: 3,
  },
  {
    id: 'website',
    platform: 'Website',
    label: 'Official Franchise Site',
    url: 'https://www.londonkids.co.in',
    isVisible: true,
    sortOrder: 4,
  },
];

export const NOTICE_CATEGORIES = [
  'General Announcement',
  'Holiday Notice',
  'Examination Notice',
  'Admission Notice',
  'Important Announcement',
  'Parent Information',
] as const;

export const EVENT_CATEGORIES = [
  'Annual Function',
  'Sports Day',
  'Independence Day',
  'Republic Day',
  "Children's Day",
  'Festivals',
  'Parent-Teacher Meetings',
  'School Celebrations',
] as const;
