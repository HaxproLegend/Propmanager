const ago = (days, hours = 0) => new Date(Date.now() - days * 86400000 - hours * 3600000).toISOString();
const future = (days, hour = 10) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(hour, 0, 0, 0); return d.toISOString(); };
export const demoData = {
  properties: [
    { id: 'p1', name: 'Willow Creek Residences', address: 'Plot 14, HITEC City, Hyderabad, Telangana 500081', city: 'Hyderabad', state: 'Telangana', units: 48, health: 86, type: 'Residential', propertyType: 'Apartment', rent: 28500, bedrooms: 2, furnishing: 'Semi-furnished', amenities: ['Lift', '24/7 security', 'Power backup', 'Covered parking', 'Community garden'], availability: 'Occupied', image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85' },
    { id: 'p2', name: 'The Linden House', address: 'Whitefield Main Road, Bengaluru, Karnataka 560066', city: 'Bengaluru', state: 'Karnataka', units: 32, health: 94, type: 'Residential', propertyType: 'Apartment', rent: 32000, bedrooms: 2, furnishing: 'Fully furnished', amenities: ['Lift', 'Gym', 'Security', 'Clubhouse', 'Visitor parking'], availability: 'Available', image: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1000&q=85' },
    { id: 'p3', name: 'Oak & Ivy Lofts', address: 'Baner Road, Pune, Maharashtra 411045', city: 'Pune', state: 'Maharashtra', units: 26, health: 72, type: 'Mixed use', propertyType: 'Loft', rent: 24500, bedrooms: 1, furnishing: 'Unfurnished', amenities: ['Lift', 'CCTV', 'EV charging', 'Retail nearby'], availability: 'Available', image: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=85' },
    { id: 'p4', name: 'Lakeview Enclave', address: 'Hiranandani Gardens, Powai, Mumbai, Maharashtra 400076', city: 'Mumbai', state: 'Maharashtra', units: 64, health: 91, type: 'Residential', propertyType: 'Apartment', rent: 48500, bedrooms: 2, furnishing: 'Semi-furnished', amenities: ['Lake views', 'Gym', 'Pool', 'Concierge', '24/7 security'], availability: 'Available', image: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=85' },
    { id: 'p5', name: 'Palm Grove Residences', address: 'Kondapur, Hyderabad, Telangana 500084', city: 'Hyderabad', state: 'Telangana', units: 40, health: 89, type: 'Residential', propertyType: 'Townhome', rent: 36000, bedrooms: 3, furnishing: 'Semi-furnished', amenities: ['Private terrace', 'Children’s play area', 'Security', 'Parking'], availability: 'Available', image: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1000&q=85' }
  ],
  payments: [
    { id: 'pay1', tenantId: 't1', propertyId: 'p1', amount: 28500, dueDate: future(4), status: 'Due', method: 'UPI' },
    { id: 'pay2', tenantId: 't2', propertyId: 'p1', amount: 28500, dueDate: future(-2), paidAt: ago(2), status: 'Paid', method: 'Bank transfer' },
    { id: 'pay3', tenantId: 't3', propertyId: 'p2', amount: 32000, dueDate: future(3), status: 'Due', method: 'UPI' },
    { id: 'pay4', tenantId: 't4', propertyId: 'p3', amount: 24500, dueDate: future(-1), paidAt: ago(1), status: 'Paid', method: 'Card' },
    { id: 'pay5', tenantId: 't5', propertyId: 'p2', amount: 32000, dueDate: future(-3), paidAt: ago(3), status: 'Paid', method: 'UPI' }
  ],
  units: [
    { id: 'u1', number: '2B', propertyId: 'p1', tenantId: 't1', bedrooms: 2, occupancy: 'Occupied' },
    { id: 'u2', number: '4A', propertyId: 'p1', tenantId: 't2', bedrooms: 1, occupancy: 'Occupied' },
    { id: 'u3', number: '3C', propertyId: 'p2', tenantId: 't3', bedrooms: 2, occupancy: 'Occupied' },
    { id: 'u4', number: '1A', propertyId: 'p3', tenantId: 't4', bedrooms: 1, occupancy: 'Occupied' },
    { id: 'u5', number: '5D', propertyId: 'p2', tenantId: 't5', bedrooms: 3, occupancy: 'Occupied' }
  ],
  tenants: [
    { id: 't1', name: 'Maya Chen', email: 'maya.chen@email.com', phone: '(512) 555-0184', unitId: 'u1', since: 'Mar 2024' },
    { id: 't2', name: 'Jordan Ellis', email: 'j.ellis@email.com', phone: '(512) 555-0129', unitId: 'u2', since: 'Jun 2023' },
    { id: 't3', name: 'Priya Shah', email: 'priya.shah@email.com', phone: '(512) 555-0172', unitId: 'u3', since: 'Jan 2025' },
    { id: 't4', name: 'Noah Williams', email: 'noah.w@email.com', phone: '(512) 555-0198', unitId: 'u4', since: 'Aug 2024' },
    { id: 't5', name: 'Sofia Martinez', email: 'sofia.m@email.com', phone: '(512) 555-0163', unitId: 'u5', since: 'Feb 2025' }
  ],
  technicians: [
    { id: 'v1', name: 'Marcus Reed', trade: 'Plumbing', rating: '4.9', jobs: 42, status: 'Available', initials: 'MR' },
    { id: 'v2', name: 'Elena Foster', trade: 'Electrical', rating: '4.8', jobs: 36, status: 'On a job', initials: 'EF' },
    { id: 'v3', name: 'Dev Patel', trade: 'HVAC', rating: '5.0', jobs: 28, status: 'Available', initials: 'DP' },
    { id: 'v4', name: 'Sam Rivera', trade: 'General repairs', rating: '4.7', jobs: 31, status: 'Available', initials: 'SR' }
  ],
  requests: [
    { id: 'PM-2841', title: 'Kitchen sink leaking under cabinet', description: 'Water is pooling in the cabinet below the kitchen sink. It seems to be coming from the cold-water pipe connection.', category: 'Plumbing', priority: 'High', status: 'In Progress', tenantId: 't1', propertyId: 'p1', unitId: 'u1', technicianId: 'v1', createdAt: ago(0, 6), updatedAt: ago(0, 2), scheduledAt: future(0, 14), attachments: [], estimatedCost: 180, timeline: [{ label: 'Request submitted', at: ago(0, 6), actor: 'Maya Chen' }, { label: 'Marcus Reed assigned', at: ago(0, 4), actor: 'Alex Morgan' }, { label: 'Visit confirmed for today', at: ago(0, 2), actor: 'Alex Morgan' }], comments: [{ author: 'Maya Chen', text: 'I placed a towel underneath for now. Thank you!', at: ago(0, 5), visibility: 'Tenant' }] },
    { id: 'PM-2838', title: 'Heating not reaching bedroom', description: 'The bedroom stays noticeably colder than the rest of the apartment, even when the thermostat is set to 72.', category: 'HVAC', priority: 'Urgent', status: 'Pending', tenantId: 't3', propertyId: 'p2', unitId: 'u3', technicianId: null, createdAt: ago(0, 3), updatedAt: ago(0, 3), scheduledAt: null, attachments: [], estimatedCost: 0, timeline: [{ label: 'Request submitted', at: ago(0, 3), actor: 'Priya Shah' }], comments: [] },
    { id: 'PM-2833', title: 'Hallway light flickering', description: 'The ceiling light outside the apartment flickers throughout the evening.', category: 'Electrical', priority: 'Medium', status: 'Pending', tenantId: 't2', propertyId: 'p1', unitId: 'u2', technicianId: null, createdAt: ago(1, 5), updatedAt: ago(1, 5), scheduledAt: null, attachments: [], estimatedCost: 0, timeline: [{ label: 'Request submitted', at: ago(1, 5), actor: 'Jordan Ellis' }], comments: [] },
    { id: 'PM-2826', title: 'Dishwasher cycle not completing', description: 'It stops mid-cycle and leaves dishes wet. Filter has been cleaned already.', category: 'Appliance', priority: 'Low', status: 'In Progress', tenantId: 't5', propertyId: 'p2', unitId: 'u5', technicianId: 'v4', createdAt: ago(2, 4), updatedAt: ago(0, 8), scheduledAt: future(1, 11), attachments: [], estimatedCost: 95, timeline: [{ label: 'Request submitted', at: ago(2, 4), actor: 'Sofia Martinez' }, { label: 'Sam Rivera assigned', at: ago(0, 8), actor: 'Alex Morgan' }], comments: [] },
    { id: 'PM-2819', title: 'Bathroom faucet handle is loose', description: 'The hot water handle turns freely and takes a few tries to shut off completely.', category: 'Plumbing', priority: 'Medium', status: 'Resolved', tenantId: 't4', propertyId: 'p3', unitId: 'u4', technicianId: 'v1', createdAt: ago(4), updatedAt: ago(1), scheduledAt: future(-1, 15), attachments: [], estimatedCost: 125, resolvedAt: ago(1), feedback: { rating: 5 }, timeline: [{ label: 'Request submitted', at: ago(4), actor: 'Noah Williams' }, { label: 'Marcus Reed assigned', at: ago(3), actor: 'Alex Morgan' }, { label: 'Repair completed', at: ago(1), actor: 'Marcus Reed' }], comments: [] },
    { id: 'PM-2812', title: 'Front entry door closer is noisy', description: 'The main entry door slams shut and makes a loud noise late at night.', category: 'Structural', priority: 'High', status: 'Resolved', tenantId: 't1', propertyId: 'p1', unitId: 'u1', technicianId: 'v4', createdAt: ago(8), updatedAt: ago(3), scheduledAt: future(-3, 9), attachments: [], estimatedCost: 210, resolvedAt: ago(3), feedback: { rating: 4 }, timeline: [{ label: 'Request submitted', at: ago(8), actor: 'Maya Chen' }, { label: 'Repair completed', at: ago(3), actor: 'Sam Rivera' }], comments: [] },
    { id: 'PM-2807', title: 'Smoke detector battery chirping', description: 'The smoke detector near the living room beeps every few minutes.', category: 'Safety', priority: 'High', status: 'Resolved', tenantId: 't2', propertyId: 'p1', unitId: 'u2', technicianId: 'v2', createdAt: ago(11), updatedAt: ago(6), scheduledAt: future(-6, 12), attachments: [], estimatedCost: 40, resolvedAt: ago(6), feedback: { rating: 5 }, timeline: [{ label: 'Request submitted', at: ago(11), actor: 'Jordan Ellis' }, { label: 'Repair completed', at: ago(6), actor: 'Elena Foster' }], comments: [] }
  ],
  visits: [
    { id: 's1', requestId: 'PM-2841', technicianId: 'v1', startsAt: future(0, 14), duration: '1 hr', status: 'Confirmed' },
    { id: 's2', requestId: 'PM-2826', technicianId: 'v4', startsAt: future(1, 11), duration: '45 min', status: 'Confirmed' },
    { id: 's3', requestId: 'PM-2833', technicianId: 'v2', startsAt: future(2, 9), duration: '30 min', status: 'Needs confirmation' }
  ],
  preventive: [
    { id: 'm1', title: 'Quarterly HVAC filter replacement', propertyId: 'p1', frequency: 'Every 3 months', nextDate: future(7), vendorId: 'v3', status: 'Scheduled' },
    { id: 'm2', title: 'Fire alarm & safety inspection', propertyId: 'p2', frequency: 'Every 6 months', nextDate: future(12), vendorId: 'v2', status: 'Scheduled' },
    { id: 'm3', title: 'Common area deep clean', propertyId: 'p3', frequency: 'Monthly', nextDate: future(19), vendorId: 'v4', status: 'Scheduled' }
  ],
  notifications: [
    { id: 'n1', title: 'A request needs your attention', detail: 'Heating not reaching bedroom · The Linden House', time: ago(0, 3), unread: true, icon: 'alert' },
    { id: 'n2', title: 'Visit scheduled for today', detail: 'Kitchen sink leaking · 2:00 PM with Marcus', time: ago(0, 2), unread: true, icon: 'calendar' },
    { id: 'n3', title: 'Tenant left a review', detail: 'Noah rated their repair 5 stars', time: ago(1), unread: false, icon: 'star' }
  ],
  activity: [
    { id: 'a1', actor: 'Maya Chen', action: 'submitted a request', detail: 'Kitchen sink leaking under cabinet', time: ago(0, 6), type: 'request' },
    { id: 'a2', actor: 'Alex Morgan', action: 'assigned Marcus Reed', detail: 'Kitchen sink leaking · PM-2841', time: ago(0, 4), type: 'assign' },
    { id: 'a3', actor: 'Alex Morgan', action: 'scheduled a visit', detail: 'Today at 2:00 PM · PM-2841', time: ago(0, 2), type: 'calendar' },
    { id: 'a4', actor: 'Marcus Reed', action: 'resolved a request', detail: 'Bathroom faucet handle is loose', time: ago(1), type: 'resolve' },
    { id: 'a5', actor: 'Noah Williams', action: 'left a 5-star review', detail: 'Bathroom faucet handle is loose', time: ago(1, 1), type: 'star' }
  ],
  documents: [
    { id: 'd1', name: 'Willow Creek · HVAC maintenance.pdf', type: 'PDF', propertyId: 'p1', size: '2.4 MB', updatedAt: ago(4) },
    { id: 'd2', name: 'The Linden House · Safety inspection.pdf', type: 'PDF', propertyId: 'p2', size: '1.8 MB', updatedAt: ago(8) },
    { id: 'd3', name: 'Oak & Ivy · Common area.jpg', type: 'JPG', propertyId: 'p3', size: '860 KB', updatedAt: ago(12) }
  ]
};
