import React, { useEffect, useState } from 'react';
import { Badge, Empty, ListingImage, Skeleton, money } from './ui.jsx';

export default function PropertyPage({ id, request, onAction }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    request(`/api/properties/${id}`).then((result) => {
      setData(result);
      document.title = `${result.property.title} — PropManager`;
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', `${result.property.title} in ${result.property.address}. ${money(result.property.monthly_rent)} per month. Managed through PropManager.`);
    }).catch((err) => setError(err.message));
    return () => { document.title = 'PropManager — Rentals, made clearer'; };
  }, [id, request]);

  return <><header className="header">
    <a className="wordmark" href="/" onClick={(event) => { event.preventDefault(); onAction('home'); }}><span className="mark">P</span> propmanager</a>
    <nav className="header-nav" aria-label="Main navigation"><a href="/" onClick={(e) => { e.preventDefault(); onAction('home'); }}>How it works</a></nav>
    <div className="header-actions"><button className="button button-light" onClick={() => onAction('login')}>Sign in</button><button className="button button-dark" onClick={() => onAction('register')}>Get started</button></div>
  </header>
    <main className="public-property">
      {error && <Empty text={error} />}
      {!data && !error && <Skeleton count={3} />}
      {data && <>
        <div className="page-head"><div className="eyebrow">PROPMANAGER · {data.property.verification_status === 'Verified' ? 'VERIFIED RENTAL LISTING' : 'RENTAL LISTING'}</div><h1>{data.property.title}</h1><p>{data.property.address}</p></div>
        <ListingImage src={data.property.image_url} alt={data.property.title} className="drawer-image">{data.property.property_type}</ListingImage>
        <div className="detail-meta"><Badge value={data.property.status} /><Badge value={data.property.property_type} />{data.property.verification_status === 'Verified' && <Badge value="Verified" />}<span>{money(data.property.monthly_rent)} / month</span></div>
        <p className="detail-description">{data.property.description}</p>
        {data.property.amenities && <div className="amenity-list">{data.property.amenities.split(',').map((item) => <span key={item}>{item.trim()}</span>)}</div>}
        <section className="dash-section"><h2>Units and rooms</h2><div className="unit-list">{data.units.map((unit) => <div className="unit-row" key={unit.id}><strong>{unit.unit_label}</strong><small>{money(unit.monthly_rent)} / month</small><Badge value={unit.status} /></div>)}</div></section>
        <section className="dash-section"><h2>Related homes</h2><div className="listing-grid mini">{data.similar.map((item) => <article className="listing-card" key={item.id}><ListingImage src={item.image_url} alt={item.title}>{item.property_type}</ListingImage><div className="listing-content"><h3>{item.title}</h3><p>{item.address}</p><button className="text-button" onClick={() => { window.location.href = `/p/${item.id}`; }}>View →</button></div></article>)}</div></section>
        <section className="dash-section"><h2>Interested?</h2><p className="detail-description">Sign in to request a viewing, apply through a broker and follow the whole rental in one workspace.</p><button className="button button-dark" onClick={() => onAction('login')}>Sign in to enquire →</button></section>
      </>}
    </main>
    <footer className="footer"><a className="wordmark" href="/" onClick={(e) => { e.preventDefault(); onAction('home'); }}><span className="mark">P</span> propmanager</a><span>Renting, with a little more clarity.</span><span>© 2026 PropManager</span></footer>
  </>;
}
