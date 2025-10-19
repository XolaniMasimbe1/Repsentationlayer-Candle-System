import React from 'react';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-content">
        <div className="footer-brand">Ezelina Candle Co.</div>
        <div className="footer-links">
          <a href="/" className="footer-link">Home</a>
          <a href="/orders" className="footer-link">My Orders</a>
          <a href="/profile" className="footer-link">Profile</a>
        </div>
        <div className="footer-copy">© {new Date().getFullYear()} Ezelina. All rights reserved.</div>
      </div>
    </footer>
  );
}
