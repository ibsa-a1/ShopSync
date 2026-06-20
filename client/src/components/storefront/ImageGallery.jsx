import { useState } from 'react';
import { Package } from 'lucide-react';

export default function ImageGallery({ images = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const safeImages = images.filter(Boolean);
  const mainImage = safeImages[activeIndex];

  if (safeImages.length === 0) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-2xl bg-gradient-to-br from-slate-100 to-slate-50">
        <Package className="h-16 w-16 text-slate-300" />
      </div>
    );
  }

  return (
    <div>
      <div className="aspect-square overflow-hidden rounded-2xl bg-slate-100">
        <img src={mainImage} alt="" className="h-full w-full object-cover" />
      </div>
      {safeImages.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-3">
          {safeImages.map((img, index) => (
            <button
              key={img}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`aspect-square overflow-hidden rounded-xl cursor-pointer transition ${
                index === activeIndex ? 'ring-2 ring-accent ring-offset-2' : 'opacity-70 hover:opacity-100'
              }`}
            >
              <img src={img} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
