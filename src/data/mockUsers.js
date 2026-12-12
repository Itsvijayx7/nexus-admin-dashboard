import { subDays, subHours } from 'date-fns';
import { createAvatarDataUri } from '../assets/visuals';

const NOW = new Date();

const RAW_USERS = [
  { fullName: 'Elena Vance', role: 'Super Admin', status: 'Active', department: 'Executive' },
  { fullName: 'Marcus Chen', role: 'Admin', status: 'Active', department: 'Platform Ops' },
  { fullName: 'Sophia Patel', role: 'Admin', status: 'Active', department: 'Revenue Ops' },
  { fullName: 'Liam O\'Connor', role: 'Manager', status: 'Active', department: 'Fulfillment' },
  { fullName: 'Aria Takahashi', role: 'Manager', status: 'Active', department: 'Customer Success' },
  { fullName: 'Noah Lindqvist', role: 'Editor', status: 'Active', department: 'Catalog' },
  { fullName: 'Camille Laurent', role: 'Editor', status: 'Active', department: 'Merchandising' },
  { fullName: 'Devon Brooks', role: 'Manager', status: 'Active', department: 'Finance' },
  { fullName: 'Maya Al-Mansoor', role: 'Customer', status: 'Active', segment: 'VIP' },
  { fullName: 'Ethan Kowalski', role: 'Customer', status: 'Active', segment: 'VIP' },
  { fullName: 'Zoe Mercer', role: 'Customer', status: 'Active', segment: 'Returning' },
  { fullName: 'Julian Alvarez', role: 'Customer', status: 'Active', segment: 'VIP' },
  { fullName: 'Hannah Kim', role: 'Customer', status: 'Active', segment: 'Returning' },
  { fullName: 'Lucas Meyer', role: 'Customer', status: 'Active', segment: 'New' },
  { fullName: 'Olivia Sterling', role: 'Customer', status: 'Active', segment: 'VIP' },
  { fullName: 'Gabriel Silva', role: 'Customer', status: 'Inactive', segment: 'At-Risk' },
  { fullName: 'Chloe Bennett', role: 'Customer', status: 'Active', segment: 'Returning' },
  { fullName: 'Daniel Park', role: 'Customer', status: 'Active', segment: 'Returning' },
  { fullName: 'Amelia Rossi', role: 'Customer', status: 'Active', segment: 'VIP' },
  { fullName: 'Samuel Wright', role: 'Customer', status: 'Suspended', segment: 'At-Risk' },
  { fullName: 'Nadia Volkov', role: 'Admin', status: 'Active', department: 'Security' },
  { fullName: 'Caleb Foster', role: 'Editor', status: 'Inactive', department: 'Catalog' },
  { fullName: 'Isabella Morales', role: 'Customer', status: 'Active', segment: 'Returning' },
  { fullName: 'Owen Gallagher', role: 'Customer', status: 'Active', segment: 'New' },
  { fullName: 'Priya Nair', role: 'Customer', status: 'Active', segment: 'VIP' },
  { fullName: 'Sebastian Weber', role: 'Customer', status: 'Active', segment: 'Returning' },
  { fullName: 'Grace Thornton', role: 'Customer', status: 'Active', segment: 'New' },
  { fullName: 'Isaac Goldstein', role: 'Customer', status: 'Inactive', segment: 'At-Risk' },
  { fullName: 'Freya Lindholm', role: 'Customer', status: 'Active', segment: 'VIP' },
  { fullName: 'Mateo Rivera', role: 'Customer', status: 'Active', segment: 'Returning' },
  { fullName: 'Clara Moreau', role: 'Manager', status: 'Active', department: 'Logistics' },
  { fullName: 'Henry Whitman', role: 'Customer', status: 'Active', segment: 'Returning' },
  { fullName: 'Layla Hassan', role: 'Customer', status: 'Active', segment: 'New' },
  { fullName: 'Victor Novak', role: 'Customer', status: 'Suspended', segment: 'At-Risk' },
  { fullName: 'Evelyn Cho', role: 'Customer', status: 'Active', segment: 'VIP' },
  { fullName: 'Adrian Kapoor', role: 'Customer', status: 'Active', segment: 'Returning' },
  { fullName: 'Scarlett Reid', role: 'Customer', status: 'Active', segment: 'New' },
  { fullName: 'Theo Van Dijk', role: 'Editor', status: 'Active', department: 'Content' },
  { fullName: 'Ruby Sullivan', role: 'Customer', status: 'Active', segment: 'Returning' },
  { fullName: 'Leo Pellegrini', role: 'Customer', status: 'Inactive', segment: 'At-Risk' },
  { fullName: 'Sienna Hayes', role: 'Customer', status: 'Active', segment: 'VIP' },
  { fullName: 'Jasper Wu', role: 'Customer', status: 'Active', segment: 'Returning' },
  { fullName: 'Audrey Lambert', role: 'Customer', status: 'Active', segment: 'New' },
  { fullName: 'Xavier Mendez', role: 'Customer', status: 'Active', segment: 'Returning' },
  { fullName: 'Mila Jovanovic', role: 'Customer', status: 'Active', segment: 'VIP' },
  { fullName: 'Declan Byrne', role: 'Customer', status: 'Active', segment: 'New' },
  { fullName: 'Aurora Vance', role: 'Customer', status: 'Active', segment: 'Returning' },
  { fullName: 'Felix Hartmann', role: 'Customer', status: 'Inactive', segment: 'At-Risk' },
  { fullName: 'Hazel Montgomery', role: 'Customer', status: 'Active', segment: 'Returning' },
  { fullName: 'Roman Sokolov', role: 'Customer', status: 'Suspended', segment: 'At-Risk' },
  { fullName: 'Iris Fernandez', role: 'Customer', status: 'Active', segment: 'VIP' },
  { fullName: 'Miles Kensington', role: 'Customer', status: 'Active', segment: 'New' },
  { fullName: 'Tessa Lind', role: 'Customer', status: 'Active', segment: 'Returning' },
  { fullName: 'Jonas Bergstrom', role: 'Manager', status: 'Active', department: 'Support' },
];

