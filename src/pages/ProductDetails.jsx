import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Heart, Minus, Plus, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { money } from '../utils/storage';
import ProductCard from '../components/ProductCard';
import SmartImage from '../components/SmartImage';

export default function ProductDetails() {
  const { id } = useParams();
  const { products, addToCart, toggleWishlist, wishlist, getStock } = useStore();
  const product = products.find(item => item.id === id);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState('');
  const navigate = useNavigate();
  if (!product) return <section className="section empty-state"><h2>We couldn't find that little treasure.</h2><Link className="btn primary" to="/shop">Back to shop</Link></section>;
  const stock = getStock(product.id);
  const gallery = product.images?.length ? product.images : [product.image];
  const activeImage = selectedImage || gallery[0] || product.image;
  const related = products.filter(item => item.category === product.category && item.id !== product.id).slice(0, 4);
  const buy = () => { if (addToCart(product.id, quantity)) navigate('/checkout'); };
  const fallback = event => { event.currentTarget.src = '/assets/product-fallback.svg'; };

  return <section className="section page-section">
    <div className="breadcrumbs"><Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / {product.category}</div>
    <div className="detail-layout">
      <div className="detail-gallery"><div className="detail-photo"><SmartImage src={activeImage} alt={product.name} /></div>
        {gallery.length > 1 && <div className="detail-thumbnails">{gallery.map((image, index) => <button type="button" key={`${image}-${index}`} className={activeImage === image ? 'active' : ''} onClick={() => setSelectedImage(image)} aria-label={`View product image ${index + 1}`}><SmartImage src={image} alt="" /></button>)}</div>}
      </div>
      <div className="detail-copy"><p className="eyebrow">{product.category}</p><h1>{product.name}</h1>
        <div className="detail-rating"><Star size={15} fill="currentColor" /> {product.rating} · {product.reviews} lovely reviews</div>
        <div className="price">{money(product.price)}</div><p>{product.description}</p>
        <div className="detail-specs"><p><b>Material</b><span>{product.material}</span></p><p><b>Colour</b><span>{product.color}</span></p><p><b>Design</b><span>{product.pattern}</span></p><p><b>Availability</b><span className={stock > 0 ? 'in-stock' : 'out-stock'}>{stock > 0 ? `${stock} in stock` : 'Out of stock'}</span></p></div>
        <div className="quantity-control"><span>Quantity</span><button type="button" onClick={() => setQuantity(value => Math.max(1, value - 1))} aria-label="Decrease quantity"><Minus size={15} /></button><b>{quantity}</b><button type="button" onClick={() => setQuantity(value => Math.min(stock || 1, value + 1))} disabled={quantity >= stock} aria-label="Increase quantity"><Plus size={15} /></button></div>
        <div className="detail-actions"><button type="button" className="btn primary" disabled={!stock} onClick={() => addToCart(product.id, quantity)}>Add to bag ♡</button><button type="button" className="btn outline" onClick={() => toggleWishlist(product.id)}><Heart size={15} fill={wishlist.includes(product.id) ? 'currentColor' : 'none'} /> {wishlist.includes(product.id) ? 'Saved' : 'Wishlist'}</button></div>
        <button type="button" className="btn outline buy-now" disabled={!stock} onClick={buy}>Buy now</button>
        <p className="detail-footnote">Gift-ready packaging · Easy everyday styling · Secure demo checkout</p>
      </div>
    </div>
    <div className="review-panel"><h2>Customer <em>love</em></h2><div className="review-summary"><b>★ {product.rating}/5</b><span>Based on {product.reviews} demo reviews</span></div><p>“Such a lovely little piece. The details feel delicate and easy to style.”</p><small>— Petal & Pin customer review preview</small></div>
    <div className="related-section"><h2>You may also <em>love</em></h2><div className="product-grid">{related.map((item, index) => <ProductCard key={item.id} product={item} index={index} />)}</div></div>
  </section>;
}
