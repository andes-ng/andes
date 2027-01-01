import type {
  AndesRichTextBrand,
  AndesRichTextSnippet,
  AndesRichTextTemplate,
  AndesTemplateVariable,
} from '../lib/rich-text-editor';

/*
 * Sample data for the document, email and template stories of the Rich Text Editor: a variable
 * catalogue, sample data, a brand, snippets and starter templates (a welcome notification, a
 * password reset, an invoice, a contract with a repeated table, a certificate and an onboarding
 * letter). Internal to the stories: excluded from the library build in `tsconfig.lib.json`.
 * The images are small generated PNG files embedded as data URLs, so the stories need no network.
 */

export const LOGO_SRC =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAYAAADimHc4AAAEo0lEQVR4AeydPWxbVRTHzzVNl7KBBKjEpSxUiBFo4i6wAgMTQ6Q4qAJUiRl1gQVGOrAwQAEpdujCQr/2LrH7oUpVv9R2qfKSJqrUSh36oVa2b++JFDV2XnzP9fP18ev7W7mK773/e897v1+uLb0lJcJLlQAEqOInggAIUCagXB4nAAKUCSiXxwmAAGUCyuUHPgHl6eoXk1Ozv5Qr1dPl6bm1cmXOFqtVV939npqcrv5cdiwG9Rgs4I2PZ/e6gotkzElTKv1IZD4jQ29S4V7mLXfLnxtjfiLHgpkwGzcW9BMk4O2p6jc7d5jLrmAlqMq4hWNcjzEVZuNOxMGQ7cUCJqdmD5VK5qgh82pIgSJlmY07EX8zK+l9iwSUP5x51/3VH5FuWvicMUfWmQlASAQYmthRd2Z3CfZDxBFYZzUxUeO3rvX98QrYvf/r/e6vH5/5fTGmTBo6sM4uZWrzkFfAK6X21OYFeC8nIGHnFWCNgQA5866khJ1XgLEEAV1Y5R0JO68A9/m/R14SyS4CxnjZ+QV07YjOsAlAwLCJBu43QgGBV1aQOAQoi4YACBgtgdcP7KOPfj9In/z/Q9/GGc7GvrrCnYC9MxXatfs1L1fOcNYbzBgonAAGK2UWkpXu2ZsrnIBeANp9CFA2AAEQoExAuTxOQGQBvu0hwEco8jwERAbs2x4CfIQiz0NAZMC+7XMjgJ/L8POZcXmG4wMrnc+NAH4uI3k0wBnOSgFo53IjgMFKYYVkpXvGyuVGQCwA2vtCgLIBCICACARytCVOgLIsCIAAZQLK5XECIECZgHL56CfgZX2GMyxv0QXwcxnJowHOcHZYN5aXfaILYLBSGCFZ6Z7jnosuYNwBaF8fBCgbGKIA5TvJaXkIUBYHARCgTEC5PE4ABCgTUC6PEwABygSUy+MEQIAyAeXyOAEZBWRdDgFZCWZcDwEZAWZdDgFZCWZcDwEZAWZdDgFZCWZcDwEZAWZdHl3Aozv3xdfYL9tvrrdAv2y/uZB9erOD9qMLuH2sQZKb5gxnt7sRnuPMdvMb45zh7Ea/9zfPcaZ3vLfPGc72jg+7H13AvcUbdOH7f+jMl7/2bZzh7HY3yHOcGZd9trvO0PHoAkIvqGj5fAp4iSxBgLJMCIAAZQLK5f0nwNJd5WvMb3kBO68AS/ZSfgnoXrmEnVeAMQQBNNhLws4rwFIJAgbjTxJ2Jd/e7ac7T1hLV3w5zHcTsETXrH10vHt0a88rYPXin4/JdGbI2mdbl2MklYBjZdqtr1aa/z1Jnd806BXA2eVG/SqRPczv0SQE7OHk3L/XJUmRAN4oadZ/c6fgkPtmf8h9tFQCD9wH/1zSdKxSp7cOigXw0qRZ+6NFrQ/cd8IZ7qO9IMBMzNP2+0lznv+B24sJz7sgAbzXWuPY0nJz/tN2y77X6dhv3amou7bEc0Vq7pMgcR/LCx3qfNcy7X3MZOniwloog2ABGwXunK/dWjlb+ytp1qquvZM05k2R2nKjtidp1GZXGvWjq4sLNze4hP4eWEBoIeTTCUBAOpeRjULAyFCnF4KAdC4jG4WAkaFOLwQB6VxGNgoBHtSxp58DAAD//3pqSTwAAAAGSURBVAMAslRB35Wi2hIAAAAASUVORK5CYII=';
export const HERO_SRC =
  'data:image/png;base64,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';
