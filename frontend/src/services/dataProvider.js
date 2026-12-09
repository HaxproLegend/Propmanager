import { demoData } from '../data/demoData.js';
import { request, apiConfig } from './apiClient.js';

const STORAGE_KEY = 'propmanager.demo.v1';
const copy = (value) => structuredClone(value);
const initial = () => copy(demoData);
let cache;
const read = () => {
  if (cache) return cache;
  try { cache = JSON.parse(localStorage.getItem(STORAGE_KEY)) || initial(); }
  catch { cache = initial(); }
  const sample = initial();
  cache.meetings ||= [];
  cache.payments ||= sample.payments || [];
  if ((cache.properties || []).length < sample.properties.length || (cache.properties || []).some((p) => /Austin|, TX/.test(p.address || ''))) {
    const saved = new Map((cache.properties || []).map((p) => [p.id, p]));
    cache.properties = sample.properties.map((p) => ({ ...p, ...(saved.get(p.id) || {}), address: p.address, city: p.city, state: p.state, propertyType: p.propertyType, rent: p.rent, bedrooms: p.bedrooms, furnishing: p.furnishing, amenities: p.amenities, availability: p.availability }));
  }
  return cache;
};
const persist = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(read()));
const wait = (ms = 120) => new Promise((resolve) => setTimeout(resolve, ms));
const demo = async (collection) => { await wait(); return copy(read()[collection] || []); };

export const provider = {
  mode: apiConfig.mode,
  async list(collection, params = {}) {
    if (apiConfig.mode === 'api') return request(`/${collection}${encodeQuery(params)}`);
    return demo(collection);
  },
  async get(collection, id) {
    if (apiConfig.mode === 'api') return request(`/${collection}/${id}`);
    const record = read()[collection]?.find((item) => item.id === id);
    if (!record) throw new Error('This record could not be found.');
    await wait(); return copy(record);
  },
  async create(collection, payload) {
    if (apiConfig.mode === 'api') return request(`/${collection}`, { method: 'POST', body: JSON.stringify(payload) });
    const data = read(); const record = { ...payload, id: payload.id || `${collection.slice(0, 2)}-${Date.now()}` };
    data[collection] ||= []; data[collection].unshift(record); persist(); return copy(record);
  },
  async update(collection, id, patch) {
    if (apiConfig.mode === 'api') return request(`/${collection}/${id}`, { method: 'PATCH', body: JSON.stringify(patch) });
    const data = read(); const index = data[collection]?.findIndex((item) => item.id === id);
    if (index < 0) throw new Error('This record could not be found.');
    data[collection][index] = { ...data[collection][index], ...patch }; persist(); return copy(data[collection][index]);
  },
  async remove(collection, id) {
    if (apiConfig.mode === 'api') return request(`/${collection}/${id}`, { method: 'DELETE' });
    const data = read(); data[collection] = (data[collection] || []).filter((item) => item.id !== id); persist(); return true;
  },
  async resetDemo() { cache = initial(); persist(); return copy(cache); },
};

function encodeQuery(params) {
  const query = new URLSearchParams(Object.entries(params).filter(([, value]) => value !== '' && value != null));
  return query.size ? `?${query}` : '';
}
