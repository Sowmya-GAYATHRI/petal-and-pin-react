import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Gift, HeartHandshake, Sparkles } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import SectionHeading from '../components/SectionHeading';
import { useStore } from '../context/StoreContext';
import { readStorage, writeStorage } from '../utils/storage';

const categories = [
  { name: 'Earrings', icon: '✧' }, { name: 'Rings', icon: '♡' }, { name: 'Necklaces', icon: '☼' },
  { name: 'Bracelets', icon: '∞' }, { name: 'Bangles', icon: '◌' }, { name: 'Hair Accessories', icon: '❀' },
  { name: 'Bows & Ribbons', icon: '🎀' }, { name: 'Clutches', icon: '✿' }, { name: 'Anklets', icon: '☾' },
  { name: 'Brooches & Charms', icon: '✦' }
];

export default function Home() {
  const { products } = useStore();
  const navigate = useNavigate();
  const newItems = products.filter(product => product.newArrival).slice(0, 8);
  const favourites = products.filter(product => product.bestSeller).slice(0, 4);
  return <>
    <section className="hero">
      <div className="hero-copy">
        <p className="eyebrow">A LITTLE SOMETHING LOVELY</p>
        <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8 }}>Tiny details that make you <em>feel like you.</em></motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .25, duration: .8 }}>Discover beautiful minimal jewellery and little accessories that make every outfit special.</motion.p>
        <div className="hero-buttons"><Link className="btn primary" to="/shop">Shop the Collection <ArrowRight size={15} /></Link><Link className="btn outline" to="/new-arrivals">Explore New Arrivals</Link></div>
        <div className="hero-note">Made for your everyday magic <span>✿</span></div>
      </div>
      <motion.div className="hero-art" initial={{ opacity: 0, scale: .94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1 }}>
        <div className="art-circle" /><img src="https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=900&q=85" alt="Delicate gold jewellery" loading="eager" />
        <span className="floating-tag">little things<br />♡ big joy</span><span className="sparkle sparkle-one">✧</span><span className="sparkle sparkle-two">✦</span>
      </motion.div>
    </section>
    <div className="ticker" aria-label="Little details, lovely feelings, everyday magic"><div>♡ LITTLE DETAILS · LOVELY FEELINGS · EVERYDAY MAGIC · MADE TO BE YOURS · &nbsp; ♡ LITTLE DETAILS · LOVELY FEELINGS · EVERYDAY MAGIC · MADE TO BE YOURS ·</div></div>
    <section className="section" id="categories"><SectionHeading eyebrow="FIND YOUR FAVOURITE" title="Shop by" accent="category" description="Little treasures for every version of you." /><div className="category-grid">{categories.map((category, index) => <motion.button type="button" key={category.name} className="category-card" onClick={() => navigate(`/shop?category=${encodeURIComponent(category.name)}`)} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * .04 }}><div className="category-icon">{category.icon}</div><h3>{category.name}</h3><small>Explore collection →</small></motion.button>)}</div></section>
    <section className="section tinted"><SectionHeading eyebrow="JUST DROPPED" title="New" accent="arrivals" description="Fresh little favourites to fall in love with." /><div className="product-grid">{newItems.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div><div className="center-action"><Link className="btn outline" to="/new-arrivals">Discover all new arrivals <ArrowRight size={14} /></Link></div></section>
    <section className="section"><SectionHeading eyebrow="THE PETAL & PIN EDIT" title="Our" accent="favourites" description="Pieces you'll reach for, again and again." /><div className="product-grid">{favourites.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div><div className="center-action"><Link className="btn outline" to="/shop">Explore the collection <ArrowRight size={14} /></Link></div></section>
    <section className="best-banner"><div><p className="eyebrow">A NOTE FROM US</p><h2>Why you'll love<br /><em>shopping small.</em></h2><p>Thoughtful details, gift-ready packaging, and pieces picked to make the everyday feel special.</p><Link to="/shop" className="btn primary">Find your little joy</Link></div><div className="benefits"><article><HeartHandshake /><h3>Thoughtfully picked</h3><p>Little details, lovely quality.</p></article><article><Gift /><h3>Gift-ready always</h3><p>Pretty packaging with every order.</p></article><article><Sparkles /><h3>Made for everyday</h3><p>Easy pieces you'll love to wear.</p></article></div></section>
    <section className="newsletter"><p className="eyebrow">A LITTLE LOVE IN YOUR INBOX</p><h2>Stay in the <em>loop.</em></h2><p>New drops, sweet surprises and 10% off your first order.</p><NewsletterForm /></section>
  </>;
}

function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const submit = event => {
    event.preventDefault();
    const normalized = email.trim().toLowerCase();
    const list = readStorage('pp_newsletter', []);
    const next = Array.isArray(list) ? list : [];
    const alreadySubscribed = next.includes(normalized);
    if (!alreadySubscribed) writeStorage('pp_newsletter', [...next, normalized]);
    setMessage(alreadySubscribed ? 'You are already on the list — lovely to see you again! ♡' : 'You are on the list — lovely things are on their way! ♡');
    setEmail('');
  };
  return <form onSubmit={submit}><input type="email" required value={email} onChange={event => setEmail(event.target.value)} placeholder="Your email address" aria-label="Your email address" /><button className="btn primary" type="submit">Count me in ♡</button><small role="status">{message}</small></form>;
}
