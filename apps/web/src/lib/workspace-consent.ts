import { z } from 'zod';

// This version identifies the exact policy additions and form notice below.
export const WORKSPACE_CONSENT_VERSION = 'workspace-transfer-2026-12-06-v1';
export const workspaceConsentFields = {
  workspaceTransferConsent: z.literal('yes', { error: 'გთხოვთ, ცალკე დაადასტუროთ საერთაშორისო გადაცემაზე თანხმობა ან დაგვიკავშირდეთ ტელეფონით.' }),
  workspaceConsentVersion: z.literal(WORKSPACE_CONSENT_VERSION),
};
const consentSchema = z.object(workspaceConsentFields);
export type WorkspaceConsentInput = z.infer<typeof consentSchema>;
export function requireWorkspaceConsent(input: unknown) { return consentSchema.parse(input); }

export function hasWorkspaceConsent(record: {
  workspaceConsentAt?: Date | null; workspaceConsentVersion?: string | null; workspaceConsentWithdrawnAt?: Date | null;
}) {
  return Boolean(record.workspaceConsentAt && record.workspaceConsentVersion === WORKSPACE_CONSENT_VERSION
    && !record.workspaceConsentWithdrawnAt);
}

export const workspaceConsentNotice = 'ავტომატური წერილებისა და შეხვედრის ორგანიზებისთვის Google-ს გადაეცემა თქვენი საჭირო საკონტაქტო მონაცემები და მოთხოვნის ან შეხვედრის დეტალები. დამუშავება შესაძლებელია აშშ-სა და სხვა ქვეყნებში, სადაც საქართველოს კანონით გათვალისწინებული სათანადო გარანტიები შეიძლება არ იყოს უზრუნველყოფილი. შესაძლო რისკებია სახელმწიფო ორგანოების წვდომა და უფლებების დაცვის ან სამართლებრივი დაცვის საშუალებების შეზღუდვა. თანხმობის გარეშე შეგიძლიათ დაგვიკავშირდეთ ტელეფონით. თანხმობის გამოხმობა ნებისმიერ დროს შეგიძლიათ პოლიტიკაში მითითებულ ელექტრონულ მისამართზე; ამ შემთხვევაში Google-ის მეშვეობით შემდგომი კომუნიკაცია შეწყდება.';
export const workspaceConsentLabel = 'გავეცანი ზემოაღნიშნულ ინფორმაციას და შესაძლო რისკებს; ვეთანხმები ჩემი მონაცემების Google-ის მეშვეობით აღწერილ საერთაშორისო გადაცემას ჩემი მოთხოვნისა და შესაბამისი შეხვედრის ორგანიზებისთვის.';
