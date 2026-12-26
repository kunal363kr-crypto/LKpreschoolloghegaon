import { useMemo, useState } from 'react';
import { Camera, Film, X, ExternalLink, PlayCircle } from 'lucide-react';
import type { GalleryItem, PublicSiteData } from '../../types/school';
import { DEFAULT_SCHOOL_MEDIA } from '../../data/defaults';
import { SafeImage } from '../SafeImage';
import { formatReadableDate } from '../../utils/calendar';
import { sanitizeExternalUrl } from '../../utils/validation';

interface GalleryPageProps {
  data: PublicSiteData;
}

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.slice(1);
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (parsed.hostname.includes('youtube.com')) {
      const v = parsed.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
      if (parsed.pathname.startsWith('/embed/')) return url;
    }
    return null;
  } catch {
    return null;
  }
}

export function GalleryPage({ data }: GalleryPageProps) {
  const [mediaTab, setMediaTab] = useState<'all' | 'photo' | 'video'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);

  // Merge admin-published Firestore media with the real school photos & videos attached by the school
  const publishedItems = useMemo(() => {
    const adminPublished = data.gallery.filter((item) => item.published && item.consentConfirmed);
    const seen = new Set<string>();
    const combined: GalleryItem[] = [];
    for (const item of [...adminPublished, ...DEFAULT_SCHOOL_MEDIA]) {
      const key = item.url.trim();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      combined.push(item);
    }
    return combined;
  }, [data.gallery]);

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    for (const c of data.galleryCategories) set.add(c.name);
    for (const item of publishedItems) set.add(item.category);
    return Array.from(set);
  }, [data.galleryCategories, publishedItems]);

  const filtered = publishedItems.filter((item) => {
    if (mediaTab !== 'all' && item.mediaType !== mediaTab) return false;
    if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
    return true;
  });

  const youtubeLink = data.socialLinks.find((l) => l.platform === 'YouTube' && l.isVisible);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-lk-pink-deep mb-2">Campus Gallery</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-school-navy leading-tight">
            Photos, videos & event albums
          </h1>
          <p className="mt-4 text-base text-school-navy/80 leading-relaxed">
            Real moments from classrooms, celebrations, and our campus walkthrough at London Kids Preschool, Lohegaon. Children’s media is published only with parent or guardian permission.
          </p>
        </div>

        {youtubeLink && sanitizeExternalUrl(youtubeLink.url) && (
          <a
            href={sanitizeExternalUrl(youtubeLink.url)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 border-lk-pink bg-lk-pink-soft text-sm font-semibold text-school-navy hover:bg-lk-pink/35 whitespace-nowrap self-start"
          >
            Watch on YouTube
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
        )}
      </div>

      {/* Interactive Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-lk-border pb-4">
        <div className="inline-flex items-center gap-1 p-1 bg-lk-cream-deep rounded-xl" role="tablist" aria-label="Gallery media filter">
          {[
            { id: 'all', label: `All Media (${publishedItems.length})` },
            { id: 'photo', label: `Photo Gallery (${publishedItems.filter((i) => i.mediaType === 'photo').length})` },
            { id: 'video', label: `Video Gallery (${publishedItems.filter((i) => i.mediaType === 'video').length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mediaTab === tab.id}
              onClick={() => setMediaTab(tab.id as 'all' | 'photo' | 'video')}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                mediaTab === tab.id
                  ? 'bg-lk-yellow text-school-navy shadow-xs'
                  : 'text-school-navy/70 hover:text-school-navy'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-school-navy text-white border-school-navy'
                  : 'bg-white text-school-navy/75 border-lk-border hover:bg-lk-sky-soft/60'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border-2 border-lk-lavender/60 rounded-3xl p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-lk-lavender-soft text-lk-lavender-deep flex items-center justify-center mx-auto mb-4">
            {mediaTab === 'video' ? <Film className="w-6 h-6" /> : <Camera className="w-6 h-6" />}
          </div>
          <h2 className="font-display text-xl font-bold text-school-navy">
            No {mediaTab === 'video' ? 'videos' : mediaTab === 'photo' ? 'photos' : 'gallery items'} in this category yet
          </h2>
          <p className="text-sm text-school-navy/75 mt-2 max-w-md mx-auto leading-relaxed">
            Try switching to “All” categories or upload new media from the Admin Portal.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => {
            const embedUrl = item.mediaType === 'video' ? getYouTubeEmbedUrl(item.url) : null;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveItem(item)}
                className="text-left bg-white border-2 border-lk-border rounded-3xl overflow-hidden group hover:border-lk-sky transition-colors cursor-pointer shadow-xs"
              >
                <div className="aspect-[3/4] max-h-[420px] w-full bg-school-navy overflow-hidden relative">
                  {item.mediaType === 'video' ? (
                    embedUrl ? (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-school-navy text-white p-6 text-center">
                        <Film className="w-8 h-8 mb-2 text-lk-sky" aria-hidden="true" />
                        <span className="text-sm font-semibold">Play Video</span>
                      </div>
                    ) : (
                      <>
                        <video
                          src={`${sanitizeExternalUrl(item.url)}#t=0.5`}
                          className="w-full h-full object-cover"
                          muted
                          playsInline
                          preload="metadata"
                        />
                        <span className="absolute inset-0 bg-school-navy/25 flex items-center justify-center group-hover:bg-school-navy/35 transition-colors">
                          <span className="w-14 h-14 rounded-full bg-lk-yellow text-school-navy flex items-center justify-center shadow-lg">
                            <PlayCircle className="w-8 h-8" aria-hidden="true" />
                          </span>
                        </span>
                      </>
                    )
                  ) : (
                    <SafeImage
                      src={item.url}
                      alt={`${item.title} – ${item.category} at London Kids Preschool, Lohegaon, Pune`}
                      className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  )}
                </div>
                <div className="p-5">
                  <p className="text-xs font-medium text-school-navy/65 tabular-nums">
                    {item.mediaType === 'video' ? 'Video' : 'Photo'}
                    <span className="mx-2 text-lk-border" aria-hidden="true">·</span>
                    <span>{item.category}</span>
                    {item.eventDate && (
                      <>
                        <span className="mx-2 text-lk-border" aria-hidden="true">·</span>
                        {formatReadableDate(item.eventDate)}
                      </>
                    )}
                  </p>
                  <h3 className="font-display text-base font-bold text-school-navy mt-1">{item.title}</h3>
                  {item.caption && <p className="text-xs text-school-navy/75 mt-1 line-clamp-2 leading-relaxed">{item.caption}</p>}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Media Lightbox Modal */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 bg-school-navy/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setActiveItem(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-lk-border">
              <div>
                <h2 className="font-display text-lg font-bold text-school-navy">{activeItem.title}</h2>
                <p className="text-xs text-school-navy/65">
                  {activeItem.category}
                  {activeItem.eventDate && ` · ${formatReadableDate(activeItem.eventDate)}`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                aria-label="Close media preview"
                className="w-10 h-10 rounded-xl border border-lk-border inline-flex items-center justify-center text-school-navy hover:bg-lk-cream cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-school-navy max-h-[72vh] flex items-center justify-center">
              {activeItem.mediaType === 'video' ? (
                getYouTubeEmbedUrl(activeItem.url) ? (
                  <iframe
                    src={getYouTubeEmbedUrl(activeItem.url)!}
                    title={activeItem.title}
                    className="w-full aspect-[16/9]"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video
                    src={sanitizeExternalUrl(activeItem.url)}
                    controls
                    autoPlay
                    playsInline
                    className="max-h-[70vh] w-auto max-w-full object-contain"
                  />
                )
              ) : (
                <SafeImage
                  src={activeItem.url}
                  alt={`${activeItem.title} – ${activeItem.category} at London Kids Preschool, Lohegaon, Pune`}
                  className="max-h-[70vh] w-auto max-w-full object-contain"
                />
              )}
            </div>
            {activeItem.caption && (
              <p className="px-6 py-4 text-sm text-school-navy/80 leading-relaxed">{activeItem.caption}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
