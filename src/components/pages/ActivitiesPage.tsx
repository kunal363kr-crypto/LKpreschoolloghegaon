import type { PageRoute, PublicSiteData } from '../../types/school';
import { PRINCIPAL_INFO, SCHOOL_IMAGES, SCHOOL_VIDEOS } from '../../data/defaults';
import { SafeImage } from '../SafeImage';

interface ActivitiesPageProps {
  data: PublicSiteData;
  onNavigate: (route: PageRoute) => void;
}

export function ActivitiesPage({ data, onNavigate }: ActivitiesPageProps) {
  const principalVisible = data.settings?.showPrincipal !== false;
  const principalRecord = data.teachers.find((t) => t.role.toLowerCase().includes('principal'));
  const displayPrincipal = principalVisible
    ? principalRecord
      ? {
          name: principalRecord.name,
          role: principalRecord.role,
          photoUrl: principalRecord.photoUrl || PRINCIPAL_INFO.photoUrl,
        }
      : PRINCIPAL_INFO
    : null;

  const learningAreas = [
    {
      title: 'Independence Day & National Celebrations',
      description: 'Patriotic displays, songs, and group performances that introduce children to Indian heritage, unity, and joyful school spirit.',
      image: SCHOOL_IMAGES.independenceDay,
      tone: 'bg-lk-pink-soft border-lk-pink/80',
      objectPos: 'object-top',
    },
    {
      title: 'Foundation Day & Cultural Events',
      description: 'Coming together as a preschool family for annual milestones, festival days, and creative wall displays.',
      image: SCHOOL_IMAGES.foundationDay,
      tone: 'bg-lk-lavender-soft border-lk-lavender/80',
      objectPos: 'object-top',
    },
    ...(displayPrincipal
      ? [
          {
            title: `Principal Desk · ${displayPrincipal.name}`,
            description: `Regular communication with parents and warm daily guidance led by ${displayPrincipal.role} ${displayPrincipal.name} inside our Lohegaon preschool campus.`,
            image: displayPrincipal.photoUrl,
            tone: 'bg-lk-sky-soft border-lk-sky/80',
            objectPos: 'object-top',
          },
        ]
      : []),
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-14">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold text-lk-pink-deep mb-2">Learning Through Play</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-school-navy leading-tight">
          Hands-on experiences that spark curiosity
        </h1>
        <p className="font-baloo text-lg font-bold text-lk-sky-deep mt-2">
          जहाँ खेल-खेल में सीखते हैं बच्चे!
        </p>
        <p className="mt-3 text-base text-school-navy/80 leading-relaxed">
          {data.profile.methodology}
        </p>
      </div>

      {/* Featured Celebration Video */}
      <section className="bg-lk-lavender-soft border-2 border-lk-lavender/70 rounded-3xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5">
          <div className="bg-school-navy rounded-2xl overflow-hidden aspect-[9/16] max-h-[440px] mx-auto shadow-sm">
            <video
              src={`${SCHOOL_VIDEOS.greenRainyDay}#t=0.5`}
              controls
              playsInline
              preload="metadata"
              className="w-full h-full object-contain"
            >
              Your browser does not support video playback.
            </video>
          </div>
        </div>
        <div className="lg:col-span-7 space-y-4">
          <p className="text-sm font-semibold text-lk-lavender-deep">Featured School Celebration</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-school-navy">
            Green Day & Rainy Day Celebration
          </h2>
          <p className="text-base text-school-navy/80 leading-relaxed">
            Our students celebrated monsoon and Green Colour Day with colourful umbrellas, rhymes, confidence-building microphone activities, and vibrant classroom boards.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/gallery')}
            className="inline-flex items-center px-5 py-2.5 rounded-xl bg-lk-yellow text-school-navy text-sm font-bold hover:bg-[#F7C23B] cursor-pointer"
          >
            Watch All Campus Videos
          </button>
        </div>
      </section>

      <div className={`grid grid-cols-1 gap-6 ${learningAreas.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
        {learningAreas.map((area) => (
          <article key={area.title} className={`rounded-3xl border-2 overflow-hidden shadow-xs ${area.tone}`}>
            <div className="aspect-[3/4] max-h-[380px] overflow-hidden bg-white">
              <SafeImage src={area.image} alt={`${area.title} at London Kids Preschool, Lohegaon, Pune`} className={`w-full h-full object-cover ${area.objectPos}`} />
            </div>
            <div className="p-6 sm:p-7">
              <h2 className="font-display text-2xl font-bold text-school-navy">{area.title}</h2>
              <p className="mt-2.5 text-sm sm:text-base text-school-navy/80 leading-relaxed">{area.description}</p>
            </div>
          </article>
        ))}
      </div>

      <div className="bg-lk-yellow-soft border-2 border-lk-yellow rounded-3xl p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-school-navy">See celebrations and school activities</h2>
          <p className="text-sm text-school-navy/80 mt-1">Browse upcoming events, festival celebrations, and campus photos & videos.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/events')}
            className="px-5 py-2.5 rounded-xl bg-school-navy text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
          >
            Events & Notices
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/gallery')}
            className="px-5 py-2.5 rounded-xl border-2 border-lk-yellow bg-white text-school-navy text-sm font-bold cursor-pointer whitespace-nowrap hover:bg-lk-cream"
          >
            Gallery
          </button>
        </div>
      </div>
    </div>
  );
}
