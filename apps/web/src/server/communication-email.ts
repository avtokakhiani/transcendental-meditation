import { WORKSPACE_ACCOUNT } from './meeting-workspace-policy';
import { isGoogleMapsUrl } from '../lib/meeting-location';

export type EmailContent = { subject: string; text: string; html?: string; replyTo?: string };
export type EmailTemplate = { subject: string; text: string };
const escape = (value: string) => value.replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!);
const contactPhoneHref = 'tel:+995511308939';
function variables(text: string, values: Record<string, string>, html = false) {
  return text.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!(key in values)) throw new Error('Unknown email variable');
    return html ? escape(values[key]!).replace(/\r?\n/g, '<br>') : values[key]!;
  });
}
function safeLink(url: string) {
  if (url === contactPhoneHref) return contactPhoneHref;
  const parsed = new URL(url);
  if (parsed.protocol !== 'https:' || !(['www.learntm.ge', 'learntm.ge', 'meet.google.com', 'calendar.google.com', 'www.google.com'].includes(parsed.hostname) || isGoogleMapsUrl(url))) throw new Error('Unsupported email link');
  return escape(parsed.href);
}
function inline(raw: string, values: Record<string, string>): string {
  const pattern = /(\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)]+)\))/g;
  let result = '', cursor = 0;
  for (const match of raw.matchAll(pattern)) {
    result += variables(raw.slice(cursor, match.index), values, true);
    if (match[2]) result += `<strong>${inline(match[2], values)}</strong>`;
    else {
      const target = variables(match[4]!, values), primary = match[4] === '{{meetUrl}}';
      result += `<a href="${safeLink(target)}"${primary ? ' style="display:inline-block;background:#4a3352;color:#ffffff;padding:14px 22px;border-radius:8px;text-decoration:none;font-weight:bold"' : ' style="color:#4a3352;text-decoration:underline"'}>${variables(match[3]!, values, true)}</a>`;
    }
    cursor = match.index + match[0].length;
  }
  result += variables(raw.slice(cursor), values, true);
  return result.replace(/www\.learntm\.ge(?![^<]*>)/g, '<a href="https://www.learntm.ge" style="color:#4a3352">www.learntm.ge</a>');
}

function emailSpacer(height: 12 | 20) {
  return `<table role="presentation" aria-hidden="true" width="100%" cellpadding="0" cellspacing="0"><tr><td height="${height}" style="height:${height}px;line-height:${height}px;font-size:1px;mso-line-height-rule:exactly">&nbsp;</td></tr></table>`;
}

/** Parse only our approved minimal template markup, never submitted HTML/Markdown. */
export function renderCommunication(template: EmailTemplate, values: Record<string, string>, administrative = false): EmailContent {
  if (!template.subject.trim() || !template.text.trim()) throw new Error('Approved template required');
  const filtered = template.text.split('\n').filter(line => !(/\{\{phone\}\}/.test(line) && !values.phone)
    && !(/\{\{message\}\}|\*\*დამატებითი ინფორმაცია:\*\*/.test(line) && !values.message)).join('\n');
  const text = variables(filtered.replace(/\*\*/g, '').replace(/\[([^\]]+)\]\(([^)]+)\)/g,
    (_, label: string, target: string) => target === contactPhoneHref ? label : `${label}: ${target}`), values);
  const body = filtered.split(/\n\s*\n/).filter(Boolean).map(block => {
    const lines = block.split('\n');
    if (lines.every(line => line.startsWith('- '))) return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fcfaf3;border-radius:8px"><tr><td style="padding:16px">${lines.map(line => `<div style="padding:4px 0">${inline(line.slice(2), values)}</div>`).join('')}</td></tr></table>`;
    const content = lines.map(line => inline(line.replace(/ {2}$/, ''), values)).join('<br>');
    if (lines.at(-1)?.trim() === 'ავთანდილ კახიანი') return `<p style="margin:0">${content}</p>${emailSpacer(12)}`;
    const spacer = block.includes('{{meetUrl}}') || block.includes('{{mapsUrl}}') || block === '**დამატებითი ინფორმაცია:**' ? emailSpacer(20) : '';
    return `${spacer}<p style="margin:0 0 20px">${content}</p>`;
  }).join('');
  const html = `<!doctype html><html lang="ka"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#f8f5ea;color:#3b2742;font-family:Arial,'Noto Sans Georgian',sans-serif;font-size:16px;line-height:1.8"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:12px"><tr><td style="padding:${administrative ? '28px 24px' : '24px 24px 28px'}">${body}</td></tr></table></td></tr></table></body></html>`;
  return { subject: variables(template.subject, values).replace(/[\r\n]+/g, ' '), text, html, replyTo: WORKSPACE_ACCOUNT };
}

export function gmailMessage(id: string, to: string, content: EmailContent) {
  if (!/^[\w-]+$/.test(id) || /[\r\n]/.test(to + content.subject + (content.replyTo || ''))
    || !/^[^\s@]+@[^\s@]+$/.test(to) || content.replyTo && !/^[^\s@]+@[^\s@]+$/.test(content.replyTo)) throw new Error('Invalid email headers');
  const base64 = (text: string | Buffer) => Buffer.from(text).toString('base64').match(/.{1,76}/g)?.join('\r\n') || '';
  const words: string[] = []; let word = '';
  for (const character of content.subject) {
    if (Buffer.byteLength(word + character) > 42) { words.push(word); word = ''; }
    word += character;
  }
  if (word) words.push(word);
  const subject = words.map(value => `=?UTF-8?B?${Buffer.from(value).toString('base64')}?=`).join('\r\n ');
  const headers = [`From: ${WORKSPACE_ACCOUNT}`, `To: ${to}`, `Reply-To: ${content.replyTo || WORKSPACE_ACCOUNT}`, `Message-ID: <learntm-${id}@tmgeorgia.ge>`,
    `Subject: ${subject}`, 'MIME-Version: 1.0'];
  if (!content.html) return Buffer.from([...headers, 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', '', base64(content.text)].join('\r\n')).toString('base64url');
  const boundary = `learntm-related-${id}`, alternative = `learntm-alt-${id}`;
  const parts = [...headers, `Content-Type: multipart/related; boundary="${boundary}"`, '', `--${boundary}`,
    `Content-Type: multipart/alternative; boundary="${alternative}"`, '', `--${alternative}`, 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', '', base64(content.text),
    `--${alternative}`, 'Content-Type: text/html; charset=UTF-8', 'Content-Transfer-Encoding: base64', '', base64(content.html), `--${alternative}--`];
  parts.push(`--${boundary}--`);
  return Buffer.from(parts.join('\r\n')).toString('base64url');
}