export const SIGNATURE_SRC =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMgAAAA8CAIAAACsOWLGAAABQElEQVR42u3b4W0CQQwF4VcORaT/tkIFQSisk7X9jfgJJzM3rLjVXb6BAkIBhAVhQViAsCAsCAsQFoQFYQHCgrAgLEBYEBaEBWwP6/H4+um16hTe6SGTPK4q7HIPmapycF4tPKS1ys/fPCOpCz2ko83qD/IwPKwjOgbk1dFDZtssOhoPXcMq+vLt2urrIXts9mqremmp9pA9STXKa4CHLLR5eVszPGSnzWvbGuMha21e2NYkD7nHphkmzZCdP1CrZnVbUZX/eRUjRVWuTCsGi6r+a7zZHiKp13Pa/f/dqFHVHw+8xEPeOe7lC0CXpWuVh7x50IU2D86/8J6wFJl19+Z4D4fDcr85D2fCem3KEzJrPZy8KvRMHw+12w088nDLPhaEBQgLwoKwAGFBWBAWICwIC8IChAVhQViAsCAszOYJVgCL5J65dhMAAAAASUVORK5CYII=';

/** The variables of the samples, grouped as a picker shows them. */
export const SAMPLE_VARIABLES: AndesTemplateVariable[] = [
  {
    label: 'Customer',
    children: [
      {
        path: 'customer.firstName',
        label: 'First name',
        type: 'text',
        sample: 'Ana',
        required: true,
      },
      {
        path: 'customer.lastName',
        label: 'Last name',
        type: 'text',
        sample: 'Quispe',
      },
      {
        path: 'customer.email',
        label: 'Email',
        type: 'email',
        sample: 'ana.quispe@example.com',
      },
      {
        path: 'customer.company',
        label: 'Company',
        type: 'text',
        sample: 'Andes Logistics',
      },
      {
        path: 'customer.vip',
        label: 'Is a priority customer',
        type: 'boolean',
        sample: true,
      },
    ],
  },
  {
    label: 'Order',
    children: [
      {
        path: 'order.number',
        label: 'Order number',
        type: 'text',
        sample: 'INV-2026-0142',
      },
      {
        path: 'order.date',
        label: 'Order date',
        type: 'date',
        sample: '2026-11-20',
      },
      {
        path: 'order.dueDate',
        label: 'Due date',
        type: 'date',
        sample: '2026-12-20',
      },
      { path: 'order.total', label: 'Total', type: 'currency', sample: 1249.5 },
      {
        path: 'order.items',
        label: 'Line items',
        type: 'list',
        sample: [
          { name: 'Route planning licence', qty: 3, price: 299.5 },
          { name: 'Onboarding workshop', qty: 1, price: 351 },
        ],
        children: [
          { path: 'name', label: 'Item', type: 'text' },
          { path: 'qty', label: 'Quantity', type: 'number' },
          { path: 'price', label: 'Price', type: 'currency' },
        ],
      },
    ],
  },
  {
    label: 'Account',
    children: [
      {
        path: 'account.resetUrl',
        label: 'Reset link',
        type: 'url',
        sample: 'https://example.com/reset?token=3f9a',
      },
      {
        path: 'account.loginUrl',
        label: 'Sign-in link',
        type: 'url',
        sample: 'https://example.com/sign-in',
      },
      {
        path: 'account.expiresIn',
        label: 'Link valid for (minutes)',
        type: 'number',
        sample: 30,
      },
    ],
  },
  {
    label: 'Contract',
    children: [
      {
        path: 'contract.start',
        label: 'Start date',
        type: 'date',
        sample: '2027-01-01',
      },
      {
        path: 'contract.months',
        label: 'Term (months)',
        type: 'number',
        sample: 12,
      },
      {
        path: 'contract.fee',
        label: 'Monthly fee',
        type: 'currency',
        sample: 980,
      },
      { path: 'contract.city', label: 'City', type: 'text', sample: 'Lima' },
      {
        path: 'contract.services',
        label: 'Services',
        type: 'list',
        sample: [
          { name: 'Fleet tracking', level: 'Gold' },
          { name: '24/7 support', level: 'Standard' },
        ],
        children: [
          { path: 'name', label: 'Service', type: 'text' },
          { path: 'level', label: 'Level', type: 'text' },
        ],
      },
    ],
  },
  {
    label: 'Course',
    children: [
      {
        path: 'student.name',
        label: 'Student',
        type: 'text',
        sample: 'Ana Quispe',
      },
      {
        path: 'course.title',
        label: 'Course',
        type: 'text',
        sample: 'Safe Route Planning',
      },
      { path: 'course.hours', label: 'Hours', type: 'number', sample: 24 },
      {
        path: 'course.completedOn',
        label: 'Completed on',
        type: 'date',
        sample: '2026-11-15',
      },
    ],
  },
  {
    label: 'Sender',
    children: [
      {
        path: 'company.name',
        label: 'Company name',
        type: 'text',
        sample: 'Northwind Andes',
      },
      {
        path: 'company.supportEmail',
        label: 'Support email',
        type: 'email',
        sample: 'help@example.com',
      },
      {
        path: 'company.manager',
        label: 'Account manager',
        type: 'text',
        sample: 'Diego Ramos',
      },
    ],
  },
];

