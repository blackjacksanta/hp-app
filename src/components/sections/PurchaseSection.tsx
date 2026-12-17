import { useState } from 'react';
import { ArrowRight, Check, Trash2, X } from 'lucide-react';
import {
  EDITION_OPTIONS,
  EditionOption,
  FINISH_OPTIONS,
  FinishOption,
} from '../../data/voidData';
import { MagneticButton } from '../ui/MagneticButton';

export interface CartItem {
  id: string;
  edition: EditionOption;
  finish: FinishOption;
  quantity: number;
  unitPrice: number;
}

interface PurchaseSectionProps {
  selectedFinish: FinishOption;
  onSelectFinish: (finish: FinishOption) => void;
  cart: CartItem[];
  onAddToCart: (edition: EditionOption, finish: FinishOption) => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
}

export function PurchaseSection({
  selectedFinish,
  onSelectFinish,
  cart,
  onAddToCart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  cartOpen,
  setCartOpen,
}: PurchaseSectionProps) {
  const [selectedEdition, setSelectedEdition] = useState<EditionOption>(EDITION_OPTIONS[0]);
  const [checkedOut, setCheckedOut] = useState(false);

  const unitPrice = selectedEdition.price + selectedFinish.priceDelta;
  const cartSubtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  const formatUSD = (val: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);

  const handleAdd = () => {
    setCheckedOut(false);
    onAddToCart(selectedEdition, selectedFinish);
    setCartOpen(true);
  };

  const handleCheckout = () => {
    setCheckedOut(true);
    onClearCart();
  };

  return (
    <section id="purchase" className="purchase-section">
      <div className="purchase-grid">
        {/* Left: Edition & Finish Configuration */}
        <div>
          <div className="section-kicker">Acquire VOID One</div>
          <h2 className="section-heading" style={{ marginBottom: '40px' }}>
            Configure your acoustic instrument.
          </h2>

          <div className="edition-selector">
            {EDITION_OPTIONS.map((edition) => {
              const active = edition.id === selectedEdition.id;
              return (
                <div
                  key={edition.id}
                  className={`edition-row ${active ? 'active' : ''}`}
                  onClick={() => setSelectedEdition(edition)}
                >
                  <div>
                    <div className="edition-name">{edition.name}</div>
                    <div className="edition-sub">{edition.subtitle}</div>
                  </div>
                  <div className="edition-price">{formatUSD(edition.price)}</div>
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: '40px' }}>
            <div className="section-kicker" style={{ marginBottom: '16px' }}>
              Anodized Aluminum Finish — {selectedFinish.name}
            </div>
            <div className="swatch-row">
              {FINISH_OPTIONS.map((finish) => (
                <button
                  key={finish.id}
                  type="button"
                  aria-label={finish.name}
                  className={`swatch-btn ${finish.id === selectedFinish.id ? 'active' : ''}`}
                  style={{ backgroundColor: finish.aluminumHex }}
                  onClick={() => onSelectFinish(finish)}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right: Minimalist Summary & Add to Cart */}
        <div className="summary-panel">
          <div className="section-kicker" style={{ marginBottom: '22px' }}>
            Build Specification
          </div>

          <div className="summary-row">
            <span className="summary-key">Edition</span>
            <span className="summary-val">{selectedEdition.name}</span>
          </div>
          <div className="summary-row">
            <span className="summary-key">Finish</span>
            <span className="summary-val">{selectedFinish.name}</span>
          </div>
          <div className="summary-row">
            <span className="summary-key">Driver</span>
            <span className="summary-val">45mm Beryllium Dome</span>
          </div>
          <div className="summary-row">
            <span className="summary-key">Included</span>
            <span className="summary-val">{selectedEdition.included[2]}</span>
          </div>

          <div className="summary-total">
            <span className="summary-total-label">Total</span>
            <span className="summary-total-price">{formatUSD(unitPrice)}</span>
          </div>

          <MagneticButton style={{ width: '100%', padding: '15px 28px' }} onClick={handleAdd}>
            <span>Add to Bag</span>
            <ArrowRight size={14} />
          </MagneticButton>
        </div>
      </div>

      {/* Functional Demo Cart Drawer */}
      {cartOpen && (
        <div className="drawer-backdrop" onClick={() => setCartOpen(false)}>
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderBottom: '1px solid var(--hairline)',
                  paddingBottom: '18px',
                  marginBottom: '20px',
                }}
              >
                <span className="section-kicker" style={{ marginBottom: 0 }}>
                  Your Bag ({cart.reduce((a, b) => a + b.quantity, 0)})
                </span>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-silver)',
                    cursor: 'pointer',
                  }}
                  aria-label="Close bag"
                >
                  <X size={18} />
                </button>
              </div>

              {checkedOut ? (
                <div style={{ paddingTop: '28px' }}>
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      border: '1px solid var(--text-warm-white)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '18px',
                    }}
                  >
                    <Check size={18} />
                  </div>
                  <h3
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '24px',
                      marginBottom: '10px',
                    }}
                  >
                    Order Confirmed.
                  </h3>
                  <p style={{ fontSize: '13px', color: 'var(--text-silver)', lineHeight: 1.65 }}>
                    Thank you for experiencing VOID One. This is a functional demo checkout — no
                    payment was processed.
                  </p>
                </div>
              ) : cart.length === 0 ? (
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', paddingTop: '24px' }}>
                  Your bag is currently empty. Select a finish and edition to add VOID One.
                </p>
              ) : (
                <div>
                  {cart.map((item) => (
                    <div key={item.id} className="cart-item">
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 500 }}>
                          {item.edition.name}
                        </div>
                        <div
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '11px',
                            color: 'var(--text-silver)',
                            marginTop: '3px',
                          }}
                        >
                          {item.finish.name} · {formatUSD(item.unitPrice)}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div className="qty-controls">
                          <button
                            type="button"
                            className="qty-btn"
                            onClick={() => onUpdateQty(item.id, -1)}
                          >
                            −
                          </button>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            className="qty-btn"
                            onClick={() => onUpdateQty(item.id, 1)}
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--text-muted)',
                            cursor: 'pointer',
                          }}
                          aria-label="Remove item"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && !checkedOut && (
              <div style={{ borderTop: '1px solid var(--hairline)', paddingTop: '24px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    marginBottom: '20px',
                  }}
                >
                  <span className="summary-total-label">Subtotal</span>
                  <span
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '26px',
                      fontWeight: 700,
                    }}
                  >
                    {formatUSD(cartSubtotal)}
                  </span>
                </div>
                <MagneticButton
                  style={{ width: '100%', padding: '15px 24px' }}
                  onClick={handleCheckout}
                >
                  Complete Demo Checkout
                </MagneticButton>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
