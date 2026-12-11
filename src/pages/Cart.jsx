import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { money } from '../utils/storage';
import SectionHeading from '../components/SectionHeading';
import SmartImage from '../components/SmartImage';

export default function Cart() {
  const { cartItems, setQuantity, removeFromCart, subtotal, shipping, discount, total, getStock, coupon, applyCoupon, removeCoupon } = useStore();
  const [code, setCode] = useState(coupon);
  const navigate = useNavigate();
  return <section className="section page-section">
    <SectionHeading eyebrow="YOUR LITTLE TREASURES" title="Shopping" accent="bag" description="Everything lovely you've picked out." />
    {!cartItems.length ? <div className="empty-card"><div className="empty-icon">♡</div><h2>Your bag is waiting for something lovely.</h2><p>Find a little treasure to make your day.</p><Link className="btn primary" to="/shop">Continue shopping</Link></div> :
      <div className="cart-layout">
        <div className="cart-items">{cartItems.map(({ product, qty }) => <article className="cart-row" key={product.id}>
          <Link to={`/product/${product.id}`}><SmartImage src={product.image} alt={product.name} loading="lazy" /></Link>
          <div className="cart-product"><small>{product.category}</small><h3><Link to={`/product/${product.id}`}>{product.name}</Link></h3><p>{product.color} · {money(product.price)}</p><div className="quantity-control compact"><button type="button" onClick={() => setQuantity(product.id, qty - 1)} aria-label="Decrease quantity"><Minus size={13} /></button><b>{qty}</b><button type="button" onClick={() => setQuantity(product.id, qty + 1)} disabled={qty >= getStock(product.id)} aria-label="Increase quantity"><Plus size={13} /></button></div><small>{getStock(product.id)} available</small></div>
          <strong>{money(product.price * qty)}</strong><button type="button" className="remove-btn" onClick={() => removeFromCart(product.id)} aria-label={`Remove ${product.name}`}><Trash2 size={17} /></button>
        </article>)}</div>
        <aside className="summary-card"><h2>Order summary</h2><p><span>Subtotal</span><b>{money(subtotal)}</b></p>
          <div className="coupon-form"><label htmlFor="coupon-code">Discount code</label><div><input id="coupon-code" value={code} onChange={event => setCode(event.target.value)} placeholder="Try HELLO10" /><button type="button" className="btn outline" onClick={() => applyCoupon(code)}>Apply</button></div>{coupon && <small>Applied: {coupon} · <button type="button" className="text-button" onClick={removeCoupon}>Remove</button></small>}</div>
          {discount > 0 && <p><span>Discount</span><b>−{money(discount)}</b></p>}<p><span>Shipping</span><b>{shipping === 0 ? 'FREE' : money(shipping)}</b></p>
          {subtotal < 999 && <small className="shipping-note">Add {money(999 - subtotal)} more for free shipping ♡</small>}
          <div className="summary-total"><span>Total</span><strong>{money(total)}</strong></div>
          <button type="button" className="btn primary full" onClick={() => navigate('/checkout')}>Proceed to checkout</button><Link className="continue-link" to="/shop">← Continue shopping</Link>
        </aside>
      </div>}
  </section>;
}