/** A brand: logo, calm colours, fonts, button style, footer and social links. */
export const SAMPLE_BRAND: AndesRichTextBrand = {
  name: 'Northwind Andes',
  logo: { src: LOGO_SRC, alt: 'Northwind Andes', width: 56 },
  colors: {
    primary: '#1e3a5f',
    secondary: '#0f766e',
    text: '#1f2937',
    muted: '#6b7280',
    link: '#0f766e',
    background: '#eef2f6',
    canvas: '#ffffff',
    palette: ['#5eead4', '#f59e0b'],
  },
  fonts: {
    body: "Inter, 'Segoe UI', Arial, sans-serif",
    heading: "Georgia, 'Times New Roman', serif",
  },
  button: { background: '#1e3a5f', color: '#ffffff', radius: 6 },
  footer:
    'Northwind Andes S.A.C. You receive this email because you have an account with us.',
  address: 'Av. Larco 1234, Miraflores, Lima, Peru',
  social: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/' },
    { label: 'Help centre', href: 'https://example.com/help' },
  ],
};

/** Pieces to insert from the "Insert block" menu. */
export const SAMPLE_SNIPPETS: AndesRichTextSnippet[] = [
  {
    id: 'signature',
    label: 'Signature',
    description: 'Name, role and signature',
    content: `<p>Kind regards,</p><figure data-align="left"><img src="${SIGNATURE_SRC}" alt="Signature" width="160"></figure><p><strong>{{ company.manager }}</strong><br>Account manager, {{ company.name }}</p>`,
  },
  {
    id: 'legal',
    label: 'Confidentiality notice',
    description: 'Legal text',
    content:
      '<p style="color:#6b7280">This message and its attachments are confidential and meant only for the people it is addressed to. If you received it by mistake, tell the sender and delete it.</p>',
  },
  {
    id: 'help',
    label: 'Need help?',
    description: 'Support line',
    content:
      '<p>Questions? Write to {{ company.supportEmail }} and we will answer within one working day.</p>',
  },
];

export const WELCOME_HTML = `<h1 style="text-align:center">Welcome, {{ customer.firstName ?? 'there' }}</h1><figure data-align="full"><img src="${HERO_SRC}" alt="Mountain road at dawn" width="536"></figure><p>Your {{ company.name }} account is ready. Sign in to plan your first route and invite your team.</p><!-- {{#if customer.vip}} --><p><strong>As a priority customer</strong> you have a dedicated account manager, {{ company.manager }}.</p><!-- {{/if}} --><p data-button style="text-align:center"><a data-button href="{{ account.loginUrl }}">Sign in</a></p><p>Questions? Write to {{ company.supportEmail }}.</p>`;

export const RESET_HTML = `<h2>Reset your password</h2><p>Hi {{ customer.firstName ?? 'there' }},</p><p>We received a request to reset the password of {{ customer.email }}. The link is valid for {{ account.expiresIn }} minutes.</p><p data-button style="text-align:center"><a data-button href="{{ account.resetUrl }}">Choose a new password</a></p><p style="color:#6b7280">If you did not ask for this, you can ignore this email: your password stays the same.</p>`;

export const INVOICE_HTML = `<h1>Invoice {{ order.number }}</h1><p>Billed to <strong>{{ customer.firstName }} {{ customer.lastName }}</strong>, {{ customer.company }}<br>Date: {{ order.date | date:'long' }} · Due: {{ order.dueDate | date:'long' }}</p><table><colgroup><col style="width:55%"><col style="width:15%"><col style="width:30%"></colgroup><thead><tr><th>Item</th><th style="text-align:right">Qty</th><th style="text-align:right">Price</th></tr></thead><tbody><!-- {{#each order.items as item}} --><tr><td>{{ item.name }}</td><td style="text-align:right">{{ item.qty }}</td><td style="text-align:right">{{ item.price | currency:'USD' }}</td></tr><!-- {{/each}} --><tr><td><strong>Total</strong></td><td></td><td style="text-align:right"><strong>{{ order.total | currency:'USD' }}</strong></td></tr></tbody></table><p>Please pay by {{ order.dueDate | date:'long' }}. Thank you for your business.</p>`;

