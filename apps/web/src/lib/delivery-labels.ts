const states: Record<string, string> = { pending: 'გაგზავნის მოლოდინში', sending: 'იგზავნება', sent: 'გაგზავნილია', cancelled: 'გაუქმებულია', blocked: 'საჭიროა შემოწმება', uncertain: 'გაგზავნის შედეგი დაუდგენელია', ready: 'მზად არის' };
const kinds: Record<string, string> = { confirmation: 'დადასტურება', reminder: 'შეხსენება', administrator: 'ადმინისტრატორის შეტყობინება' };
export const deliveryStateLabel = (value: string) => states[value] || value;
export const deliveryKindLabel = (value: string) => kinds[value] || value;
export const calendarStateLabel = (value: string) => ({ pending: 'მზადდება', ready: 'მზად არის', cancelled: 'გაუქმებულია' })[value as 'pending' | 'ready' | 'cancelled'] || value;
