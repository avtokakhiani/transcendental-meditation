/** Owner-approved wording, 5 December 2026. Keep independent of delivery logic. */
export const meetingMessages = {
  "approved": true,
  "onlineSuccess": {
    "title": "რეგისტრაცია წარმატებით დასრულდა!",
    "paragraphs": [
      "შეხვედრის დეტალებსა და Google Meet-ის ბმულს მიიღებთ თქვენს ელფოსტაზე.",
      "მადლობა დაინტერესებისთვის!"
    ]
  },
  "inPersonSuccess": {
    "title": "რეგისტრაცია წარმატებით დასრულდა!",
    "paragraphs": [
      "შეხვედრის დეტალებს მიიღებთ თქვენს ელფოსტაზე.",
      "მადლობა დაინტერესებისთვის!"
    ]
  },
  "addToCalendarLabel": "Google Calendar-ში დამატება"
};

export const meetingEmailSignature = 'საუკეთესო სურვილებით,  \nავთანდილ კახიანი  \n\nტრანსცენდენტული მედიტაცია საქართველო  \nwww.learntm.ge';

export const meetingEmailTemplates = {
  "approved": true,
  "cancellation": {
    "subject": "გაცნობითი შეხვედრის გაუქმება",
    "text": "გამარჯობა, {{firstName}},\n\nგაცნობებთ, რომ ტრანსცენდენტული მედიტაციის გაცნობითი შეხვედრა, რომელიც დაგეგმილი იყო {{date}}, {{time}} საათზე, გაუქმებულია.\n\nბოდიშს გიხდით შექმნილი უხერხულობისთვის.\n\nსხვა გაცნობითი შეხვედრის არჩევა და რეგისტრაცია შეგიძლიათ ჩვენს ვებგვერდზე: www.learntm.ge.\n\nსაკონტაქტო ნომერი: [+995 511 30 89 39](tel:+995511308939)\n\n" + meetingEmailSignature
  },
  "onlineConfirmation": {
    "subject": "ტრანსცენდენტული მედიტაცია — რეგისტრაციის დადასტურება",
    "text": "გამარჯობა, {{firstName}},\n\nმადლობა ტრანსცენდენტული მედიტაციით დაინტერესებისთვის!\n\nთქვენ წარმატებით დარეგისტრირდით ონლაინ გაცნობით შეხვედრაზე.\n\n**შეხვედრის დეტალები:**\n\n- თარიღი: {{date}}\n- დრო: {{time}}\n- ხანგრძლივობა: {{duration}}\n- ფორმატი: ონლაინ — Google Meet\n\n**[შეხვედრაზე შემოსვლა]({{meetUrl}})**\n\n[Google Calendar-ში დამატება]({{calendarUrl}})" + "\n\n" + meetingEmailSignature
  },
  "inPersonConfirmation": {
    "subject": "ტრანსცენდენტული მედიტაცია — რეგისტრაციის დადასტურება",
    "text": "გამარჯობა, {{firstName}},\n\nმადლობა ტრანსცენდენტული მედიტაციით დაინტერესებისთვის!\n\nთქვენ წარმატებით დარეგისტრირდით გაცნობით შეხვედრაზე.\n\n**შეხვედრის დეტალები:**\n\n- თარიღი: {{date}}\n- დრო: {{time}}\n- ხანგრძლივობა: {{duration}}\n- მისამართი: {{address}}\n- საკონტაქტო ნომერი: [+995 511 30 89 39](tel:+995511308939)\n\n[მისამართის ნახვა Google Maps-ზე]({{mapsUrl}})\n\n[Google Calendar-ში დამატება]({{calendarUrl}})" + "\n\n" + meetingEmailSignature
  },
  "onlineReminder": {
    "subject": "შეხსენება — ხვალინდელი ონლაინ გაცნობითი შეხვედრა",
    "text": "გამარჯობა, {{firstName}},\n\nშეგახსენებთ, რომ ხვალ გაიმართება ტრანსცენდენტული მედიტაციის ონლაინ გაცნობითი შეხვედრა.\n\n**შეხვედრის დეტალები:**\n\n- თარიღი: {{date}}\n- დრო: {{time}}\n- ხანგრძლივობა: {{duration}}\n- ფორმატი: ონლაინ — Google Meet\n\n**[შეხვედრაზე შემოსვლა]({{meetUrl}})**\n\n[Google Calendar-ში დამატება]({{calendarUrl}})" + "\n\n" + meetingEmailSignature
  },
  "inPersonReminder": {
    "subject": "შეხსენება — ხვალინდელი გაცნობითი შეხვედრა",
    "text": "გამარჯობა, {{firstName}},\n\nშეგახსენებთ, რომ ხვალ გაიმართება ტრანსცენდენტული მედიტაციის გაცნობითი შეხვედრა.\n\n**შეხვედრის დეტალები:**\n\n- თარიღი: {{date}}\n- დრო: {{time}}\n- ხანგრძლივობა: {{duration}}\n- მისამართი: {{address}}\n- საკონტაქტო ნომერი: [+995 511 30 89 39](tel:+995511308939)\n\n[მისამართის ნახვა Google Maps-ზე]({{mapsUrl}})\n\n[Google Calendar-ში დამატება]({{calendarUrl}})" + "\n\n" + meetingEmailSignature
  }
};

export const corporateMessages = {
  "approved": true,
  "success": {
    "title": "თქვენი მოთხოვნა მიღებულია!",
    "paragraphs": [
      "მალე დაგიკავშირდებით გაცნობითი შეხვედრის დეტალების შესათანხმებლად.",
      "მადლობა დაინტერესებისთვის!"
    ]
  }
};

export const corporateEmailTemplates = {
  "approved": true,
  "confirmation": {
    "subject": "ტრანსცენდენტული მედიტაცია — მოთხოვნის დადასტურება",
    "text": "გამარჯობა, {{firstName}},\n\nმადლობა ტრანსცენდენტული მედიტაციის პროგრამით დაინტერესებისთვის!\n\nთქვენი მოთხოვნა მიღებულია. მალე დაგიკავშირდებით გაცნობითი შეხვედრის დეტალების შესათანხმებლად.\n\nსაუკეთესო სურვილებით,  \nავთანდილ კახიანი  \n\nტრანსცენდენტული მედიტაცია საქართველო  \nwww.learntm.ge"
  },
  "administrator": {
    "subject": "ახალი მოთხოვნა ორგანიზაციისგან — {{organization}}",
    "text": "learnTM.ge-ზე მიღებულია ახალი მოთხოვნა ორგანიზაციისგან.\n\n**მოთხოვნის დეტალები:**\n\n- ორგანიზაცია: {{organization}}\n- საკონტაქტო პირი: {{name}}\n- ელფოსტა: {{email}}\n- ტელეფონი: {{phone}}\n- დაკავშირების სასურველი ფორმა: {{contactMethod}}\n\n**დამატებითი ინფორმაცია:**\n\n{{message}}\n\n[მოთხოვნის ნახვა ადმინისტრაციულ პანელში]({{adminUrl}})"
  }
};
