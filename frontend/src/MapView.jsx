import React from 'react';
import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import { money } from './ui.jsx';

function FitBounds({ points }) {
  const map = useMap();
  React.useEffect(() => {
    if (points.length) map.fitBounds(L.latLngBounds(points).pad(0.2));
  }, [points, map]);
  return null;
}

export default function MapView({ properties, onSelect }) {
  const located = properties.filter((property) => property.latitude && property.longitude);
  if (!located.length) return <div className="empty-state">No listings in the results have map coordinates yet.</div>;
  const points = located.map((property) => [property.latitude, property.longitude]);
  return <div className="map-wrap"><MapContainer center={points[0]} zoom={11} scrollWheelZoom={false} className="pm-map">
    <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
    <FitBounds points={points} />
    {located.map((property) => <Marker key={property.id} position={[property.latitude, property.longitude]}
      icon={L.divIcon({ className: 'pm-marker', html: `<span>${money(property.monthly_rent)}</span>`, iconSize: [78, 26], iconAnchor: [39, 13] })}>
      <Popup><strong>{property.title}</strong><br />{property.address}<br />{money(property.monthly_rent)} / month<br /><button className="text-button" onClick={() => onSelect(property)}>View details →</button></Popup>
    </Marker>)}
  </MapContainer></div>;
}
