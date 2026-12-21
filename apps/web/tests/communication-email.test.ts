import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderMeetingEmail, renderCorporateEmail } from '../src/server/meeting-delivery';
import { gmailMessage, renderCommunication } from '../src/server/communication-email';
import { tmCenterLocation, meetingDisplayAddress } from '../src/content/location';
import { listMeetings } from '../src/server/services/meetings';
import { corporateDeliveryEnabled, meetingDeliveryEnabled, PRIVACY_APPROVALS, reminderIsCurrent } from '../src/server/meeting-workspace-policy';
import { defaultMeetingEnd, meetingClockInput } from '../src/lib/meeting-time';
import { runMeetingWorker } from '../src/server/meeting-worker';
import type { PrismaClient } from '../src/generated/prisma/client';

const meeting = { teachers: [{ teacher: { fullName: 'Synthetic Teacher' } }], id: '11111111-1111-4111-8111-111111111111', startsAt: new Date('2026-12-12T15:00:00+04:00'), endsAt: new Date('2026-12-12T16:00:00+04:00'), format: 'online', location: null as string | null, meetUrl: 'https://meet.google.com/abc-defg-hij' as string | null };
const inquiry = { id: '22222222-2222-4222-8222-222222222222', name: 'ნინო მაგალითი', organization: 'სატესტო ორგანიზაცია', email: 'synthetic@example.invalid', phone: '', contactMethod: 'ელფოსტით', message: '' };

test('four meeting variants omit teacher rows and keep signatures; only in-person variants show the approved clickable phone', () => {
  const legacyDefault = `${tmCenterLocation.city}, ${tmCenterLocation.street}`;
  assert.equal(tmCenterLocation.address, 'თბილისი, ვერა, სოფიკო ჭიაურელის ქ. 16, მეორე სადარბაზო');
  assert.equal(meetingDisplayAddress(null), null);
  for (const kind of ['confirmation', 'reminder']) for (const format of ['online', 'in_person']) {
    for (const location of [legacyDefault, tmCenterLocation.address, 'სხვა მისამართი <custom>']) {
      const input = { ...meeting, format, location, mapsUrl: tmCenterLocation.mapsUrl };
      const email = renderMeetingEmail(input, 'ნინო <example>', kind);
      for (const body of [email.text, email.html!]) {
        assert.doesNotMatch(body, /მასწავლებელი:|მასწავლებლები:|Synthetic Teacher/);
        assert.match(body, /ავთანდილ კახიანი/);
      }
      assert.match(email.html!, /ნინო &lt;example&gt;/);
      assert.equal(email.replyTo, 'avtokakhiani@tmgeorgia.ge');
      if (format === 'in_person') {
        const address = location === legacyDefault ? tmCenterLocation.address : location;
        assert(email.text.includes(`მისამართი: ${address}\n- საკონტაქტო ნომერი: +995 511 30 89 39\n`));
        assert.match(email.html!, /href="tel:\+995511308939"/);
        assert(email.html!.indexOf('საკონტაქტო ნომერი:') > email.html!.indexOf('მისამართი:'));
        assert(email.text.includes(tmCenterLocation.mapsUrl));
        assert.doesNotMatch(email.text, /tel:/);
      } else {
        assert.doesNotMatch(email.text + email.html, /საკონტაქტო ნომერი|511 30 89 39|tel:/);
      }
      assert.equal(input.location, location);
    }
  }
  for (const unsafe of ['tel:+995511308938', 'tel:+995511308939?x=1', 'javascript:alert(1)', 'http://www.learntm.ge']) {
    assert.throws(() => renderCommunication({ subject: 'Test', text: `[link](${unsafe})` }, {}));
  }
});

test('public meeting display expands the exact legacy default while preserving custom addresses, teacher names and stored rows', async () => {
  const rows = [`${tmCenterLocation.city}, ${tmCenterLocation.street}`, tmCenterLocation.address, 'Custom saved address'].map((location, i) => ({
    id: String(i), startsAt: meeting.startsAt, format: 'in_person', location, status: 'open', capacity: null,
    registrationClosesAt: null, teachers: meeting.teachers, _count: { registrations: 0 },
  }));
  const original = JSON.stringify(rows);
  const db = { introductoryMeeting: { findMany: async () => rows } } as unknown as PrismaClient;
  const cards = await listMeetings(db);
  assert.deepEqual(cards.map(card => card.location), [tmCenterLocation.address, tmCenterLocation.address, 'Custom saved address']);
  assert(cards.every(card => card.teachers.includes('Synthetic Teacher')));
  assert.equal(JSON.stringify(rows), original);
});