export const CONTRACT_HTML = `<h1 style="text-align:center">Service agreement</h1><p>This agreement is made in {{ contract.city }} on {{ contract.start | date:'long' }} between <strong>{{ company.name }}</strong> (the provider) and <strong>{{ customer.company ?? 'the client' }}</strong> (the client), represented by {{ customer.firstName }} {{ customer.lastName }}.</p><h2>1. Services</h2><p>The provider delivers the following services:</p><table><thead><tr><th>Service</th><th>Level</th></tr></thead><tbody><!-- {{#each contract.services as service}} --><tr><td>{{ service.name }}</td><td>{{ service.level }}</td></tr><!-- {{/each}} --></tbody></table><h2>2. Term and fee</h2><p>The agreement runs for {{ contract.months }} months from {{ contract.start | date:'long' }}, for a monthly fee of {{ contract.fee | currency:'USD' }}.</p><!-- {{#if customer.vip}} --><p>The client is a priority customer: support requests are answered within four hours.</p><!-- {{else}} --><p>Support requests are answered within one working day.</p><!-- {{/if}} --><div data-page-break style="break-after:page"></div><h2>3. Signatures</h2><table><tbody><tr><td>For the provider<br><br>{{ company.manager }}</td><td>For the client<br><br>{{ customer.firstName }} {{ customer.lastName }}</td></tr></tbody></table>`;

export const CERTIFICATE_HTML = `<h1 style="text-align:center">Certificate of completion</h1><p style="text-align:center">This certifies that</p><h2 style="text-align:center">{{ student.name }}</h2><p style="text-align:center">completed the {{ course.hours }}-hour course <strong>{{ course.title }}</strong> on {{ course.completedOn | date:'long' }}.</p><div data-spacer style="height:32px"></div><p style="text-align:center">{{ company.manager }}<br>{{ company.name }}</p>`;

export const ONBOARDING_HTML = `<p style="text-align:right">{{ contract.city }}, {{ contract.start | date:'long' }}</p><p>Dear {{ customer.firstName }},</p><p>Welcome to {{ company.name }}. Over your first week you will:</p><ol><li>Meet your account manager, {{ company.manager }}.</li><li>Set up your fleet and first routes.</li><li>Join the onboarding workshop.</li></ol><p>Your sign-in link is {{ account.loginUrl }}.</p><p>Kind regards,<br>{{ company.manager }}</p>`;

/** The starter templates of the gallery. */
export const SAMPLE_TEMPLATES: AndesRichTextTemplate[] = [
  {
    id: 'welcome',
    name: 'Welcome',
    category: 'Notifications',
    locale: 'en',
    description:
      'A first email with the logo, a hero image and a sign-in button.',
    thumbnail: HERO_SRC,
    content: WELCOME_HTML,
  },
  {
    id: 'reset',
    name: 'Password reset',
    category: 'Notifications',
    locale: 'en',
    description: 'A short security email with one button.',
    content: RESET_HTML,
  },
  {
    id: 'invoice',
    name: 'Invoice',
    category: 'Documents',
    locale: 'en',
    description: 'A table of line items repeated for each order item.',
    content: INVOICE_HTML,
  },
  {
    id: 'contract',
    name: 'Service agreement',
    category: 'Documents',
    locale: 'en',
    description:
      'Clauses with variables, a repeated services table and a condition.',
    content: CONTRACT_HTML,
  },
  {
    id: 'certificate',
    name: 'Certificate',
    category: 'Documents',
    locale: 'en',
    description: 'A centred certificate of completion.',
    content: CERTIFICATE_HTML,
  },
  {
    id: 'onboarding',
    name: 'Onboarding letter',
    category: 'Letters',
    locale: 'en',
    description: 'A dated letter with a numbered plan.',
    content: ONBOARDING_HTML,
  },
];

/** Data for a preview that differs from the samples (a customer who is not a priority one). */
export const OTHER_CUSTOMER = {
  customer: {
    firstName: 'Luis',
    lastName: 'Mendoza',
    email: 'luis@example.com',
    company: 'Café Cusco',
    vip: false,
  },
  order: {
    number: 'INV-2026-0143',
    date: '2026-11-22',
    dueDate: '2026-12-22',
    total: 89.9,
    items: [{ name: 'Starter plan', qty: 1, price: 89.9 }],
  },
  account: {
    resetUrl: 'https://example.com/reset?token=a1',
    loginUrl: 'https://example.com/sign-in',
    expiresIn: 15,
  },
  contract: {
    start: '2027-02-01',
    months: 6,
    fee: 120,
    city: 'Cusco',
    services: [{ name: 'Fleet tracking', level: 'Standard' }],
  },
  student: { name: 'Luis Mendoza' },
  course: {
    title: 'Safe Route Planning',
    hours: 24,
    completedOn: '2026-11-18',
  },
  company: {
    name: 'Northwind Andes',
    supportEmail: 'help@example.com',
    manager: 'Diego Ramos',
  },
};
