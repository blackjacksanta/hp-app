import { ArrowUpRight, ShoppingBag } from 'lucide-react';
import { MagneticButton } from './MagneticButton';

interface MinimalNavProps {
  chapterIndex: number;
  cartCount: number;
  onBuyNowClick: () => void;
  onOpenCart: () => void;
}

export function MinimalNav({
  chapterIndex,
  cartCount,
  onBuyNowClick,
  onOpenCart,
}: MinimalNavProps) {
  return (
    <header className="nav-minimal">
      <a href="#top" className="void-wordmark">
        VOID
      </a>

      <nav className="nav-center-links">
        <a href="#top" className={`nav-link ${chapterIndex < 2 ? 'active' : ''}`}>
          {chapterIndex < 2 ? '• Overview' : 'Overview'}
        </a>
        <a href="#stage" className={`nav-link ${chapterIndex >= 2 && chapterIndex < 5 ? 'active' : ''}`}>
          {chapterIndex >= 2 && chapterIndex < 5 ? '• Design' : 'Design'}
        </a>
        <a href="#stage" className={`nav-link ${chapterIndex >= 5 ? 'active' : ''}`}>
          {chapterIndex >= 5 ? '• Sound' : 'Sound'}
        </a>
        <a href="#specs" className="nav-link">
          Specs
        </a>
      </nav>

      <div className="nav-right">
        <MagneticButton onClick={onBuyNowClick}>
          <span>Buy now</span>
          <ArrowUpRight size={14} />
        </MagneticButton>
        <button
          type="button"
          className="cart-icon-btn"
          onClick={onOpenCart}
          aria-label="Open cart"
        >
          <ShoppingBag size={16} />
          {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </button>
      </div>
    </header>
  );
}