test('approved meeting wording, Tbilisi date/time and distinct formats survive HTML/plain-text rendering', () => {
  for (const kind of ['confirmation', 'reminder']) {
    const online = renderMeetingEmail(meeting, 'ნინო', kind), local = renderMeetingEmail({ ...meeting, format: 'in_person', location: 'სატესტო მისამართი', meetUrl: null }, 'ნინო', kind);
    assert.match(online.text, /გამარჯობა, ნინო,/); assert.match(online.text, /15:00/);
    for (const email of [online, local]) {
      assert.match(email.text, /თარიღი: 12 დეკემბერი\n/);
      assert.match(email.html!, /თარიღი: 12 დეკემბერი<\/div>/);
      assert.match(email.text, /ავთანდილ კახიანი *\n\nტრანსცენდენტული/);
      assert.match(email.html!, /height="12"/);
    }
    assert.match(online.text, /ხანგრძლივობა: 1 საათი/); assert.match(online.text, /ფორმატი: ონლაინ — Google Meet/);
    assert.match(online.html!, /background:#4a3352;color:#ffffff/); assert.match(online.text, /შეხვედრაზე შემოსვლა: https:\/\/meet.google.com/);
    assert.match(local.text, /მისამართი: სატესტო მისამართი/); assert.match(local.text, /მისამართის ნახვა Google Maps-ზე: https:/);
    assert.doesNotMatch(local.text, /meet.google.com/); assert.match(local.text, /Google Calendar-ში დამატება:/);
    for (const email of [online, local]) { assert.doesNotMatch(email.html!, /<img|cid:/); assert.match(email.html!, /lang="ka"/); assert.doesNotMatch(email.text, /\{\{|\*\*|\]\(/); assert.doesNotMatch(email.html!, /<script|<iframe|https?:\/\/[^" ]+\.(?:png|gif|jpg)/); }
  }
  assert.match(renderMeetingEmail(meeting, 'ნინო', 'confirmation').text, /თქვენ წარმატებით დარეგისტრირდით ონლაინ გაცნობით შეხვედრაზე\./);
  assert.match(renderMeetingEmail(meeting, 'ნინო', 'reminder').text, /შეგახსენებთ, რომ ხვალ გაიმართება ტრანსცენდენტული მედიტაციის ონლაინ გაცნობითი შეხვედრა\./);
});

test('corporate HTML escapes submitted content, omits empty optional fields and keeps protected management links/replies', () => {
  const confirmation = renderCorporateEmail(inquiry, 'confirmation'), admin = renderCorporateEmail(inquiry, 'administrator');
  assert.equal(confirmation.replyTo, 'avtokakhiani@tmgeorgia.ge'); assert.equal(admin.replyTo, inquiry.email);
  assert.match(confirmation.text, /თქვენი მოთხოვნა მიღებულია\. მალე დაგიკავშირდებით გაცნობითი შეხვედრის დეტალების შესათანხმებლად\./);
  assert.doesNotMatch(admin.text, /ტელეფონი:|დამატებითი ინფორმაცია:/); assert.match(admin.text, /https:\/\/www.learntm.ge\/admin\/inquiries\/22222222/);
  assert.doesNotMatch(confirmation.text, /Calendar|Meet|Maps/);
  const injected = renderCorporateEmail({ ...inquiry, name: '<img src=x onerror=alert(1)>', message: '<script>bad</script>\n**not template markup**' }, 'administrator');
  assert.doesNotMatch(injected.html!, /<script>|<img src=x/); assert.match(injected.html!, /&lt;script&gt;/);
  assert.match(injected.html!, /\*\*not template markup\*\*/);
});

test('MIME includes safe multipart alternatives, no logo attachment and fixed sender without tracking/external image loads', () => {
  const email = renderMeetingEmail(meeting, 'ნინო', 'confirmation');
  const mime = Buffer.from(gmailMessage('11111111-1111-4111-8111-111111111111', 'synthetic@example.invalid', email), 'base64url').toString();
  assert.match(mime, /From: avtokakhiani@tmgeorgia.ge/); assert.match(mime, /Reply-To: avtokakhiani@tmgeorgia.ge/);
  assert.match(mime, /multipart\/alternative/); assert.match(mime, /Content-Type: text\/plain/); assert.match(mime, /Content-Type: text\/html/); assert.doesNotMatch(mime, /Content-ID:|Content-Type: image\//);
  assert.throws(() => gmailMessage('valid', 'test@example.invalid\r\nBcc: bad@example.invalid', email));
});

test('delivery activation is independent and does not require retired Resend settings', () => {
  const settings: NodeJS.ProcessEnv = { NODE_ENV: 'production', SITE_URL: 'https://www.learntm.ge', ...Object.fromEntries(PRIVACY_APPROVALS.map(key => [key, 'true'])), CORPORATE_DELIVERY_ENABLED: 'true', MEETING_DELIVERY_ENABLED: 'false' };
  assert.equal(corporateDeliveryEnabled(settings), true); assert.equal(meetingDeliveryEnabled(settings), false);
  assert.equal(corporateDeliveryEnabled({ ...settings, CORPORATE_DELIVERY_ENABLED: 'false' }), false);
  assert.equal(meetingDeliveryEnabled({ ...settings, MEETING_DELIVERY_ENABLED: 'true' }), true);
  assert.equal(corporateDeliveryEnabled({ ...settings, PRIVACY_EXTERNAL_DELETION_VERIFIED: 'false' }), false);
});

test('default duration is 60 minutes in Tbilisi and reminder wording is suppressed after local midnight', () => {
  assert.equal(meetingClockInput('1530'), '15:30'); assert.equal(meetingClockInput('15:30'), '15:30');
  assert.equal(defaultMeetingEnd('2026-12-12T23:30'), '2026-12-13T00:30'); assert.equal(defaultMeetingEnd(''), '');
  const start = new Date('2026-12-12T23:59:00+04:00'), early = new Date('2026-12-10T12:00:00+04:00');
  assert(reminderIsCurrent(start, early, new Date('2026-12-11T23:59:30+04:00')));
  assert(!reminderIsCurrent(start, early, new Date('2026-12-12T00:01:00+04:00')));
});

test('corporate-only worker configuration never schedules Calendar or meeting deliveries', async () => {
  let requested: unknown;
  const db = { $executeRaw: async () => 1, introductoryMeeting: { findMany() { throw new Error('Corporate flow must not query Calendar work'); } },
    meetingDelivery: { updateMany: async () => ({ count: 0 }), count: async () => 0, findMany: async (input: unknown) => { requested = input; return []; } } } as unknown as PrismaClient;
  const result = await runMeetingWorker(db, { async request() { throw new Error('No provider operation expected'); } },
    { settings: { NODE_ENV: 'test', MEETING_WORKER_ENABLED: 'true', MEETING_DELIVERY_ENABLED: 'false', CORPORATE_DELIVERY_ENABLED: 'true', PRIVACY_EMAIL_DELIVERY_ENABLED: 'true' } });
  assert.equal(result.calendarChecked, 0); assert.deepEqual((requested as { where: { scope: unknown } }).where.scope, { in: ['corporate'] });
});

test('configured duration and online button spacer apply to both meeting deliveries', () => {
  for (const kind of ['confirmation', 'reminder']) for (const format of ['online', 'in_person']) {
    for (const [minutes, label] of [[30, '30 წუთი'], [60, '1 საათი'], [90, '1 საათი 30 წუთი'], [120, '2 საათი']] as const) {
      const email = renderMeetingEmail({ ...meeting, format, location: 'სატესტო მისამართი', endsAt: new Date(meeting.startsAt.getTime() + minutes * 60_000) }, 'ნინო', kind);
      assert(email.text.includes('ხანგრძლივობა: ' + label)); assert(email.html!.includes('ხანგრძლივობა: ' + label));
      assert.doesNotMatch(email.text, /დაახლოებით/);
      assert(email.html!.includes('height="20"'));
    }
  }
  assert.doesNotMatch(renderCorporateEmail(inquiry, 'confirmation').html!, /<img|cid:/);
});

test('Gmail review spacing preserves optional administrator details and corporate signature groups', () => {
  const present = renderCorporateEmail({ ...inquiry, message: 'სატესტო ინფორმაცია' }, 'administrator');
  assert.match(present.html!, /height="20"[^]*დამატებითი ინფორმაცია:/);
  const absent = renderCorporateEmail(inquiry, 'administrator');
  assert.doesNotMatch(absent.html!, /height="20"|დამატებითი ინფორმაცია:/);
  const recipient = renderCorporateEmail(inquiry, 'confirmation');
  assert.match(recipient.html!, /height="12"/);
  assert.match(recipient.text, /ავთანდილ კახიანი *\n\nტრანსცენდენტული/);
});
