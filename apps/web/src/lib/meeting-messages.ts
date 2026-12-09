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

export const meetingEmailTemplates = {
  "approved": true,
  "onlineConfirmation": {
    "subject": "ტრანსცენდენტული მედიტაცია — რეგისტრაციის დადასტურება",
    "text": "გამარჯობა, {{firstName}},\n\nმადლობა ტრანსცენდენტული მედიტაციით დაინტერესებისთვის!\n\nთქვენ წარმატებით დარეგისტრირდით ონლაინ გაცნობით შეხვედრაზე.\n\n**შეხვედრის დეტალები:**\n\n- თარიღი: {{date}}\n- დრო: {{time}}\n- ხანგრძლივობა: {{duration}}\n- {{teacherLabel}}: {{teacherNames}}\n- ფორმატი: ონლაინ — Google Meet\n\n**[შეხვედრაზე შემოსვლა]({{meetUrl}})**\n\n[Google Calendar-ში დამატება]({{calendarUrl}})\n\nსაუკეთესო სურვილებით,  \nავთანდილ კახიანი  \n\nტრანსცენდენტული მედიტაცია საქართველო  \nwww.learntm.ge"
  },
  "inPersonConfirmation": {
    "subject": "ტრანსცენდენტული მედიტაცია — რეგისტრაციის დადასტურება",
    "text": "გამარჯობა, {{firstName}},\n\nმადლობა ტრანსცენდენტული მედიტაციით დაინტერესებისთვის!\n\nთქვენ წარმატებით დარეგისტრირდით გაცნობით შეხვედრაზე.\n\n**შეხვედრის დეტალები:**\n\n- თარიღი: {{date}}\n- დრო: {{time}}\n- ხანგრძლივობა: {{duration}}\n- {{teacherLabel}}: {{teacherNames}}\n- მისამართი: {{address}}\n\n[მისამართის ნახვა Google Maps-ზე]({{mapsUrl}})\n\n[Google Calendar-ში დამატება]({{calendarUrl}})\n\nსაუკეთესო სურვილებით,  \nავთანდილ კახიანი  \n\nტრანსცენდენტული მედიტაცია საქართველო  \nwww.learntm.ge"
  },
  "onlineReminder": {
    "subject": "შეხსენება — ხვალინდელი ონლაინ გაცნობითი შეხვედრა",
    "text": "გამარჯობა, {{firstName}},\n\nშეგახსენებთ, რომ ხვალ გაიმართება ტრანსცენდენტული მედიტაციის ონლაინ გაცნობითი შეხვედრა.\n\n**შეხვედრის დეტალები:**\n\n- თარიღი: {{date}}\n- დრო: {{time}}\n- ხანგრძლივობა: {{duration}}\n- {{teacherLabel}}: {{teacherNames}}\n- ფორმატი: ონლაინ — Google Meet\n\n**[შეხვედრაზე შემოსვლა]({{meetUrl}})**\n\n[Google Calendar-ში დამატება]({{calendarUrl}})\n\nსაუკეთესო სურვილებით,  \nავთანდილ კახიანი  \n\nტრანსცენდენტული მედიტაცია საქართველო  \nwww.learntm.ge"
  },
  "inPersonReminder": {
    "subject": "შეხსენება — ხვალინდელი გაცნობითი შეხვედრა",
    "text": "გამარჯობა, {{firstName}},\n\nშეგახსენებთ, რომ ხვალ გაიმართება ტრანსცენდენტული მედიტაციის გაცნობითი შეხვედრა.\n\n**შეხვედრის დეტალები:**\n\n- თარიღი: {{date}}\n- დრო: {{time}}\n- ხანგრძლივობა: {{duration}}\n- {{teacherLabel}}: {{teacherNames}}\n- მისამართი: {{address}}\n\n[მისამართის ნახვა Google Maps-ზე]({{mapsUrl}})\n\n[Google Calendar-ში დამატება]({{calendarUrl}})\n\nსაუკეთესო სურვილებით,  \nავთანდილ კახიანი  \n\nტრანსცენდენტული მედიტაცია საქართველო  \nwww.learntm.ge"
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
