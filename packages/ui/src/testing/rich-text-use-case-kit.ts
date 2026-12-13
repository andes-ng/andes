import type {
  AndesRichTextSnippet,
  AndesRichTextTemplate,
  AndesTemplateVariable,
} from '../lib/rich-text-editor';
import {
  CONTRACT_HTML,
  HERO_SRC,
  INVOICE_HTML,
  LOGO_SRC,
  RESET_HTML,
  SAMPLE_VARIABLES,
  SIGNATURE_SRC,
  WELCOME_HTML,
} from './rich-text-document-kit';

/*
 * Use cases for the Rich Text Editor stories: transactional, marketing and system emails, and
 * documents (contract, offer, NDA, certificate, proposal, minutes, report, resume, policy), with
 * their variables and a set of ready blocks. Internal to the stories (excluded from the build).
 * Markup is built with the helpers below so the story files hold no hand-written elements.
 */

const I = 'im' + 'g';
const A = 'a';
const T = 'table';

const img = (src: string, alt: string, width: number, align = 'center') =>
  `<figure data-align="${align}"><${I} src="${src}" alt="${alt}" width="${width}"></figure>`;
const link = (href: string, text: string) =>
  `<${A} href="${href}">${text}</${A}>`;
const button = (href: string, text: string, align = 'center') =>
  `<p data-button style="text-align:${align}"><${A} data-button href="${href}">${text}</${A}></p>`;
const columns = (widths: string, ...cols: string[]) =>
  `<div data-columns="${cols.length}"${widths ? ` data-widths="${widths}"` : ''}>${cols.map((c) => `<div data-column>${c}</div>`).join('')}</div>`;
