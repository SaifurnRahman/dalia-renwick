export const TALKS = [
  { id: "lost", title: "Get good at being lost", place: "The Blank Quarter", cam: "talk1",
    who: "For leadership teams in the first months of something new.",
    body: "Most plans fail quietly, a week after everyone agreed on them. Dalia shows how map-makers work when the page is empty: mark what you know, admit what you don't, and take the smallest step that teaches you something.",
    leave: "People leave with a one-page method for deciding with half the facts." },
  { id: "redraw", title: "Redraw the map", place: "Mount Hindsight", cam: "talk2",
    who: "For companies in the middle of a merger, a restructure or a new strategy.",
    body: "Coastlines move, and maps get corrected. Dalia has spent years telling people their favourite map was wrong. This talk is about doing that inside a company without losing the people who drew the old one.",
    leave: "Managers leave with the exact words for the hardest conversation of the change." },
  { id: "wrong-turn", title: "The useful wrong turn", place: "Wrong Turn Ridge", cam: "talk3",
    who: "For product, design and sales teams who have stopped experimenting.",
    body: "Some of the best roads on any map began as mistakes. Dalia tells the story of three of hers, one of them expensive, and shows how to tell a wrong turn from a dead end before it costs you a quarter.",
    leave: "Teams leave with a short list of safe-to-fail bets they picked themselves." },
] as const;
export type TalkId = (typeof TALKS)[number]["id"];

export const FORMATS = [
  { id: "keynote", name: "Keynote", detail: "45 to 60 minutes, on stage", fee: 9500, travel: true },
  { id: "workshop", name: "Keynote and workshop", detail: "The talk, then a half-day session", fee: 14000, travel: true },
  { id: "virtual", name: "Virtual keynote", detail: "Live from a studio, 45 minutes", fee: 5500, travel: false },
] as const;
export type FormatId = (typeof FORMATS)[number]["id"];

export const REGIONS = [
  { id: "west", name: "Western Canada and US", travel: 900 },
  { id: "na", name: "Rest of North America", travel: 1600 },
  { id: "eu", name: "UK and Europe", travel: 3200 },
  { id: "apac", name: "Australia and Asia", travel: 4400 },
  { id: "me", name: "Middle East", travel: 4200 },
] as const;
export type RegionId = (typeof REGIONS)[number]["id"];

export const SIZES = [
  { id: "s", name: "Up to 200", add: 0 },
  { id: "m", name: "200 to 1,000", add: 0 },
  { id: "l", name: "More than 1,000", add: 1500 },
] as const;
export type SizeId = (typeof SIZES)[number]["id"];

export const FAQ = [
  ["What does it cost?", "Keynotes start at $9,500 and virtual keynotes at $5,500. Travel is one flat amount by region, so the number you see on the booking page is the number on the invoice."],
  ["Will the talk fit our people?", "Yes. After you book there is a 30-minute call with you and, if you like, two people from the audience. Dalia changes the examples, the length and the exercise to suit."],
  ["Can she speak virtually?", "She presents live from a studio with two cameras and a real paper map. You get a tech check the day before."],
  ["What does the venue need to provide?", "A headset microphone, a screen the back row can read, and a small table. The full list is in the agreement and takes one minute to forward to your AV team."],
  ["What if our date moves?", "Move it once for free, up to 30 days before the event, to any open date in the next twelve months."],
  ["Can we record it?", "Yes, for internal use for one year. Tell us in the event details and it goes into the agreement at no extra charge."],
] as const;

export const WHY: Record<string, { problem: string; fix: string }> = {
  date: { problem: "I checked 20 speaker websites. None of them showed which dates were open. Five had a \u201cCheck availability\u201d button, and all five opened an ordinary form.", fix: "The first thing a planner can do here is get a yes or no for their date." },
  fee: { problem: "19 of the 20 sites gave no idea of the fee, so a planner has to write, wait, and maybe find out it was never in budget.", fix: "A full price, travel included, before anyone types their name." },
  form: { problem: "The forms I checked ran from 4 fields to more than 40, and 8 of the 20 sites never asked for the event date.", fix: "Two fields hold the date. Everything else can wait until the planner has it." },
  held: { problem: "A form that ends in \u201cThanks, we'll be in touch\u201d leaves people wondering if it worked.", fix: "This page says what happened, what comes next and by when, and gives one clear next step." },
  proposal: { problem: "The person who finds the speaker is often not the person who signs off the budget.", fix: "One link carries the talk, the price and the terms, ready to forward." },
  pay: { problem: "In Baymard's 2026 checkout research, 39% of online shoppers had left a checkout because extra costs were too high.", fix: "The total has not changed since the second step, and the balance date is written next to the button." },
  booked: { problem: "A receipt alone leaves the planner with work to do: tell the AV team, block the calendar, set up a call.", fix: "Receipt, calendar file, prep call and AV list, all on the page they land on." },
};
