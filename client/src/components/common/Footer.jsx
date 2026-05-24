import brand from '@/brand.config.js';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-200 bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <div className="text-center md:text-left">
            <p className="text-sm font-semibold text-gray-900">{brand.shopName}</p>
            <p className="text-xs text-gray-500">{brand.tagline}</p>
          </div>
          <div className="flex items-center gap-4">
            {brand.contactLink && (
              <a
                href={brand.contactLink}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-medium text-accent hover:underline"
              >
                Contact
              </a>
            )}
            <span className="text-xs text-gray-400">
              &copy; {year} {brand.shopName}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
