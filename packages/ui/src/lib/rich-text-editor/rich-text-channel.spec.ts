import {
  ANDES_CHANNEL_MESSAGING,
  ANDES_CHANNEL_PUSH,
  ANDES_CHANNEL_SMS,
  andesChannelWrite,
  type AndesChannelProfile,
} from './rich-text-channel';
import {
  andesMarkupRead,
  andesSmsSegments,
  ANDES_MARKUP_CHAT,
} from './rich-text-channel-text';
import { andesRichTextToHtml } from './rich-text-html';
import { plainTextToBlocks } from './rich-text-model';

const runs = (text: string) =>
  andesMarkupRead(text, ANDES_MARKUP_CHAT).map((run) => [
    run.text,
    run.marks.join('+'),
  ]);

describe('SMS segmentation', () => {
  it.each([
    ['a'.repeat(160), 'GSM-7', 160, 1],
    ['a'.repeat(161), 'GSM-7', 161, 2],
    ['a'.repeat(307), 'GSM-7', 307, 3],
    ['€'.repeat(80), 'GSM-7', 160, 1],
    ['á'.repeat(70), 'UCS-2', 70, 1],
    ['á'.repeat(71), 'UCS-2', 71, 2],
    ['é ñ ü ¿ ¡', 'GSM-7', 9, 1],
    ['', 'GSM-7', 0, 0],
  ] as const)('counts %s', (text, encoding, units, segments) => {
    expect(andesSmsSegments(text)).toMatchObject({
      encoding,
      units,
      segments,
    });
  });

  it('never splits an escaped character or a surrogate pair between two segments', () => {
    // 152 + a two-unit sign does not fit in the first part of 153.
    expect(
      andesSmsSegments(`${'a'.repeat(152)}€${'a'.repeat(152)}`).segments,
    ).toBe(3);
    expect(
      andesSmsSegments(`${'á'.repeat(66)}😀${'á'.repeat(66)}`).segments,
    ).toBe(3);
  });
});

describe('writing a message for a channel', () => {
  it('writes the chat markup from the formatted body', () => {
    const message = andesChannelWrite(ANDES_CHANNEL_MESSAGING, {
      body: '<p><strong>Hi <em>Ana</em></strong> and <s>bye </s>now</p><ul><li>one</li></ul><blockquote>said</blockquote>',
    });
    expect(message.fields['body']).toBe(
      '*Hi _Ana_* and ~bye~ now\n- one\n> said',
    );
  });

  it('breaks a line once per paragraph, and keeps the empty ones and the spaces typed', () => {
    const body = andesRichTextToHtml(
      plainTextToBlocks('one\ntwo words\n\n\nthree'),
    );
    for (const data of [undefined, {}]) {
      const message = andesChannelWrite(ANDES_CHANNEL_SMS, { body }, { data });
      expect(message.fields['body']).toBe('one\ntwo words\n\n\nthree');
    }
  });

  it('merges data, and reports what the channel cannot carry', () => {
    const message = andesChannelWrite(
      ANDES_CHANNEL_MESSAGING,
      { body: '<p><u>Hello</u> {{ name }}</p>' },
      { data: { name: 'Ana' } },
    );
    expect(message.fields['body']).toBe('Hello Ana');
    expect(message.issues).toContainEqual(
      expect.objectContaining({ field: 'body', severity: 'warning' }),
    );
  });

  it('measures the limits of every field', () => {
    const message = andesChannelWrite(ANDES_CHANNEL_PUSH, {
      title: 'x'.repeat(80),
      body: '<p>Short</p>',
    });
    expect(message.measures['title']?.[0]).toMatchObject({
      count: 80,
      over: true,
    });
    expect(message.measures['body']?.[0]?.over).toBe(false);
    expect(message.issues.some((issue) => issue.field === 'title')).toBe(true);
  });

  it('counts SMS parts and flags a required field left empty', () => {
    const sms = andesChannelWrite(ANDES_CHANNEL_SMS, {
      body: `<p>${'a'.repeat(200)}</p>`,
    });
    expect(sms.measures['body']?.[0]).toMatchObject({
      count: 2,
      segments: { segments: 2, encoding: 'GSM-7' },
    });
    const empty = andesChannelWrite(ANDES_CHANNEL_SMS, { body: '' });
    expect(empty.issues).toContainEqual(
      expect.objectContaining({ field: 'body', severity: 'error' }),
    );
  });

  it('serves a profile the application defines, with its own syntax and count', () => {
    const ticker: AndesChannelProfile = {
      id: 'ticker',
      label: 'Ticker',
      surface: 'plain',
      output: { marks: { bold: ['[', ']'] } },
      limits: [
        {
          max: 2,
          unit: 'characters',
          severity: 'error',
          count: (text) => text.split(' ').length,
        },
      ],
    };
    const message = andesChannelWrite(ticker, {
      body: '<p><b>one</b> <i>two</i> three</p>',
    });
    expect(message.fields['body']).toBe('[one] two three');
    expect(message.measures['body']?.[0]).toMatchObject({
      count: 3,
      over: true,
    });
  });
});

describe('reading chat markup back, as the recipient sees it', () => {
  it('formats a delimited stretch', () => {
    expect(runs('*Hi _Ana_* ~old~ `x*y`')).toEqual([
      ['Hi ', 'bold'],
      ['Ana', 'bold+italic'],
      [' ', ''],
      ['old', 'strike'],
      [' ', ''],
      ['x*y', 'code'],
    ]);
  });

  it('leaves a delimiter inside a word, next to a space or alone as text', () => {
    for (const text of ['5*3*2', '* not bold *', 'a_b_c', '*open', '*a\nb*']) {
      expect(runs(text)).toEqual([[text, '']]);
    }
  });
});