const CITIES = [
  'San Francisco, CA',
  'New York, NY',
  'Austin, TX',
  'Seattle, WA',
  'Chicago, IL',
  'Boston, MA',
  'Toronto, ON',
  'London, UK',
  'Berlin, DE',
  'Amsterdam, NL',
];

export const INITIAL_USERS = RAW_USERS.map((item, idx) => {
  const num = idx + 1;
  const id = `USR-${String(1000 + num)}`;
  const slug = item.fullName.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '');
  const domain =
    item.role === 'Customer'
      ? ['acme.io', 'northstar.co', 'horizonlabs.dev', 'veritas.ai', 'cloudscale.net'][idx % 5]
      : 'nexusadmin.io';
  const daysAgo = Math.floor((idx * 3.4) % 320) + (idx < 10 ? 180 : 2);
  const lastActiveHours = (idx * 7) % 96;

  return {
    id,
    fullName: item.fullName,
    email: `${slug}@${domain}`,
    phone: `+1 (${212 + ((idx * 17) % 700)}) ${String(310 + ((idx * 29) % 600)).padStart(3, '0')}-${String(1400 + ((idx * 137) % 8500)).padStart(4, '0')}`,
    role: item.role,
    status: item.status,
    department: item.department || 'Customer Account',
    segment: item.segment || 'Internal',
    location: CITIES[idx % CITIES.length],
    avatar: createAvatarDataUri(item.fullName, id),
    registrationDate: subDays(NOW, daysAgo).toISOString(),
    lastActiveAt: subHours(NOW, lastActiveHours).toISOString(),
  };
});
