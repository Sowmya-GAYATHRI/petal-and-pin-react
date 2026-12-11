import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { money } from '../utils/storage';
import { useStore } from '../context/StoreContext';
import SmartImage from './SmartImage';
export default function ProductCard({ product, index = 0 }) {
  const { wishlist, toggleWishlist, addToCart, getStock } = useStore(); const saved = wishlist.includes(product.id); const stock = getStock(product.id);
  return <motion.article className="product-card" initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .12 }} transition={{ duration: .45, delay: (index % 4) * .06 }}>
    <div className="product-image"><Link to={`/product/${product.id}`} aria-label={`View ${product.name}`}><SmartImage loading="lazy" src={product.image} alt={product.name}/></Link><span className="product-badge">{product.newArrival ? 'NEW ARRIVAL' : product.bestSeller ? 'BEST SELLER' : 'LOVELY PICK'}</span><button className={`wish-btn ${saved ? 'saved' : ''}`} onClick={() => toggleWishlist(product.id)} aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}><Heart fill={saved ? 'currentColor' : 'none'}/></button><button className="quick-add" disabled={stock < 1} onClick={() => addToCart(product.id)}><ShoppingBag size={14}/> {stock < 1 ? 'Out of stock' : 'Quick add'}</button></div>
    <div className="product-info"><small>{product.category}</small><h3><Link to={`/product/${product.id}`}>{product.name}</Link></h3><div className="product-meta"><b>{money(product.price)}</b><span><Star size={12} fill="currentColor"/> {product.rating}</span></div></div>
  </motion.article>;
}
