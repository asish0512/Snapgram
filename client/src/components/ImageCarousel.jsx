import { ChevronLeft, ChevronRight } from 'lucide-react';

const arrowClass = 'absolute top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow hover:bg-white';

// Shows one image at a time from [{ id, url }]. The parent owns which one is showing.
export default function ImageCarousel({ images, index, onIndexChange, alt }) {
  const many = images.length > 1;
  return (
    <div className="relative aspect-square overflow-hidden rounded-xl bg-neutral-100">
      <img src={images[index].url} alt={many ? `${alt} ${index + 1} of ${images.length}` : alt}
        loading="lazy" className="size-full object-contain" />
      {index > 0 && (
        <button type="button" onClick={() => onIndexChange(index - 1)} aria-label="Previous photo" className={`${arrowClass} left-3`}>
          <ChevronLeft className="size-5" />
        </button>
      )}
      {index < images.length - 1 && (
        <button type="button" onClick={() => onIndexChange(index + 1)} aria-label="Next photo" className={`${arrowClass} right-3`}>
          <ChevronRight className="size-5" />
        </button>
      )}
      {many && (
        <span className="absolute right-3 top-3 rounded-full bg-neutral-900/70 px-2.5 py-1 text-xs text-white">
          {index + 1}/{images.length}
        </span>
      )}
    </div>
  );
}
