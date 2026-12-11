import { Link, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { money } from '../utils/storage';
import SmartImage from '../components/SmartImage';

export default function OrderSuccess() {
  const { id } = useParams();
  const { orders, user } = useStore();
  const order = orders.find(item => item.id === id && item.customer?.email === user?.email);
  if (!order) return <section className="section empty-card"><h2>Order confirmation unavailable.</h2><p>You can still find saved purchases in your order history.</p><Link className="btn primary" to="/orders">View my orders</Link><Link className="continue-link" to="/">Back to Home</Link></section>;
  return <section className="section page-section"><div className="success-card">
    <div className="success-icon"><CheckCircle2 size={46} /></div>
    <p className="eyebrow">A LITTLE SOMETHING LOVELY IS ON ITS WAY</p>
    <h1>Thank you, <em>{order.customer.name}!</em></h1>
    <p>Your demo order has been placed successfully.</p>
    <div className="success-order-number">Order number <b>{order.id}</b><small>{new Date(order.date).toLocaleString('en-IN')}</small></div>
    <div className="success-items">{order.items.map(item => <div className="ordered-item" key={item.id}><SmartImage src={item.image} alt={item.name} /><div><b>{item.name}</b><small>Qty {item.qty} · {item.color || item.category}</small></div><strong>{money(item.price * item.qty)}</strong></div>)}</div>
    <div className="success-summary"><span>{order.payment}</span><strong>{money(order.total)}</strong></div>
    <div className="success-delivery"><b>Delivering to</b><p>{order.customer.name}<br />{order.address?.line1}, {order.address?.city}, {order.address?.state} {order.address?.pin}</p></div>
    <div className="success-actions"><Link className="btn primary" to={`/orders/${order.id}`}>View order details</Link><Link className="btn outline" to="/orders">My orders</Link><Link className="btn outline" to="/shop">Continue shopping</Link><Link className="continue-link" to="/">Back to Home</Link></div>
    <small>Payment is simulated. This confirmation is saved in this browser's demo order history.</small>
  </div></section>;
}
