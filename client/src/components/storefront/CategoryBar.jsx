import { Link, useLocation } from 'react-router-dom';
import { useCategories } from '@/hooks/useCategories.js';

export default function CategoryBar() {
  const { categories, loading } = useCategories();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  if (loading && categories.length === 0) {
    return (
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-9 w-24 shrink-0 skeleton rounded-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
      <Link
        to="/products"
        className={`chip shrink-0 ${isActive('/products') ? 'chip-active' : ''}`}
      >
        All
      </Link>
      {categories
        .filter((cat) => cat.slug !== 'uncategorized')
        .map((cat) => (
          <Link
            key={cat._id}
            to={`/category/${cat.slug}`}
            className={`chip shrink-0 ${isActive(`/category/${cat.slug}`) ? 'chip-active' : ''}`}
          >
            {cat.icon && <span>{cat.icon}</span>}
            {cat.name}
          </Link>
        ))}
    </div>
  );
}
