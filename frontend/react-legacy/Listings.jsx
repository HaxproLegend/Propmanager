import React, { useCallback, useEffect, useState } from 'react';
import MapView from './MapView.jsx';
import { Badge, Drawer, Empty, ListingImage, SectionTitle, Skeleton, date, money } from './ui.jsx';

const TYPES = ['Apartment', 'PG/Hostel', 'Office/Commercial'];
const FURNISHED = ['Unfurnished', 'Semi-furnished', 'Furnished'];
const AMENITIES = ['Parking', 'Lift', 'Security', 'Wi-Fi', 'Power backup', 'Laundry', 'CCTV', 'Garden', 'Balcony', 'Mess', 'Conference room'];
const STATUSES = ['Available', 'Unavailable', 'Rented'];
const EMPTY_FILTERS = { q: '', location: '', property_type: '', min_rent: '', max_rent: '', status: '', bedrooms: '', furnished: '', amenities: '', min_deposit: '', max_deposit: '', verified_only: false, sort: 'newest', lat: '', lng: '', radius_km: '' };

export default function ListingExplorer({ properties, applications, request, act, busy, notify, ownerMode, onChanged, focus, user, initialSearch }) {
  const [results, setResults] = useState(properties);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [view, setView] = useState('grid');
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [ack, setAck] = useState(false);
  const [savedSearches, setSavedSearches] = useState([]);
  const [shortlists, setShortlists] = useState([]);
  const [searchName, setSearchName] = useState('');
  const [unitId, setUnitId] = useState('');
  const [enquiry, setEnquiry] = useState({ message: '', visit_date: '' });

  const loadSideData = useCallback(async () => {
    try {
      const [saved, short] = await Promise.all([request('/api/saved-searches'), request('/api/shortlists')]);
      setSavedSearches(saved.searches); setShortlists(short.properties.map((row) => row.id));
    } catch { /* side panels are non-critical */ }
  }, [request]);
  useEffect(() => { loadSideData(); }, [loadSideData]);
  useEffect(() => { setResults(properties); }, [properties]);
  useEffect(() => { if (initialSearch) setFilters((current) => ({ ...current, q: initialSearch })); }, [initialSearch]);

  const search = async (event, preset = null) => {
    event?.preventDefault();
    const active = preset || filters;
    const params = new URLSearchParams();
    Object.entries(active).forEach(([key, value]) => {
      if (value === true || value === 'true') params.set(key, '1');
      else if (value !== false && value !== '' && value !== null && value !== undefined) params.set(key, value);
    });
    setLoading(true);
    try { const data = await request(`/api/properties?${params.toString()}`); setResults(data.properties); }
    catch (err) { notify(err.message, 'error'); }
    finally { setLoading(false); }
  };

  const openDetail = async (property) => {
    setSelected(null); setUnitId(''); setEnquiry({ message: '', visit_date: '' });
    try { const data = await request(`/api/properties/${property.id || property}`); setSelected(data); }
    catch (err) { notify(err.message, 'error'); }
  };

  useEffect(() => {
    if (!focus?.id) return;
    const property = properties.find((item) => item.id === focus.id);
    if (property) openDetail(property);
  }, [focus?.nonce]);

  const toggleShortlist = async (id) => {
    try {
      if (shortlists.includes(id)) { await request(`/api/shortlists/${id}`, { method: 'DELETE' }); setShortlists(shortlists.filter((item) => item !== id)); }
      else { await request(`/api/shortlists/${id}`, { method: 'POST', body: '{}' }); setShortlists([...shortlists, id]); notify('Saved to shortlist.'); }
    } catch (err) { notify(err.message, 'error'); }
  };

  const saveSearch = async (event) => {
    event.preventDefault();
    if (!searchName.trim()) return;
    try { await request('/api/saved-searches', { method: 'POST', body: JSON.stringify({ name: searchName, filters, is_alert: true }) }); notify('Search saved.'); setSearchName(''); await loadSideData(); }
    catch (err) { notify(err.message, 'error'); }
  };

  const apply = (property) => {
    const payload = { property_id: property.id };
    if (unitId) payload.unit_id = Number(unitId);
    act(() => request('/api/applications', { method: 'POST', body: JSON.stringify(payload) }), `Application sent for ${property.title}.`);
    setSelected(null); onChanged?.();
  };

  const sendEnquiry = async (event) => {
    event.preventDefault();
    try {
      await request(`/api/properties/${selected.property.id}/enquiries`, { method: 'POST', body: JSON.stringify(enquiry) });
      notify('Enquiry sent to the brokerage.'); setEnquiry({ message: '', visit_date: '' }); onChanged?.();
    } catch (err) { notify(err.message, 'error'); }
  };

  const verify = async () => {
    try { await request(`/api/properties/${selected.property.id}/verify`, { method: 'POST', body: '{}' }); notify('Listing marked as verified.'); await openDetail(selected.property.id); }
    catch (err) { notify(err.message, 'error'); }
  };

  const appliedIds = new Set(applications.map((application) => application.property_id));

  return <section className="dash-section listing-explorer">
    <SectionTitle title={ownerMode ? 'My listings' : 'Homes available'} sub={ownerMode ? 'Every property and its unit inventory in one place.' : 'Search homes, rooms and offices — then apply or ask for a viewing.'}
      action={<div className="tabs" role="tablist">{[['grid', 'List'], ['map', 'Map']].map(([key, label]) => <button key={key} role="tab" aria-selected={view === key} className={view === key ? 'active' : ''} onClick={() => setView(key)}>{label}</button>)}</div>} />
    {!ownerMode && <label className="ack-row"><input type="checkbox" checked={ack} onChange={(event) => setAck(event.target.checked)} /> I understand commission entries are ledger records only — PropManager does not collect money.</label>}

    <form className="filter-bar" onSubmit={search}>
      <input aria-label="Search listings" placeholder="Search by name or keyword" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} />
      <input aria-label="Filter by location" placeholder="Area or city" value={filters.location} onChange={(e) => setFilters({ ...filters, location: e.target.value })} />
      <select aria-label="Filter by property type" value={filters.property_type} onChange={(e) => setFilters({ ...filters, property_type: e.target.value })}><option value="">All types</option>{TYPES.map((type) => <option key={type}>{type}</option>)}</select>
      <input aria-label="Minimum rent" type="number" min="0" placeholder="Min rent" value={filters.min_rent} onChange={(e) => setFilters({ ...filters, min_rent: e.target.value })} />
      <input aria-label="Maximum rent" type="number" min="0" placeholder="Max rent" value={filters.max_rent} onChange={(e) => setFilters({ ...filters, max_rent: e.target.value })} />
      <input aria-label="Bedrooms" type="number" min="1" max="20" placeholder="Beds" value={filters.bedrooms} onChange={(e) => setFilters({ ...filters, bedrooms: e.target.value })} />
      <select aria-label="Furnishing" value={filters.furnished} onChange={(e) => setFilters({ ...filters, furnished: e.target.value })}><option value="">Any furnishing</option>{FURNISHED.map((item) => <option key={item}>{item}</option>)}</select>
      <select aria-label="Amenity" value={filters.amenities} onChange={(e) => setFilters({ ...filters, amenities: e.target.value })}><option value="">Any amenity</option>{AMENITIES.map((item) => <option key={item}>{item}</option>)}</select>
      <select aria-label="Sort" value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })}><option value="newest">Newest</option><option value="rent_asc">Rent: low to high</option><option value="rent_desc">Rent: high to low</option></select>
      <label className="check-inline"><input aria-label="Verified only" type="checkbox" checked={filters.verified_only} onChange={(e) => setFilters({ ...filters, verified_only: e.target.checked })} /> Verified only</label>
      {ownerMode && <select aria-label="Filter by status" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}><option value="">Any status</option>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select>}
      <button className="button button-dark" disabled={loading}>{loading ? 'Searching…' : 'Search'}</button>
      <button type="button" className="button button-light" onClick={() => { setFilters(EMPTY_FILTERS); setResults(properties); }}>Clear</button>
    </form>

    <div className="explorer-tools">
      <form className="inline-form compact" onSubmit={saveSearch}><input aria-label="Saved search name" placeholder="Name this search" value={searchName} onChange={(e) => setSearchName(e.target.value)} /><button className="button button-light" disabled={busy}>Save search</button></form>
      {savedSearches.length > 0 && <div className="chip-row">{savedSearches.map((saved) => <button className="chip" key={saved.id} onClick={() => { const preset = { ...EMPTY_FILTERS, ...JSON.parse(saved.filters || '{}') }; setFilters(preset); search(null, preset); }}>{saved.name}</button>)}</div>}
      {shortlists.length > 0 && <span className="shortlist-note">{shortlists.length} shortlisted</span>}
    </div>

    {loading ? <Skeleton count={3} /> : results.length === 0 ? <Empty text="No listings match these filters." /> : view === 'map' ? <MapView properties={results} onSelect={openDetail} /> : <div className="listing-grid">
      {results.map((property) => <article className="listing-card" key={property.id}>
        <button className="listing-image-button" onClick={() => openDetail(property)}><ListingImage src={property.image_url} alt={property.title}>{property.property_type}</ListingImage><span className="image-index">{property.property_type} · {property.unit_count} units</span></button>
        <div className="listing-content"><div className="listing-rent">{money(property.monthly_rent)} <small>/ month</small></div><h3>{property.title}{property.verification_status === 'Verified' && <span className="verified-tag">✓ Verified</span>}</h3><p>{property.address}</p><p className="listing-desc">{property.description || 'A rental listing managed through PropManager.'}</p>
          <div className="listing-actions"><button className="button button-light" onClick={() => openDetail(property)}>View details →</button>
            {!ownerMode && <button className="button button-light" aria-label="Shortlist" onClick={() => toggleShortlist(property.id)}>{shortlists.includes(property.id) ? '★ Saved' : '☆ Shortlist'}</button>}
            {!ownerMode && <button className="button button-dark" disabled={busy || !ack || appliedIds.has(property.id)} onClick={() => act(() => request('/api/applications', { method: 'POST', body: JSON.stringify({ property_id: property.id }) }), `Application sent for ${property.title}.`)}>{appliedIds.has(property.id) ? 'Applied' : ack ? 'Apply' : 'Acknowledge to apply'}</button>}
            {ownerMode && <Badge value={property.status} />}
          </div>
        </div>
      </article>)}
    </div>}

    <Drawer open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.property?.title || ''} sub={selected?.property?.address} wide>
      {selected && <>
        <ListingImage src={selected.property.image_url} alt={selected.property.title} className="drawer-image">{selected.property.property_type}</ListingImage>
        <div className="detail-meta"><Badge value={selected.property.status} /><Badge value={selected.property.property_type} />{selected.property.verification_status === 'Verified' && <Badge value="Verified" />}<span>{money(selected.property.monthly_rent)} / month</span><span>{selected.property.furnished}</span></div>
        <p className="detail-description">{selected.property.description || 'Managed through PropManager with broker coordination.'}</p>
        {selected.property.amenities && <div className="amenity-list">{selected.property.amenities.split(',').map((item) => <span key={item}>{item.trim()}</span>)}</div>}
        {selected.area?.count > 0 && <div className="area-context">Area context: {selected.area.count} homes · average {money(selected.area.avg_rent)} · range {money(selected.area.min_rent)}–{money(selected.area.max_rent)}</div>}
        <SectionTitle title="Units and rooms" sub={`${selected.units.filter((unit) => unit.status === 'Available').length} of ${selected.units.length} available`} />
        {selected.units.length ? <div className="unit-list">{selected.units.map((unit) => <div className="unit-row" key={unit.id}><strong>{unit.unit_label}</strong><small>{money(unit.monthly_rent)} / month</small><Badge value={unit.status} /></div>)}</div> : <Empty text="Unit details will appear here." />}
        <SectionTitle title="Similar homes" />
        {selected.similar.length ? <div className="listing-grid mini">{selected.similar.map((item) => <article className="listing-card" key={item.id}><ListingImage src={item.image_url} alt={item.title}>{item.property_type}</ListingImage><div className="listing-content"><div className="listing-rent">{money(item.monthly_rent)}</div><h3>{item.title}</h3><p>{item.address}</p><button className="text-button" onClick={() => openDetail(item)}>View →</button></div></article>)}</div> : <Empty text="No similar homes yet." />}
        {!ownerMode && <div className="drawer-cta"><form onSubmit={sendEnquiry}><label className="form-field">Request a viewing<textarea name="message" rows="2" maxLength="1000" placeholder="When would you like to visit?" value={enquiry.message} onChange={(e) => setEnquiry({ ...enquiry, message: e.target.value })} /></label><label className="form-field">Preferred date<input name="visit_date" placeholder="e.g. Saturday 4pm" maxLength="40" value={enquiry.visit_date} onChange={(e) => setEnquiry({ ...enquiry, visit_date: e.target.value })} /></label><button className="button button-light" disabled={busy}>Send enquiry</button></form>
          <label className="form-field">Apply for a unit<select value={unitId} onChange={(e) => setUnitId(e.target.value)}><option value="">First available unit</option>{selected.units.filter((unit) => unit.status === 'Available').map((unit) => <option value={unit.id} key={unit.id}>{unit.unit_label}</option>)}</select></label><button className="button button-dark" disabled={busy || !ack || appliedIds.has(selected.property.id)} onClick={() => apply(selected.property)}>{appliedIds.has(selected.property.id) ? 'Already applied' : ack ? 'Apply through broker →' : 'Acknowledge to apply'}</button>
        </div>}
        {user?.role === 'broker' && selected.property.verification_status !== 'Verified' && <button className="button button-light" disabled={busy} onClick={verify}>Mark listing as verified</button>}
      </>}
    </Drawer>
  </section>;
}

export function CompactListingGrid({ properties, title = 'My Properties', sub }) {
  return <section className="dash-section"><SectionTitle title={title} sub={sub} />{properties.length ? <div className="listing-grid">{properties.map((property) => <article className="listing-card" key={property.id}><ListingImage src={property.image_url} alt={property.title}>{property.property_type}</ListingImage><div className="listing-content"><div className="listing-rent">{money(property.monthly_rent)} <small>/ month</small></div><h3>{property.title}{property.verification_status === 'Verified' && <span className="verified-tag">✓ Verified</span>}</h3><p>{property.address}</p><Badge value={property.status} /></div></article>)}</div> : <Empty text="Nothing here yet." />}</section>;
}
