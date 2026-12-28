'use client';

import { CalendarDays } from 'lucide-react';
import { primaryButton } from '@/components/admin/ui';
import { useActionState, useRef, useState } from 'react';
import { defaultMeetingEnd, meetingClockInput } from '@/lib/meeting-time';
import { tmCenterLocation } from '@/content/location';
import { saveMeeting } from './actions';
import { defaultTeacherIds, type TeacherOption } from '@/lib/meeting-teachers';

export interface EditableMeeting {
  id: string; startsAt: string; endsAt: string; format: string; location: string | null; mapsUrl?: string | null;
  joiningInstructions: string | null; status: string; capacity: number | null;
  registrationClosesAt: string;
  teacherIds: string[];
}

function ScheduleInput({ name, label, value, onChange, required = false }: { name: string; label: string; value: string; onChange: (value: string) => void; required?: boolean }) {
  const [date = '', time = ''] = value.split('T');
  const dateField = useRef<HTMLInputElement>(null);
  const [partial, setPartial] = useState<string | null>(null);
  const displayDate = partial ?? date.split('-').reverse().join('.');
  function editDate(input: HTMLInputElement) {
    const raw = input.value;
    input.setCustomValidity('');
    const digits = raw.replace(/\D/g, '').slice(0, 8);
    const formatted = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('.');
    setPartial(formatted);
    if (!digits) onChange('');
    if (digits.length === 8) {
      const iso = formatted.split('.').reverse().join('-');
      const instant = Date.parse(iso + 'T00:00:00Z');
      if (iso.startsWith('0000') || !Number.isFinite(instant) || new Date(instant).toISOString().slice(0, 10) !== iso) {
        input.setCustomValidity('მიუთითეთ სწორი თარიღი.');
        return;
      }
      setPartial(null);
      onChange(iso + 'T' + (time || '00:00'));
    }
  }
  const inputClass = 'mt-2 block min-w-0 w-full rounded-lg border border-plum-300 bg-cream-50 px-3 py-2 text-base';
  return <fieldset><legend>{label}</legend><input type="hidden" name={name} value={value} />
    <div className="grid grid-cols-[minmax(0,1fr)_6rem] gap-2">
      <div className="relative min-w-0">
        <input ref={dateField} type="text" inputMode="numeric" aria-label={`${label} — თარიღი`} required={required}
          placeholder="დღე.თვე.წელი" pattern="(0[1-9]|[12][0-9]|3[01])\.(0[1-9]|1[0-2])\.[0-9]{4}"
          value={displayDate} onChange={event => editDate(event.target)} className={`${inputClass} pr-10`} />
        <span className="absolute inset-y-0 right-0 mt-2 grid w-10 place-items-center rounded-lg text-plum-600 focus-within:ring-2 focus-within:ring-plum-500">
          <CalendarDays aria-hidden className="size-4" />
          <input type="date" aria-label={`${label} — კალენდარი`} value={date}
            className="absolute inset-0 size-full min-w-0 cursor-pointer opacity-0"
            onClick={event => event.currentTarget.showPicker?.()}
            onChange={event => {
              dateField.current?.setCustomValidity('');
              setPartial(null);
              onChange(event.target.value ? event.target.value + 'T' + (time || '00:00') : '');
            }} />
        </span>
      </div>
      <input type="text" inputMode="numeric" aria-label={`${label} — დრო (24 საათი)`} placeholder="სთ:წთ" pattern="([01][0-9]|2[0-3]):[0-5][0-9]" maxLength={5} required={required || Boolean(date)} value={time} onChange={event => onChange(date ? `${date}T${meetingClockInput(event.target.value)}` : '')} className={inputClass} />
    </div>
  </fieldset>;
}

