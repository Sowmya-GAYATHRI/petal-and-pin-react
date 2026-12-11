import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, Heart, ShoppingBag, Menu, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Header() {
  const { cartCount, wishlistCount, user } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const closeMenus = () => { setMenuOpen(false); setSearchOpen(false); };
  const submit = event => {
    event.preventDefault();
    navigate(`/shop${query.trim() ? `?search=${encodeURIComponent(query.trim())}` : ''}`);
    closeMenus();
  };
  return <>
    <div className="announcement">A little treat for you — enjoy 10% off your first order with <b>HELLO10</b> ♡</div>
    <header className="site-header">
      <button type="button" className="icon-btn mobile-menu" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(value => !value)}>{menuOpen ? <X /> : <Menu />}</button>
      <Link className="brand" to="/" aria-label="Petal and Pin home" onClick={closeMenus}>Petal &amp; Pin <span>♡</span></Link>
      <nav className={menuOpen ? 'main-nav open' : 'main-nav'} aria-label="Main navigation">
        <NavLink end to="/" onClick={closeMenus}>Home</NavLink>
        <NavLink to="/shop" onClick={closeMenus}>Shop</NavLink>
        <NavLink to="/new-arrivals" onClick={closeMenus}>New Arrivals</NavLink>
        <Link to="/#categories" onClick={closeMenus}>Categories</Link>
      </nav>
      <div className="header-actions">
        <button type="button" className="icon-btn" aria-label="Search products" aria-expanded={searchOpen} onClick={() => setSearchOpen(value => !value)}><Search /></button>
        <Link className="count-link" to="/wishlist" aria-label={`Wishlist, ${wishlistCount} items`}><Heart /><small>{wishlistCount}</small></Link>
         {user?.role === 'ADMIN' ? <Link className="header-user-link" to="/admin">Admin dashboard</Link> : user ? <Link className="header-user-link" to="/account">{user.name?.split(' ')[0] || 'Account'}</Link> : <Link className="header-user-link" to="/account">Sign in / Register</Link>}
        <Link className="count-link" to="/cart" aria-label={`Shopping bag, ${cartCount} items`}><ShoppingBag /><small>{cartCount}</small></Link>
      </div>
    </header>
    {searchOpen && <form className="search-panel" role="search" onSubmit={submit}>
      <input autoFocus value={query} onChange={event => setQuery(event.target.value)} placeholder="Search jewellery, colour, material..." aria-label="Search products" />
      <button type="submit" className="btn primary">Search</button>
      <button type="button" className="icon-btn" onClick={() => setSearchOpen(false)} aria-label="Close search"><X /></button>
    </form>}
  </>;
}
