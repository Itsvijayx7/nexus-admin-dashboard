import { subMinutes, subHours, subDays } from 'date-fns';
import { createAvatarDataUri } from '../assets/visuals';

const NOW = new Date();

export const INITIAL_CONVERSATIONS = [
  {
    id: 'MSG-101',
    participantName: 'Maya Al-Mansoor',
    participantEmail: 'maya.al.mansoor@acme.io',
    participantRole: 'VP of Engineering · Acme Corp',
    avatar: createAvatarDataUri('Maya Al-Mansoor', 'MSG-101'),
    tag: 'Enterprise',
    unreadCount: 2,
    updatedAt: subMinutes(NOW, 14).toISOString(),
    messages: [
      {
        id: 'm1',
        sender: 'them',
        text: 'Hi Elena, we just placed order #ORD-9001 for 8 studio displays and enterprise analytics seats.',
        timestamp: subMinutes(NOW, 42).toISOString(),
      },
      {
        id: 'm2',
        sender: 'me',
        text: 'Thanks Maya! I can see the order in our fulfillment queue. Would you like consolidated freight delivery to your SF office?',
        timestamp: subMinutes(NOW, 29).toISOString(),
      },
      {
        id: 'm3',
        sender: 'them',
        text: 'Yes please — consolidated delivery to Suite 400 works best. Also, could we add 4 extra CalDigit TS4 docks to the invoice?',
        timestamp: subMinutes(NOW, 14).toISOString(),
      },
    ],
  },
  {
    id: 'MSG-102',
    participantName: 'Marcus Chen',
    participantEmail: 'marcus.chen@nexusadmin.io',
    participantRole: 'Platform Ops Admin',
    avatar: createAvatarDataUri('Marcus Chen', 'MSG-102'),
    tag: 'Operations',
    unreadCount: 1,
    updatedAt: subMinutes(NOW, 48).toISOString(),
    messages: [
      {
        id: 'm1',
        sender: 'them',
        text: 'Heads up: warehouse telemetry shows Herman Miller Embody stock dipped to 7 units after this morning’s enterprise batch.',
        timestamp: subHours(NOW, 2).toISOString(),
      },
      {
        id: 'm2',
        sender: 'them',
        text: 'I drafted replenishment PO #4419 with the supplier. Ready for your approval whenever you check the catalog.',
        timestamp: subMinutes(NOW, 48).toISOString(),
      },
    ],
  },
  {
    id: 'MSG-103',
    participantName: 'Ethan Kowalski',
    participantEmail: 'ethan.kowalski@northstar.co',
    participantRole: 'Head of Procurement · Northstar',
    avatar: createAvatarDataUri('Ethan Kowalski', 'MSG-103'),
    tag: 'Billing',
    unreadCount: 0,
    updatedAt: subHours(NOW, 4).toISOString(),
    messages: [
      {
        id: 'm1',
        sender: 'them',
        text: 'Can you resend the VAT-compliant PDF receipt for transaction #TXN-54008?',
        timestamp: subHours(NOW, 6).toISOString(),
      },
      {
        id: 'm2',
        sender: 'me',
        text: 'Sent! You can also download transaction statements anytime from your billing portal.',
        timestamp: subHours(NOW, 4).toISOString(),
      },
    ],
  },
  {
    id: 'MSG-104',
    participantName: 'Aria Takahashi',
    participantEmail: 'aria.takahashi@nexusadmin.io',
    participantRole: 'Customer Success Manager',
    avatar: createAvatarDataUri('Aria Takahashi', 'MSG-104'),
    tag: 'Support',
    unreadCount: 1,
    updatedAt: subHours(NOW, 7).toISOString(),
    messages: [
      {
        id: 'm1',
        sender: 'them',
        text: 'Olivia Sterling crossed $10k LTV today. Should we enroll her account in Priority Concierge shipping automatically?',
        timestamp: subHours(NOW, 7).toISOString(),
      },
    ],
  },
  {
    id: 'MSG-105',
    participantName: 'Julian Alvarez',
    participantEmail: 'julian.alvarez@veritas.ai',
    participantRole: 'Director of IT · Veritas AI',
    avatar: createAvatarDataUri('Julian Alvarez', 'MSG-105'),
    tag: 'Logistics',
    unreadCount: 0,
    updatedAt: subDays(NOW, 1).toISOString(),
    messages: [
      {
        id: 'm1',
        sender: 'them',
        text: 'Tracking number NXTRK840204 arrived ahead of schedule. Everything tested cleanly.',
        timestamp: subDays(NOW, 1).toISOString(),
      },
      {
        id: 'm2',
        sender: 'me',
        text: 'Glad to hear it, Julian! Reach out anytime for your Q2 hardware expansion.',
        timestamp: subDays(NOW, 1).toISOString(),
      },
    ],
  },
  {
    id: 'MSG-106',
    participantName: 'Sophia Patel',
    participantEmail: 'sophia.patel@nexusadmin.io',
    participantRole: 'Revenue Ops Admin',
    avatar: createAvatarDataUri('Sophia Patel', 'MSG-106'),
    tag: 'Finance',
    unreadCount: 0,
    updatedAt: subDays(NOW, 2).toISOString(),
    messages: [
      {
        id: 'm1',
        sender: 'them',
        text: 'Monthly conversion rate jumped +2.4% after launching express Apple Pay checkout.',
        timestamp: subDays(NOW, 2).toISOString(),
      },
      {
        id: 'm2',
        sender: 'me',
        text: 'Awesome — let’s include that breakdown in Friday’s executive report.',
        timestamp: subDays(NOW, 2).toISOString(),
      },
    ],
  },
  {
    id: 'MSG-107',
    participantName: 'Priya Nair',
    participantEmail: 'priya.nair@cloudscale.net',
    participantRole: 'Design Systems Lead · CloudScale',
    avatar: createAvatarDataUri('Priya Nair', 'MSG-107'),
    tag: 'Enterprise',
    unreadCount: 0,
    updatedAt: subDays(NOW, 3).toISOString(),
    messages: [
      {
        id: 'm1',
        sender: 'them',
        text: 'We need 12 additional Figma Organization seats provisioned before Monday.',
        timestamp: subDays(NOW, 3).toISOString(),
      },
      {
        id: 'm2',
        sender: 'me',
        text: 'Seats are provisioned and synced with your SSO directory.',
        timestamp: subDays(NOW, 3).toISOString(),
      },
    ],
  },
];