export function MeetingEditor({ meeting, teachers }: { meeting?: EditableMeeting; teachers: TeacherOption[] }) {
  const [state, action, pending] = useActionState(saveMeeting, {});
  const [startsAt, setStartsAt] = useState(meeting?.startsAt || '');
  const [endsAt, setEndsAt] = useState(meeting?.endsAt || defaultMeetingEnd(meeting?.startsAt || ''));
  const [closesAt, setClosesAt] = useState(meeting?.registrationClosesAt || '');
  const adjustedEnd = useRef(Boolean(meeting?.endsAt));
  const [format, setFormat] = useState(meeting?.format || 'online');
  const [location, setLocation] = useState(meeting?.location || '');
  const [mapsUrl, setMapsUrl] = useState(meeting?.mapsUrl || '');
  const locationEdited = useRef(false);
  const mapsUrlEdited = useRef(false);
  const inputClass = 'mt-2 block w-full rounded-lg border border-plum-300 bg-cream-50 px-3 py-2 text-base';
  return <form action={action} className="grid gap-5 text-sm text-plum-800 sm:grid-cols-2">
    <input type="hidden" name="id" value={meeting?.id || ''} />
    <fieldset className="sm:col-span-2"><legend>მასწავლებლები</legend>
      <p className="mt-2 text-plum-600">გამოქვეყნებული შეხვედრისთვის აირჩიე მინიმუმ ერთი მოქმედი მასწავლებელი.</p>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-3">{teachers.filter(teacher => teacher.isActive || meeting?.teacherIds.includes(teacher.id)).map(teacher => (
        <label key={teacher.id} className="flex items-center gap-2">
          <input type="checkbox" name="teacherIds" value={teacher.id} defaultChecked={(meeting?.teacherIds ?? defaultTeacherIds(teachers)).includes(teacher.id)} className="size-4 accent-plum-800" />
          {teacher.fullName}{!teacher.isActive && ' (არააქტიური)'}
        </label>
      ))}</div>
      {!teachers.some(teacher => teacher.isActive) && <p role="status" className="mt-2 text-red-800">დაამატე ან გაააქტიურე მასწავლებელი.</p>}
    </fieldset>
    <ScheduleInput name="startsAt" label="დაწყება (თბილისი)" value={startsAt} required onChange={value => { setStartsAt(value); if (!adjustedEnd.current) setEndsAt(defaultMeetingEnd(value)); }} />
    <ScheduleInput name="endsAt" label="დასრულება (თბილისი)" value={endsAt} required onChange={value => { adjustedEnd.current = Boolean(value); setEndsAt(value); }} />
    <ScheduleInput name="registrationClosesAt" label="რეგისტრაციის დასრულება (თბილისი)" value={closesAt} onChange={setClosesAt} />
    <label>ფორმატი<select name="format" value={format} onChange={event => {
      const next = event.target.value;
      setFormat(next);
      if (!meeting && next === 'in_person') {
        if (!locationEdited.current) setLocation(tmCenterLocation.address);
        if (!mapsUrlEdited.current) setMapsUrl(tmCenterLocation.mapsUrl);
      }
    }} className={inputClass}><option value="online">ონლაინ</option><option value="in_person">პირისპირ</option></select></label>
    <label>სტატუსი<select name="status" defaultValue={meeting?.status || 'draft'} className={inputClass}><option value="draft">მონახაზი</option><option value="open">რეგისტრაცია ღიაა</option><option value="closed">რეგისტრაცია დახურულია</option><option value="cancelled">გაუქმებულია</option></select></label>
    {format === 'in_person' ? <label>მდებარეობა<input name="location" maxLength={500} value={location} onChange={event => { locationEdited.current = true; setLocation(event.target.value); }} className={inputClass} /></label> : (
      <input type="hidden" name="location" value={meeting?.format === 'online' ? meeting.location ?? '' : ''} />
    )}
    {format === 'in_person' && <label>Google Maps-ის ბმული<input type="url" name="mapsUrl" maxLength={2000} value={mapsUrl} onChange={event => { mapsUrlEdited.current = true; setMapsUrl(event.target.value); }} className={inputClass} /></label>}
    <label>ადგილები<input type="number" name="capacity" min={1} max={1000000} defaultValue={meeting?.capacity ?? ''} className={inputClass} />
      <span className="mt-1 block text-xs text-plum-600">ცარიელი ველი ნიშნავს შეუზღუდავ ადგილებს.</span>
    </label>
    <label className="sm:col-span-2">დამატებითი ინსტრუქცია<textarea name="joiningInstructions" maxLength={2000} defaultValue={meeting?.joiningInstructions || ''} className={inputClass} /></label>
    {meeting && <details className="sm:col-span-2"><summary>განრიგის შეცვლა და გაუქმება</summary><p className="mt-3 leading-7">რეგისტრაციის შემდეგ დროის, ფორმატისა და მისამართის შეცვლა საჭიროებს მონაწილეებთან შეთანხმებას. გაუქმება აჩერებს გაუგზავნელ დადასტურებებსა და შეხსენებებს და მონაწილეებისთვის გაუქმების შეტყობინებებს ავტომატურად ამატებს გაგზავნის რიგში. წერილები იგზავნება ეტაპობრივად, მოქმედი კონფიდენციალურობის შეზღუდვების გათვალისწინებით; გაგზავნა შეიძლება შეფერხდეს. რეგისტრაციისთვის Calendar და შეხვედრის ბმული მზად უნდა იყოს.</p></details>}
    <div className="sm:col-span-2">
      {state.error && <p role="alert" className="mb-3 text-red-800">{state.error}</p>}
      {state.success && <p role="status" className="mb-3">{state.success}</p>}
      <button type="submit" disabled={pending} className={primaryButton}>{pending ? 'ინახება…' : 'შენახვა'}</button>
    </div>
  </form>;
}