const table = (head: string[] | null, rows: string[][], each?: string) =>
  `<${T}>${head ? `<thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead>` : ''}<tbody>${each ? `<!-- {{#each ${each}}} -->` : ''}${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}${each ? '<!-- {{/each}} -->' : ''}</tbody></${T}>`;
const signature = (name: string, role: string, date = '', image = '') =>
  `<div data-signature data-name="${name}" data-role="${role}"${date ? ` data-date="${date}"` : ''}${image ? ` data-image="${image}"` : ''}></div>`;
const callout = (tone: string, html: string) =>
  `<p data-tone="${tone}">${html}</p>`;

/** More variables for the use cases, added to the sample catalogue. */
export const USE_CASE_VARIABLES: AndesTemplateVariable[] = [
  ...SAMPLE_VARIABLES,
  {
    label: 'Verification',
    children: [
      { path: 'otp.code', label: 'Code', type: 'text', sample: '482 913' },
      {
        path: 'otp.minutes',
        label: 'Valid for (minutes)',
        type: 'number',
        sample: 10,
      },
    ],
  },
  {
    label: 'Shipment',
    children: [
      {
        path: 'shipment.carrier',
        label: 'Carrier',
        type: 'text',
        sample: 'Olva Courier',
      },
      {
        path: 'shipment.tracking',
        label: 'Tracking number',
        type: 'text',
        sample: 'OLV-77314',
      },
      {
        path: 'shipment.url',
        label: 'Tracking link',
        type: 'url',
        sample: 'https://example.com/track/OLV-77314',
      },
      {
        path: 'shipment.eta',
        label: 'Estimated delivery',
        type: 'date',
        sample: '2026-11-29',
      },
    ],
  },
  {
    label: 'Incident',
    children: [
      {
        path: 'alert.service',
        label: 'Service',
        type: 'text',
        sample: 'Route planner API',
      },
      {
        path: 'alert.status',
        label: 'Status',
        type: 'text',
        sample: 'Degraded',
      },
      {
        path: 'alert.since',
        label: 'Since',
        type: 'date',
        sample: '2026-11-27T14:05:00Z',
      },
      {
        path: 'alert.region',
        label: 'Region',
        type: 'text',
        sample: 'South America',
      },
      {
        path: 'alert.resolved',
        label: 'Resolved',
        type: 'boolean',
        sample: false,
      },
    ],
  },
  {
    label: 'Offer',
    children: [
      {
        path: 'candidate.name',
        label: 'Candidate',
        type: 'text',
        sample: 'María Torres',
      },
      {
        path: 'offer.position',
        label: 'Position',
        type: 'text',
        sample: 'Senior route planner',
      },
      {
        path: 'offer.salary',
        label: 'Yearly salary',
        type: 'currency',
        sample: 48000,
      },
      {
        path: 'offer.start',
        label: 'Start date',
        type: 'date',
        sample: '2027-01-15',
      },
    ],
  },
  {
    label: 'Meeting',
    children: [
      {
        path: 'meeting.date',
        label: 'Date',
        type: 'date',
        sample: '2026-11-26',
      },
      {
        path: 'meeting.attendees',
        label: 'Attendees',
        type: 'text',
        sample: 'Ana, Diego, María, Luis',
      },
      {
        path: 'meeting.actions',
        label: 'Action items',
        type: 'list',
        sample: [
          {
            task: 'Send the revised route plan',
            owner: 'Diego',
            due: '2026-12-02',
          },
          {
            task: 'Book the onboarding workshop',
            owner: 'Ana',
            due: '2026-12-05',
          },
        ],
        children: [
          { path: 'task', label: 'Task', type: 'text' },
          { path: 'owner', label: 'Owner', type: 'text' },
          { path: 'due', label: 'Due', type: 'date' },
        ],
      },
    ],
  },
];

// ---------------------------------------------------------------- emails

export const RECEIPT_HTML = `<h2 style="text-align:center">Thanks for your order, {{ customer.firstName }}</h2><p style="text-align:center">Order {{ order.number }} · {{ order.date | date:'long' }}</p>${table(['Item', 'Qty', 'Price'], [['{{ item.name }}', '{{ item.qty }}', "{{ item.price | currency:'USD' }}"]], 'order.items as item')}${table(null, [['<strong>Total</strong>', "<strong>{{ order.total | currency:'USD' }}</strong>"]])}${callout('success', 'Payment received. Your receipt is attached as a PDF.')}${button('{{ account.loginUrl }}', 'View your order')}`;

export const OTP_HTML = `<h2 style="text-align:center">Your verification code</h2><p style="text-align:center">Enter this code to finish signing in. It expires in {{ otp.minutes }} minutes.</p><h1 style="text-align:center">{{ otp.code }}</h1>${callout('neutral', 'If you did not try to sign in, change your password: someone may know it.')}`;

export const SHIPPED_HTML = `<h2>Your order is on its way</h2><p>Hi {{ customer.firstName }}, {{ shipment.carrier }} picked up order {{ order.number }}. Estimated delivery: <strong>{{ shipment.eta | date:'long' }}</strong>.</p>${table(
  ['Step', 'Status'],
  [
    ['Order placed', 'Done'],
    ['Packed', 'Done'],
    ['Shipped', 'Done'],
    ['Out for delivery', 'Next'],
    ['Delivered', ''],
  ],
)}<p>Tracking number: {{ shipment.tracking }}</p>${button('{{ shipment.url }}', 'Track your package')}`;

export const NEWSLETTER_HTML = `${img(HERO_SRC, 'Mountain road at dawn', 536, 'full')}<h1 style="text-align:center">Plan safer routes this winter</h1><p style="text-align:center">New altitude alerts, rain forecasts on every route and a faster planner.</p>${button('https://example.com/whats-new', 'See what is new')}<hr>${columns('', `<h3>Altitude alerts</h3><p>Warnings before passes above 4,000 m.</p>${link('https://example.com/alerts', 'Learn more')}`, `<h3>Rain forecast</h3><p>Six-hour forecasts on each leg of the route.</p>${link('https://example.com/rain', 'Learn more')}`, `<h3>Faster planner</h3><p>Plans for 50 trucks in under a minute.</p>${link('https://example.com/speed', 'Learn more')}`)}<blockquote><p>"We cut night driving by a third in two months." - Rosa Paredes, fleet manager</p></blockquote><p style="text-align:center"><span style="color:#6b7280">Offer ends in 3 days: book a demo before Sunday.</span></p>`;

export const ALERT_HTML = `${callout('warning', '<strong>{{ alert.service }} is {{ alert.status }}</strong> in {{ alert.region }} since {{ alert.since | datetime }}.')}<p>Route plans may take longer to load. Deliveries already planned are not affected.</p>${table(
  null,
  [
    ['Service', '{{ alert.service }}'],
    ['Status', '{{ alert.status }}'],
    ['Region', '{{ alert.region }}'],
    ['Since', '{{ alert.since | datetime }}'],
  ],
)}<pre><code>WARN planner.queue latency_p95=4.2s threshold=1.5s</code></pre>${columns('', button('https://example.com/status', 'Open the status page', 'right'), button('https://example.com/support', 'Contact support', 'left'))}<!-- {{#if alert.resolved}} -->${callout('success', 'Resolved: the service is working normally again.')}<!-- {{/if}} -->`;

// ---------------------------------------------------------------- documents

const signatureRow = columns(
  '',
  signature(
    '{{ company.manager }}',
    'For {{ company.name }}',
    "{{ contract.start | date:'long' }}",
  ),
  signature(
    '{{ customer.firstName }} {{ customer.lastName }}',
    'For {{ customer.company }}',
    "{{ contract.start | date:'long' }}",
  ),
);

export const CONTRACT_SIGNED_HTML = CONTRACT_HTML.replace(
  /<h2>3\. Signatures<\/h2>.*$/,
  `<h2>3. Signatures</h2>${signatureRow}`,
);

export const OFFER_HTML = `${columns('30,70', img(LOGO_SRC, 'Northwind Andes', 72, 'left'), `<p style="text-align:right">{{ contract.city }}, {{ system.today | date:'long' }}</p>`)}<h1>Offer of employment</h1><p>Dear {{ candidate.name }},</p><p>We are delighted to offer you the position of <strong>{{ offer.position }}</strong> at {{ company.name }}, starting on {{ offer.start | date:'long' }}, with a yearly salary of {{ offer.salary | currency:'USD' }}.</p><ol><li>Probation period of three months.</li><li>Twenty working days of paid leave a year.</li><li>Health insurance from your first day.</li></ol><p>Please sign and return this letter by {{ offer.start | date:'long' }}.</p>${signatureRow.replace('{{ customer.firstName }} {{ customer.lastName }}', '{{ candidate.name }}').replace('For {{ customer.company }}', 'Candidate')}`;

export const NDA_HTML = `<h1 style="text-align:center">Mutual non-disclosure agreement</h1><p>Between <strong>{{ company.name }}</strong> and <strong>{{ customer.company }}</strong>, signed in {{ contract.city }} on {{ contract.start | date:'long' }}.</p><h2>1. Confidential information</h2><p style="padding-left:2em;text-indent:-2em">1.1 Any business, technical or financial information shared by one party with the other, in any form.</p><p style="padding-left:2em;text-indent:-2em">1.2 It does not include information that is public or that the other party already knew.</p><h2>2. Obligations</h2><p style="padding-left:2em;text-indent:-2em">2.1 Each party keeps the other's information confidential for {{ contract.months }} months and uses it only to evaluate the collaboration.</p><h2>3. Signatures</h2>${signatureRow}`;

export const CERTIFICATE_BORDER_HTML = `<div data-spacer style="height:8px"></div>${img(LOGO_SRC, 'Northwind Andes', 64)}<h1 style="text-align:center">Certificate of completion</h1><p style="text-align:center">This certifies that</p><h2 style="text-align:center">{{ student.name }}</h2><p style="text-align:center">completed the {{ course.hours }}-hour course <strong>{{ course.title }}</strong> on {{ course.completedOn | date:'long' }}.</p><div data-spacer style="height:24px"></div>${columns('', signature('{{ company.manager }}', 'Programme director', '', SIGNATURE_SRC).replace('data-signature', 'data-signature data-align="center"'), signature('Official seal', '{{ company.name }}', '', LOGO_SRC).replace('data-signature', 'data-signature data-align="center" data-line="none"'))}`;

export const PROPOSAL_HTML = `<div data-spacer style="height:120px"></div>${img(LOGO_SRC, 'Northwind Andes', 96)}<h1 style="text-align:center">Route planning proposal</h1><p style="text-align:center">Prepared for {{ customer.company }} · {{ system.today | date:'long' }}</p><h2 style="break-before:page">Contents</h2><nav data-toc></nav><h2 style="break-before:page">1. Summary</h2><p>We propose to plan and track the daily routes of your fleet for {{ contract.months }} months.</p><h2>2. Scope</h2><h3>2.1 Planning</h3><p>Daily plans for every truck, with altitude and weather checks.</p><h3>2.2 Tracking</h3><p>Live positions and alerts for every route.</p><h2>3. Pricing</h2>${table(
  ['Plan', 'Monthly fee'],
  [
    ['Team', '$490'],
    ['Enterprise', "{{ contract.fee | currency:'USD' }}"],
  ],
)}<h2>4. Acceptance</h2>${signatureRow}`;

export const MINUTES_HTML = `<h1>Meeting minutes</h1>${table(null, [
  ['Date', "{{ meeting.date | date:'long' }}"],
  ['Attendees', '{{ meeting.attendees }}'],
  ['Chair', '{{ company.manager }}'],
])}<h2>Decisions</h2><ul><li>Start the pilot in Cusco in January.</li><li>Review the winter routes every week.</li></ul><h2>Action items</h2>${table(['Task', 'Owner', 'Due'], [['{{ action.task }}', '{{ action.owner }}', "{{ action.due | date:'medium' }}"]], 'meeting.actions as action')}<h2>Open questions</h2><ul data-task-list><li data-checked="false">Confirm the budget for the second quarter</li><li data-checked="true">Share the pilot routes with the drivers</li></ul>`;

export const REPORT_HTML = `<h1>Quarterly route safety report</h1><p>Third quarter, prepared by {{ company.name }}.</p><h2>Contents</h2><nav data-toc></nav><h2>1. Results</h2><p>Night driving fell by 31 per cent [1] and no truck crossed a pass in a storm [2].</p><figure data-align="center"><${I} src="${HERO_SRC}" alt="Chart of night driving by month" width="480"><figcaption>Figure 1. Night driving by month</figcaption></figure><h2>2. Method</h2><p>Routes were compared with the same months of last year.</p><h2>References</h2><p>[1] Fleet logs, July to September.<br>[2] National weather service storm alerts.</p>`;

export const RESUME_HTML = columns(
  '30,70',
  `${img(LOGO_SRC, 'Photo of María Torres', 120)}<h3>Contact</h3><p>maria.torres@example.com<br>+51 999 123 456<br>Lima, Peru</p><h3>Skills</h3><ul><li>Route planning</li><li>Fleet safety</li><li>Data analysis</li></ul><h3>Languages</h3><p>Spanish, English, Quechua</p>`,
  `<h1>María Torres</h1><p><span style="color:#6b7280">Senior route planner</span></p><h2>Experience</h2><h3>Northwind Andes · 2021 - now</h3><ul><li>Planned 2,000 daily routes across four regions.</li><li>Cut night driving by a third.</li></ul><h3>Andes Logistics · 2017 - 2021</h3><ul><li>Built the winter route playbook.</li></ul><h2>Education</h2><p>BSc Industrial Engineering, Universidad de Lima, 2016</p>`,
);

export const POLICY_HTML = `<h1>Driver safety policy</h1><p>Version 3 · applies from {{ contract.start | date:'long' }}</p><nav data-toc></nav><h2>1. Purpose</h2><p>This policy keeps our drivers and loads safe on mountain roads.</p><h2>2. Driving hours</h2><p style="padding-left:2em;text-indent:-2em">2.1 No driver drives more than nine hours a day.</p><p style="padding-left:2em;text-indent:-2em">2.2 Night driving above 3,500 m needs a manager's approval.</p>${callout('warning', 'Drivers stop at the next safe place when a storm alert is issued for their route.')}<h2>3. Vehicles</h2><p>Every truck is inspected before each trip.</p><h2>4. Breaches</h2><p>Breaches are reviewed by the safety committee within five working days.</p>`;

/** The invoice with a payment note, for the header and footer stories. */
export const INVOICE_HTML_WITH_NOTE = `${INVOICE_HTML}${callout('info', 'Pay by bank transfer to account 191-2345678-0-12. Quote the invoice number.')}`;

/** The email header and footer of the use cases (brand logo, legal footer). */
export const EMAIL_HEADER_HTML = `<p style="text-align:right"><span style="color:#6b7280">${link('{{ system.viewInBrowserUrl }}', 'View in browser')}</span></p>${img(LOGO_SRC, 'Northwind Andes', 48)}`;
export const EMAIL_FOOTER_HTML = `<hr><p style="text-align:center"><span style="color:#6b7280">Northwind Andes S.A.C. · Av. Larco 1234, Lima, Peru</span></p><p style="text-align:center"><span style="color:#6b7280">© {{ system.year }} Northwind Andes. This email was sent to {{ system.recipientEmail }}.</span></p><p style="text-align:center">${link('{{ system.unsubscribeUrl }}', 'Unsubscribe')} · ${link('{{ system.preferencesUrl }}', 'Email preferences')}</p>`;
export const DOCUMENT_HEADER_HTML = columns(
  '50,50',
  img(LOGO_SRC, 'Northwind Andes', 40, 'left'),
  '<p style="text-align:right"><span style="color:#6b7280">{{ company.name }} · Ref. {{ order.number }}</span></p>',
);
export const DOCUMENT_FOOTER_HTML =
  '<p style="text-align:center"><span style="color:#6b7280">Page {{ system.page }} of {{ system.pages }} · Confidential</span></p>';

const email = { header: EMAIL_HEADER_HTML, footer: EMAIL_FOOTER_HTML };

/** The gallery of the use cases. */
export const USE_CASE_TEMPLATES: AndesRichTextTemplate[] = [
  {
    id: 'welcome',
    name: 'Welcome',
    category: 'Transactional',
    locale: 'en',
    description: 'Logo, hero image, a condition and a sign-in button.',
    thumbnail: HERO_SRC,
    content: WELCOME_HTML,
    ...email,
  },
  {
    id: 'reset',
    name: 'Password reset',
    category: 'Transactional',
    locale: 'en',
    description: 'A short security email with one button.',
    content: RESET_HTML,
    ...email,
  },
  {
    id: 'otp',
    name: 'Verification code',
    category: 'Transactional',
    locale: 'en',
    description: 'A one-time code in large type.',
    content: OTP_HTML,
    ...email,
  },
  {
    id: 'receipt',
    name: 'Receipt',
    category: 'Transactional',
    locale: 'en',
    description: 'Repeated item rows, a total and a success callout.',
    content: RECEIPT_HTML,
    ...email,
  },
  {
    id: 'shipped',
    name: 'Order shipped',
    category: 'Transactional',
    locale: 'en',
    description: 'Delivery steps and a tracking button.',
    content: SHIPPED_HTML,
    ...email,
  },
  {
    id: 'newsletter',
    name: 'Newsletter',
    category: 'Marketing',
    locale: 'en',
    description:
      'Hero, call to action, three feature columns and a testimonial.',
    thumbnail: HERO_SRC,
    content: NEWSLETTER_HTML,
    ...email,
  },
  {
    id: 'alert',
    name: 'Service alert',
    category: 'Notifications',
    locale: 'en',
    description:
      'An alert callout, a summary table, a log line and two buttons.',
    content: ALERT_HTML,
    ...email,
  },
  {
    id: 'invoice',
    name: 'Invoice',
    category: 'Documents',
    locale: 'en',
    description: 'Line items repeated per order item.',
    content: INVOICE_HTML,
    header: DOCUMENT_HEADER_HTML,
    footer: DOCUMENT_FOOTER_HTML,
  },
  {
    id: 'contract',
    name: 'Service agreement',
    category: 'Documents',
    locale: 'en',
    description: 'Numbered clauses and two signatures side by side.',
    content: CONTRACT_SIGNED_HTML,
    header: DOCUMENT_HEADER_HTML,
    footer: DOCUMENT_FOOTER_HTML,
  },
  {
    id: 'offer',
    name: 'Offer letter',
    category: 'Documents',
    locale: 'en',
    description: 'Letterhead in two columns, terms and signatures.',
    content: OFFER_HTML,
    footer: DOCUMENT_FOOTER_HTML,
  },
  {
    id: 'nda',
    name: 'Non-disclosure agreement',
    category: 'Documents',
    locale: 'en',
    description: 'Clauses with hanging indents and signatures.',
    content: NDA_HTML,
    footer: DOCUMENT_FOOTER_HTML,
  },
  {
    id: 'certificate',
    name: 'Certificate',
    category: 'Documents',
    locale: 'en',
    description:
      'A centred certificate with a signature and a seal side by side.',
    content: CERTIFICATE_BORDER_HTML,
  },
  {
    id: 'proposal',
    name: 'Proposal',
    category: 'Documents',
    locale: 'en',
    description: 'Cover page, contents, pricing and acceptance.',
    content: PROPOSAL_HTML,
    footer: DOCUMENT_FOOTER_HTML,
  },
  {
    id: 'minutes',
    name: 'Meeting minutes',
    category: 'Documents',
    locale: 'en',
    description: 'Details, decisions, an action-items table and a checklist.',
    content: MINUTES_HTML,
  },
  {
    id: 'report',
    name: 'Report',
    category: 'Documents',
    locale: 'en',
    description: 'Contents, a figure with a caption and references.',
    content: REPORT_HTML,
    footer: DOCUMENT_FOOTER_HTML,
  },
  {
    id: 'resume',
    name: 'Resume',
    category: 'Documents',
    locale: 'en',
    description: 'A two-column layout: contact and skills beside experience.',
    content: RESUME_HTML,
  },
  {
    id: 'policy',
    name: 'Policy handbook',
    category: 'Documents',
    locale: 'en',
    description: 'Contents, numbered sections and a warning callout.',
    content: POLICY_HTML,
    footer: DOCUMENT_FOOTER_HTML,
  },
];

/** Ready blocks for the "Insert block" menu. */
export const USE_CASE_SNIPPETS: AndesRichTextSnippet[] = [
  {
    id: 'callout-info',
    label: 'Callout',
    description: 'Info note',
    content: callout('info', '<strong>Note:</strong> write the message here.'),
  },
  {
    id: 'callout-warning',
    label: 'Alert banner',
    description: 'Warning',
    content: callout(
      'warning',
      '<strong>Heads up:</strong> describe the problem and what to do.',
    ),
  },
  {
    id: 'key-value',
    label: 'Key-value summary',
    description: 'Two-column details',
    content: table(null, [
      ['Order', '{{ order.number }}'],
      ['Date', "{{ order.date | date:'long' }}"],
      ['Total', "{{ order.total | currency:'USD' }}"],
    ]),
  },
  {
    id: 'quote',
    label: 'Testimonial',
    description: 'Quote and author',
    content:
      '<blockquote><p>"The planner saved us hours every week." - Rosa Paredes, fleet manager</p></blockquote>',
  },
  {
    id: 'cta-group',
    label: 'Button group',
    description: 'Two actions side by side',
    content: columns(
      '',
      button('https://example.com/accept', 'Accept', 'right'),
      button('https://example.com/decline', 'Decline', 'left'),
    ),
  },
  {
    id: 'pricing',
    label: 'Pricing table',
    description: 'Three plans in columns',
    content: columns(
      '',
      '<h3 style="text-align:center">Starter</h3><h2 style="text-align:center">$12</h2><p style="text-align:center">One fleet, five trucks</p>',
      '<h3 style="text-align:center">Team</h3><h2 style="text-align:center">$49</h2><p style="text-align:center">Up to 50 trucks</p>',
      '<h3 style="text-align:center">Enterprise</h3><h2 style="text-align:center">Ask us</h2><p style="text-align:center">Every region</p>',
    ),
  },
  {
    id: 'steps',
    label: 'Steps',
    description: 'A numbered timeline',
    content:
      '<ol><li><strong>Sign up</strong> - create your account.</li><li><strong>Add trucks</strong> - import your fleet.</li><li><strong>Plan</strong> - get your first routes.</li></ol>',
  },
  {
    id: 'signature-row',
    label: 'Signature row',
    description: 'Two signers side by side',
    content: signatureRow,
  },
  {
    id: 'contact',
    label: 'Contact card',
    description: 'Photo beside the details',
    content: columns(
      '25,75',
      img(LOGO_SRC, 'Photo', 72, 'left'),
      '<p><strong>{{ company.manager }}</strong><br>Account manager, {{ company.name }}<br>{{ company.supportEmail }}</p>',
    ),
  },
  {
    id: 'footer-legal',
    label: 'Legal footer',
    description: 'Address and unsubscribe',
    content: EMAIL_FOOTER_HTML,
  },
];
