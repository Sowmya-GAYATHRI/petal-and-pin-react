import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SectionHeading from '../components/SectionHeading';
import { useStore } from '../context/StoreContext';
import { money } from '../utils/storage';

export default function Checkout() {
  const { cartItems, subtotal, shipping, discount, total, placeOrder, user, coupon } = useStore();
  const navigate = useNavigate();
  const submitting = useRef(false);
  const [busy, setBusy] = useState(false);
  const [customer, setCustomer] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '' });
  const [address, setAddress] = useState({ line1: user?.address?.line1 || '', city: user?.address?.city || '', state: user?.address?.state || '', pin: user?.address?.pin || '' });
  const [payment, setPayment] = useState('Cash on Delivery (Demo)');
  const [error, setError] = useState('');
  const update = (setter, key, value) => setter(previous => ({ ...previous, [key]: value }));
  const submit = async event => {
    event.preventDefault();
    if (submitting.current || busy || !cartItems.length) return;
    submitting.current = true;
    setBusy(true); setError('');
    try {
      if (!user || user.role !== 'USER') throw new Error('Please sign in with a customer account before checkout.');
      const order = await placeOrder({ customer: { ...customer, email: customer.email.trim().toLowerCase() }, address, payment });
      if (order) navigate(`/order-success/${order.id}`, { replace: true });
      else throw new Error('We could not place your order. Please check your bag and available stock.');
    } catch (err) { setError(err.message); submitting.current = false; setBusy(false); }
  };
  if (!user || user.role !== 'USER') return <section className="section empty-card"><h2>Sign in to continue to checkout.</h2><p>Orders are linked securely to your customer account.</p><Link className="btn primary" to="/account">Sign in</Link></section>;
  if (!cartItems.length) return <section className="section empty-card"><h2>Your bag is empty.</h2><p>Add a few little treasures before checking out.</p><Link className="btn primary" to="/shop">Continue shopping</Link></section>;

  return <section className="section page-section">
    <SectionHeading eyebrow="ALMOST YOURS" title="Lovely things, on their" accent="way" description="Add your delivery details to place your demo order." />
    <form className="checkout-layout" onSubmit={submit}>
      <div className="checkout-form">
        <div className="detail-panel"><h2>Contact information</h2><div className="form-grid">
          <label>Full name<input autoComplete="name" required value={customer.name} onChange={event => update(setCustomer, 'name', event.target.value)} /></label>
          <label>Email address<input autoComplete="email" type="email" required value={customer.email} onChange={event => update(setCustomer, 'email', event.target.value)} /></label>
          <label>Contact number<input autoComplete="tel" required inputMode="tel" pattern="[0-9+() -]{8,16}" value={customer.phone} onChange={event => update(setCustomer, 'phone', event.target.value)} /></label>
        </div></div>
        <div className="detail-panel"><h2>Delivery address</h2><div className="form-grid">
          <label className="wide">Street address<input autoComplete="street-address" required value={address.line1} onChange={event => update(setAddress, 'line1', event.target.value)} /></label>
          <label>City<input autoComplete="address-level2" required value={address.city} onChange={event => update(setAddress, 'city', event.target.value)} /></label>
          <label>State<input autoComplete="address-level1" required value={address.state} onChange={event => update(setAddress, 'state', event.target.value)} /></label>
          <label>PIN code<input autoComplete="postal-code" required inputMode="numeric" pattern="[0-9]{6}" maxLength="6" value={address.pin} onChange={event => update(setAddress, 'pin', event.target.value)} /></label>
        </div></div>
        <div className="detail-panel"><h2>Demo payment method</h2>
          {['Cash on Delivery (Demo)', 'UPI (Demo)', 'Card (Demo)'].map(method => <label className="payment-option" key={method}><input type="radio" name="payment" checked={payment === method} onChange={() => setPayment(method)} /> {method}</label>)}
          <small>No real payment details are requested or processed. This is a simulated checkout.</small>
        </div>
      </div>
      <aside className="summary-card"><h2>Your order</h2>
        {cartItems.map(({ product, qty }) => <p key={product.id}><span>{product.name} × {qty}</span><b>{money(product.price * qty)}</b></p>)}
        <hr /><p><span>Subtotal</span><b>{money(subtotal)}</b></p>
        {discount > 0 && <p><span>Discount ({coupon})</span><b>−{money(discount)}</b></p>}
        <p><span>Shipping</span><b>{shipping === 0 ? 'FREE' : money(shipping)}</b></p>
        <div className="summary-total"><span>Total</span><strong>{money(total)}</strong></div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" className="btn primary full" disabled={busy}>{busy ? 'Placing your order…' : 'Place demo order ♡'}</button>
        <small>Frontend demonstration only. No real payment or shipping is processed.</small>
        <Link className="continue-link" to="/cart">← Return to bag</Link>
      </aside>
    </form>
  </section>;
}
