export const REGISTRATIONS_OPEN = false;
export const REGISTRATION_CLOSED_LABEL = 'Registration not started yet';

export type EventTuple = [kind: 'event' | 'work', name: string, date: string, tag: string, desc: string];

export interface WorkshopItem {
  name: string;
  date: string;
  time: string;
  venue: string;
  mapUrl?: string;
  mode?: string;
  price: number;
  tag?: string;
  partner?: string;
  image: string;
  summary: string;
  about: string;
  learn: string[];
  slots?: string[];
  /** Paste the full KonfHub <iframe> embed snippet here */
  widget?: string;
}

const SAMPLE_WORKSHOP_WIDGET =
  '<iframe src="https://konfhub.com/widget/id/4f8fcc86-4451-4aaf-9e99-4929bc8565d2?name=John+Doe&email_id=sirshivam25@gmail.com" id="konfhub-widget" title="Register for TEST 1" width="100%" height="500" allow="payment"></iframe>';

const THIRD_I_MAP_URL =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d244.97810528325954!2d78.81459121944577!3d10.76145864394283!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3baa8dad3ece3ed9%3A0x70ecbe750635afff!2sTHIRD%20i!5e0!3m2!1sen!2sin!4v1798089022466!5m2!1sen!2sin';

const ORION_MAP_URL = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d715.6956835850486!2d78.81050372820974!3d10.75957383305934!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3baa8d001112033b%3A0x7f284b6e1715a7df!2sOrion%20Lecture%20Hall!5e0!3m2!1sen!2sin!4v1798090415718!5m2!1sen!2sin';
/** Placeholder Google Maps embed URLs — replace each with the real embed URL for that venue. */
const EEE_AUDITORIUM_MAP_URL = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d244.98011636909922!2d78.81449682606113!3d10.75898363127904!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3baa8d3f69a4a829%3A0x5f32b8422f259774!2sElectrical%20and%20Electronics%20Engineering%20Department!5e0!3m2!1sen!2sin!4v1798090982973!5m2!1sen!2sin"
const GJCH_HALL_1_MAP_URL = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d445.5331867615353!2d78.81140214173783!3d10.761632463295774!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3baa8d393e96d5b3%3A0x51f910ccdde64c08!2sGolden%20Jubilee%20Convention%20Hall!5e0!3m2!1sen!2sin!4v1798091051039!5m2!1sen!2sin"

const ORION_G7_MAP_URL = ORION_MAP_URL;
const ORION_G9_MAP_URL = ORION_MAP_URL;

/**
 * Single source of truth for venue Google Maps embed URLs.
 * Update the constants above when real links are ready.
 */
export const VENUE_MAP_URLS: Record<string, string> = {
  'Third i - Lotus Lab': THIRD_I_MAP_URL,
  'Third i - Violet Lab': THIRD_I_MAP_URL,
  'Third I': THIRD_I_MAP_URL,
  'Orion G7': ORION_G7_MAP_URL,
  'Orion G9': ORION_G9_MAP_URL,
  'Orion G1': ORION_G7_MAP_URL,
  'Orion G2': ORION_G7_MAP_URL,
  'Orion G3': ORION_G7_MAP_URL,
  'EEE Auditorium': EEE_AUDITORIUM_MAP_URL,
  'GJCH Hall 1': GJCH_HALL_1_MAP_URL,
};

/** Hostel Google Maps embed URLs. Replace each empty string with the real Google Maps embed URL. */
const AQUAMARINE_A_MAP_URL =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3919.567257305291!2d78.8184211!3d10.7677962!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3baa8d48700dc59f%3A0xe417e1d75ddff012!2sQR99%2B39M%20Aquamarine%20A%2C%20NIT%2C%20Tiruchirappalli%2C%20Valavanthankottai%2C%20Tamil%20Nadu%20620015!5e0!3m2!1sen!2sin!4v1798108902052!5m2!1sen!2sin';
const ZIRCON_A_MAP_URL = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d995.8336610818473!2d78.81680305102427!3d10.765726360391144!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3baa8d487359d28d%3A0x79067673d03315b5!2sZircon%20A%2C%20Tamil%20Nadu%20620015!5e0!3m2!1sen!2sin!4v1798109297526!5m2!1sen!2sin" ;
const ZIRCON_B_MAP_URL = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d995.8336610818473!2d78.81680305102427!3d10.765726360391144!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3baa8d487359d28d%3A0x79067673d03315b5!2sZircon%20A%2C%20Tamil%20Nadu%20620015!5e0!3m2!1sen!2sin!4v1798109297526!5m2!1sen!2sin";
const ZIRCON_C_MAP_URL = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1140.8171094273446!2d78.81707780693255!3d10.766438162911907!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3baa8d487359d28d%3A0xd9c38359d8e5741!2sZircon%20C%2C%20Tamil%20Nadu%20620015!5e0!3m2!1sen!2sin!4v1798109369107!5m2!1sen!2sin";
const OPAL_A_MAP_URL = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1286.8750342222702!2d78.82028621189762!3d10.757432387614966!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3baa8d0019dbb517%3A0xd7e8c0b0075f4da8!2sOpal%2C%20NITT!5e0!3m2!1sen!2sin!4v1798109435085!5m2!1sen!2sin";
const OPAL_B_MAP_URL = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1286.8750342222702!2d78.82028621189762!3d10.757432387614966!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3baa8d0019dbb517%3A0xd7e8c0b0075f4da8!2sOpal%2C%20NITT!5e0!3m2!1sen!2sin!4v1798109435085!5m2!1sen!2sin";
const OPAL_E_MAP_URL = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1286.8750342222702!2d78.82028621189762!3d10.757432387614966!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3baa8d0019dbb517%3A0xd7e8c0b0075f4da8!2sOpal%2C%20NITT!5e0!3m2!1sen!2sin!4v1798109435085!5m2!1sen!2sin";
const OPAL_F_MAP_URL = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1286.8750342222702!2d78.82028621189762!3d10.757432387614966!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3baa8d0019dbb517%3A0xd7e8c0b0075f4da8!2sOpal%2C%20NITT!5e0!3m2!1sen!2sin!4v1798109435085!5m2!1sen!2sin";

export interface HostelItem {
  name: string;
  embedUrl: string;
  mapsLink: string;
}

export const HOSTELS: Record<'boys' | 'girls', HostelItem[]> = {
  boys: [
    {
      name: 'Aquamarine A',
      embedUrl: AQUAMARINE_A_MAP_URL,
      mapsLink: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1286.8750342222702!2d78.82028621189762!3d10.757432387614966!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3baa8d0019dbb517%3A0xd7e8c0b0075f4da8!2sOpal%2C%20NITT!5e0!3m2!1sen!2sin!4v1798109435085!5m2!1sen!2sin",
    },
    {
      name: 'Zircon A',
      embedUrl: ZIRCON_A_MAP_URL,
      mapsLink: 'https://maps.app.goo.gl/ksvZ5Qmvgw6HFGXg9',
    },
    {
      name: 'Zircon B',
      embedUrl: ZIRCON_B_MAP_URL,
      mapsLink: 'https://maps.app.goo.gl/FoTsgFWg4QDYaQWd9',
    },
    {
      name: 'Zircon C',
      embedUrl: ZIRCON_C_MAP_URL,
      mapsLink: 'https://maps.app.goo.gl/5NUnR1R4CET68LHi6',
    },
  ],
  girls: [
    {
      name: 'Opal A',
      embedUrl: OPAL_A_MAP_URL,
      mapsLink: 'https://maps.app.goo.gl/sLyLfbnMHcWgWvjK6',
    },
    {
      name: 'Opal B',
      embedUrl: OPAL_B_MAP_URL,
      mapsLink: 'https://maps.app.goo.gl/sLyLfbnMHcWgWvjK6',
    },
    {
      name: 'Opal E',
      embedUrl: OPAL_E_MAP_URL,
      mapsLink: 'https://maps.app.goo.gl/sLyLfbnMHcWgWvjK6',
    },
    {
      name: 'Opal F',
      embedUrl: OPAL_F_MAP_URL,
      mapsLink: 'https://maps.app.goo.gl/sLyLfbnMHcWgWvjK6',
    },
  ],
};

/**
 * Single source of truth for all workshops.
 * To add a new workshop, duplicate one entry below and paste its KonfHub <iframe> in `widget`.
 */
export const WORKSHOPS: WorkshopItem[] = [
  {
    name: 'SoC Physical Implementation',
    date: 'Feb 6',
    time: '10:00 AM',
    venue: 'Third i - Lotus Lab',
    mode: 'Offline',
    price: 359,
    partner: 'Qualcomm',
    image: '/images/n5.png',
    summary: 'A hands-on session with Qualcomm on the physical implementation of an SoC.',
    about:
      'Take a design from netlist to layout and see the physical implementation flow an SoC goes through before it is manufactured.',
    learn: [
      'Floorplanning and power planning',
      'Placement and clock tree synthesis',
      'Routing and timing closure',
      'Reading timing and congestion reports',
    ],
    slots: ['D1AM'],
    widget: SAMPLE_WORKSHOP_WIDGET,
  },
  {
    name: 'Voager',
    date: 'Feb 6, 7',
    time: '10:00 AM',
    venue: 'Orion G7',
    mode: 'Offline',
    price: 519,
    tag: 'IoT',
    image: '/images/n3.png',
    summary: 'A hands-on IoT workshop held over two days.',
    about: 'Build a connected device from scratch over two days, from reading sensors to sending data over the network.',
    learn: [
      'Interfacing sensors with a microcontroller',
      'Wireless connectivity basics',
      'Sending data to a dashboard',
      'Debugging a working prototype',
    ],
    slots: ['D1PM', 'D2AM', 'D2PM'],
    widget: SAMPLE_WORKSHOP_WIDGET,
  },
  {
    name: 'System Verilog for Semiconductor Design',
    date: 'Feb 7, 8',
    time: '10:00 AM',
    venue: 'Third i - Violet Lab',
    mode: 'Offline',
    price: 469,
    partner: 'Synopsys',
    image: '/images/n1.png',
    summary: 'A hands-on SystemVerilog workshop with Synopsys, held over two days.',
    about: 'Learn SystemVerilog for designing and verifying digital hardware, using tools from Synopsys.',
    learn: [
      'Writing synthesizable RTL',
      'Testbenches and simulation',
      'Assertions and coverage basics',
      'Debugging with waveforms',
    ],
    slots: ['D2AM', 'D2PM', 'D3AM', 'D3PM'],
    widget: SAMPLE_WORKSHOP_WIDGET,
  },
  {
    name: 'Face Fusion',
    date: 'Feb 7',
    time: '10:00 AM',
    venue: 'Orion G9',
    mode: 'Offline',
    price: 259,
    tag: 'Software',
    image: '/images/n4.png',
    summary: 'A hands-on software workshop.',
    about: 'A hands-on software workshop where you build a working project in code, step by step.',
    learn: [
      'Project setup and tools',
      'Building the core feature',
      'Testing and improving the results',
      'Presenting your finished project',
    ],
    slots: ['D2AM', 'D2PM'],
    widget: SAMPLE_WORKSHOP_WIDGET,
  },
  {
    name: 'Formal Fundamentals with Jasper',
    date: 'Feb 8',
    time: '10:00 AM',
    venue: 'Third i - Lotus Lab',
    mode: 'Offline',
    price: 419,
    partner: 'Cadence',
    image: '/images/n2.png',
    summary: 'Learn the fundamentals of formal verification with Cadence Jasper.',
    about:
      'An introduction to formal verification: proving properties of a design instead of simulating test cases, with Cadence Jasper.',
    learn: [
      'What formal verification is and when to use it',
      'Writing properties and assertions',
      'Running Cadence Jasper',
      'Reading proofs and counterexamples',
    ],
    slots: ['D3AM'],
    widget: SAMPLE_WORKSHOP_WIDGET,
  },
  {
    name: 'Snake on Silicon',
    date: 'Feb 8',
    time: '10:00 AM',
    venue: 'Orion G7',
    mode: 'Offline',
    price: 399,
    tag: 'Core',
    image: '/images/n6.png',
    summary: 'A hands-on core electronics workshop.',
    about: 'A core electronics workshop that brings a classic game to life on hardware.',
    learn: [
      'Digital logic building blocks',
      'State machines',
      'Driving inputs and a display',
      'Putting it together and testing',
    ],
    slots: ['D3AM', 'D3PM'],
    widget: SAMPLE_WORKSHOP_WIDGET,
  },
];

export const EVENTS_DATA: EventTuple[] = [
  ['event', 'Logic Works', 'Jan 30', '', 'A PROBE’26 competition. Rules and format are on the PROBE website.'],
  ['event', 'Simu Rush', 'Jan 31', 'with my equation education', 'A PROBE’26 competition with my equation education. Rules and format are on the PROBE website.'],
  ['event', 'Inference Chain', 'Feb 1', '', 'A PROBE’26 competition. Rules and format are on the PROBE website.'],
  ['event', 'League of Logic', 'Feb 7', '', 'A PROBE’26 competition. Rules and format are on the PROBE website.'],
  ['event', 'Build N Blind', 'Feb 8', 'with Maven Silicon', 'A PROBE’26 competition with Maven Silicon. Rules and format are on the PROBE website.'],
  ['event', 'Hackathon', 'Date TBA', 'with Qualcomm', 'The PROBE’26 hackathon with Qualcomm. It is announced on Day 1, and the date will be confirmed.'],
  ...WORKSHOPS.map(
    (w): EventTuple => ['work', w.name, w.date, w.partner ? `with ${w.partner}` : w.tag || '', w.summary]
  ),
];

export const COORDINATORS: Record<'work' | 'event' | 'guest', [string, string, string][]> = {
  work: [
    ['Shiveshwarr', '63852 66905', '+916385266905'],
    ['Smurti Akash J', '77356 99972', '+917735699972'],
    ['Santosh K S', '91001 35408', '+919100135408'],
    ['Sathvik P', '88852 20630', '+918885220630'],
  ],
  event: [
    ['Vishal N', '95024 81115', '+919502481115'],
    ['Suhas T M', '90258 83621', '+919025883621'],
  ],
  guest: [
    ['Mahalaxmi K', '78158 29719', '+917815829719'],
    ['Mohit A', '98848 01105', '+919884801105'],
  ],
};

export const SINGLE_PRICE = 300;

export const PRICE: Record<string, number> = Object.fromEntries(
  WORKSHOPS.map((w) => [w.name, w.price])
);

export const priceOf = (name: string): number => (PRICE[name] !== undefined ? PRICE[name] : SINGLE_PRICE);
export const sumOf = (names: string[]): number => names.reduce((s, n) => s + priceOf(n), 0);

export interface Combo {
  name: string;
  pick: string[];
  price: number;
  /** Optional KonfHub <iframe> embed snippet for registering this combo */
  widget?: string;
}

export const COMBOS: Combo[] = [
  {
    name: 'Design Duo',
    pick: ['SoC Physical Implementation', 'Formal Fundamentals with Jasper'],
    price: 619,
    widget: SAMPLE_WORKSHOP_WIDGET,
  },
  {
    name: 'Verify Duo',
    pick: ['SoC Physical Implementation', 'System Verilog for Semiconductor Design'],
    price: 789,
    widget: SAMPLE_WORKSHOP_WIDGET,
  },
  {
    name: 'Maker Duo',
    pick: ['Voager', 'Snake on Silicon'],
    price: 649,
    widget: SAMPLE_WORKSHOP_WIDGET,
  },
  {
    name: 'Grand Combo',
    pick: ['SoC Physical Implementation', 'Voager', 'Snake on Silicon'],
    price: 1119,
    widget: SAMPLE_WORKSHOP_WIDGET,
  },
];

export function bestWorkshopPrice(ws: string[]): number {
  let best = sumOf(ws);
  function go(i: number, left: string[], total: number) {
    if (i === COMBOS.length) {
      best = Math.min(best, total + sumOf(left));
      return;
    }
    go(i + 1, left, total);
    const c = COMBOS[i];
    if (c.pick.every((x) => left.includes(x))) {
      go(
        i + 1,
        left.filter((x) => !c.pick.includes(x)),
        total + c.price
      );
    }
  }
  go(0, ws, 0);
  return best;
}

export const SLOTS: Record<string, string[]> = {
  ...Object.fromEntries(WORKSHOPS.filter((w) => w.slots?.length).map((w) => [w.name, w.slots!])),
  'League of Logic': ['D2AM'],
  'Build N Blind': ['D3AM'],
};

export const itemsClash = (a: string, b: string): boolean =>
  a !== b && (SLOTS[a] || []).some((s) => (SLOTS[b] || []).includes(s));

export const STAY_FEE: Record<number, number> = { 1: 200, 2: 300, 3: 400 };

/** KonfHub <iframe> embed snippets for accommodation, keyed by number of days. */
export const STAY_WIDGETS: Record<number, string> = {
  1: '<iframe src="https://konfhub.com/widget/id/e873aa33-419a-4c5b-8d8f-80da5efdd633" id="konfhub-widget" title="Register for Accomodation" width="100%" height="500" allow="payment"></iframe>',
  2: '<iframe src="https://konfhub.com/widget/id/90ab429f-ea77-4837-8977-2ec0612bd344" id="konfhub-widget" title="Register for Accomodation" width="100%" height="500" allow="payment"></iframe>',
  3: '<iframe src="https://konfhub.com/widget/id/9613b263-3ae7-448b-9398-02e226225f73" id="konfhub-widget" title="Register for Accomodation" width="100%" height="500" allow="payment"></iframe>',
};

export const CLOSED_EVENTS: Record<string, string> = {
  Hackathon: 'Registration opens soon',
};

export const CLOSED_CHIPS: Record<string, string> = {
  Hackathon: 'Opens soon',
};

export const SAMPLE_EVENT_URL =
  'https://unstop.com/o/1O3HnTR?lb=usefC3CH&utm_medium=Share&utm_source=markeece8909&utm_campaign=Events';

/** External Unstop registration links for events. Replace each with the real event link. */
export const EVENT_URLS: Record<string, string> = {
  'Logic Works': SAMPLE_EVENT_URL,
  'Simu Rush': SAMPLE_EVENT_URL,
  'Inference Chain': SAMPLE_EVENT_URL,
  'League of Logic': SAMPLE_EVENT_URL,
  'Build N Blind': SAMPLE_EVENT_URL,
  Hackathon: SAMPLE_EVENT_URL,
};

/** External Unstop registration links for on-campus guest lectures. Replace each with the real link. */
export const GL_URLS: Record<string, string> = {
  'Mr. Sajjan Raghavan': SAMPLE_EVENT_URL,
  'Mr. Saravana Kumar Sudalai': SAMPLE_EVENT_URL,
  'Mr. Vineeth Menon': SAMPLE_EVENT_URL,
  'Dr. Janakiraman Viraraghavan': SAMPLE_EVENT_URL,
};

export const WIDGETS: Record<string, string> = {
  ...Object.fromEntries(WORKSHOPS.filter((w) => w.widget).map((w) => [w.name, w.widget!])),
};

export const PERKS: Record<string, string> = {
  Hackathon: 'Interview opportunity for winners from Qualcomm',
};

export const PRIZES: Record<string, string> = {};

export const RULES: Record<string, string> = {
  'Logic Works': '/rules/logic-works.pdf',
  'Simu Rush': '/rules/simu-rush.pdf',
  'Inference Chain': '/rules/inference-chain.pdf',
  'League of Logic': '/rules/league-of-logic.pdf',
  'Build N Blind': '/rules/build-n-blind.pdf',
  Hackathon: '',
};

export const WIMG: Record<string, string> = Object.fromEntries(
  WORKSHOPS.map((w) => [w.name, w.image])
);

export const CO_LOGO: Record<string, string> = {
  Qualcomm: '/images/Qualcomm-Logo.png',
  Synopsys: '/images/Synopsys-Logo.png',
  Cadence: '/images/Cadence-Logo.png',
};

export const MODE: Record<string, string> = Object.fromEntries(
  WORKSHOPS.filter((w) => w.mode).map((w) => [w.name, w.mode!])
);

export const isCo = (e: EventTuple): boolean => /^with /.test(e[3]);

export const WINFO: Record<string, { time: string; venue: string; about: string; learn: string[] }> =
  Object.fromEntries(
    WORKSHOPS.map((w) => [
      w.name,
      { time: w.time, venue: w.venue, about: w.about, learn: w.learn },
    ])
  );

export const SCHEDULE_DAYS = [
  {
    tab: 'Day 0',
    title: 'Inauguration',
    blurb: 'The opening ceremony, followed by the first guest lecture from Qualcomm.',
    groups: [
      {
        name: '',
        items: [
          ['program', 'PROBE26 Inauguration', '14:00', '16:00', 'EEE Auditorium'],
          ['guest', 'Mr. Sajjan Raghavan (Qualcomm)', '16:30', '17:30', 'EEE Auditorium'],
        ],
      },
    ],
  },
  {
    tab: 'Day 1',
    title: 'Workshops and talks',
    blurb: 'A Qualcomm SoC workshop, the hackathon announcement and a guest lecture.',
    groups: [
      {
        name: '',
        items: [
          ['workshop', 'SoC – Qualcomm', '09:30', '11:30', 'EEE Auditorium'],
          ['event', 'Hackathon Announcement', '11:30', '12:00', 'EEE Auditorium'],
          ['guest', 'Mr. Saravana Kumar Sudalai (Qualcomm)', '12:00', '13:00', 'GJCH Hall 1'],
          ['workshop', 'Voager', '14:00', '17:00', 'EEE Auditorium'],
        ],
      },
    ],
  },
  {
    tab: 'Day 2',
    title: 'Hands-on day',
    blurb: 'Three workshops run in both sessions, with League of Logic and two guest lectures.',
    groups: [
      {
        name: 'Forenoon',
        items: [
          ['event', 'League of Logic', '09:30', '12:30', 'Orion G2'],
          ['workshop', 'Voager', '09:30', '12:30', 'Orion G3'],
          ['workshop', 'System Verilog for Semiconductor Design', '09:30', '12:30', 'Third I'],
          ['workshop', 'Face Fusion', '09:30', '12:30', 'Orion G1'],
          ['guest', 'Mr. Vineeth Menon (Infineon Technologies)', '10:30', '11:30', 'EEE Auditorium'],
        ],
      },
      {
        name: 'Afternoon',
        items: [
          ['workshop', 'Voager', '14:00', '17:00', 'Orion G3'],
          ['workshop', 'System Verilog for Semiconductor Design', '14:00', '17:00', 'Third I'],
          ['workshop', 'Face Fusion', '14:00', '17:00', 'Orion G1'],
          ['guest', 'Dr. Janakiraman Viraraghavan (IIT Madras)', '14:30', '15:30', 'EEE Auditorium'],
        ],
      },
    ],
  },
  {
    tab: 'Day 3',
    title: 'Finale',
    blurb: 'Final workshops and Build N Blind, then the Valediction.',
    groups: [
      {
        name: 'Forenoon',
        items: [
          ['workshop', 'System Verilog for Semiconductor Design', '09:30', '12:30', 'Third I'],
          ['workshop', 'Cadence', '09:30', '12:30', 'Third I'],
          ['workshop', 'Snake on Silicon', '09:30', '12:30', 'Orion G1'],
          ['event', 'Build N Blind', '09:30', '12:30', 'EEE Auditorium'],
        ],
      },
      {
        name: 'Afternoon',
        items: [
          ['workshop', 'System Verilog for Semiconductor Design', '14:00', '17:00', 'Third I'],
          ['workshop', 'Snake on Silicon', '14:00', '17:00', 'Orion G1'],
          ['program', 'Valediction', '18:00', '20:30', 'EEE Auditorium'],
        ],
      },
    ],
  },
];

export const UPDATES = [
  { kind: 'announcement', tag: 'ANNOUNCEMENT', text: 'Probe 2027 is for 4–7 February 2027', href: '/schedule' },
  { kind: 'new', tag: 'New', text: 'Hackathon with Qualcomm, will be announced on Day 1', href: '/events' },
  { kind: 'announcement', tag: 'ANNOUNCEMENT', text: 'Qualcomm is Title Sponsor for PROBE 2027', href: '/sponsors' },
  { kind: 'seats', tag: 'Seats increased', text: '10 more seats added for SoC Workshop (Qualcomm)', href: '/gl' },
];

export const SPONSORS = [
  { img: 'Qualcomm-Logo.png', name: 'Qualcomm', role: 'Title Sponsor' },
  { img: 'Unstop-Logo.png', name: 'Unstop', role: 'Platform Partner' },
  { img: 'ProVlogic-Logo.png', name: 'ProVlogic', role: 'Training Partner' },
  { img: 'aceonline-Logo.png', name: 'Ace Online', role: 'Exam Partner' },
  { img: 'mavensilicon-Logo.png', name: 'Maven Silicon', role: 'Event Partner' },
  { img: 'myequation-Logo.png', name: 'My Equation', role: 'EdTech Partner' },
];

export const LAB_FACTS: [string, string][] = [
  ['Origins', 'The first transistor was demonstrated at Bell Labs in December 1947 by Bardeen, Brattain and Shockley. It was built by hand and was large enough to hold.'],
  ['Chips', 'The Intel 4004, the first commercial microprocessor, arrived in 1971 with about 2,300 transistors. Modern processors pack tens of billions.'],
  ['Laws', 'In 1965 Gordon Moore noticed that the number of components on a chip was doubling about every year. In 1975 he revised it to about every two years, and it became Moore’s Law.'],
  ['History', 'In 1947 a moth was found stuck in a relay of the Harvard Mark II computer and taped into the logbook. The word “bug” was already in use by engineers, but this made it famous.'],
  ['Basics', 'A resistor’s colour bands are just digits: the first two give the value, the third is the multiplier and the last is the tolerance. A gold band means ±5%.'],
  ['Origins', 'The Leyden jar, invented in 1745, was one of the earliest capacitors. It stored charge in a glass jar lined with metal foil.'],
  ['Materials', 'Silicon is the second most abundant element in Earth’s crust, after oxygen. Chips start as sand, purified to extreme levels.'],
  ['Fabrication', 'Chip fabs run cleanrooms far cleaner than a hospital operating theatre, because a single speck of dust can ruin a circuit that small.'],
  ['Fabrication', 'Extreme ultraviolet lithography uses light of 13.5 nm wavelength, made by hitting tiny tin droplets with a laser tens of thousands of times a second.'],
  ['History', 'Actress Hedy Lamarr and composer George Antheil patented frequency hopping in 1942. The idea underlies spread-spectrum radio used in modern wireless systems.'],
  ['Devices', 'The first practical visible-light LED was red, demonstrated by Nick Holonyak in 1962. Blue LEDs came decades later and won the 2014 Nobel Prize in Physics.'],
  ['Physics', 'Electrons drift through a copper wire at only millimetres per second. The electrical signal itself moves at a large fraction of the speed of light.'],
  ['Timekeeping', 'A watch crystal vibrates 32,768 times per second. That is 2 to the power 15, so a chain of 15 dividers gives exactly one pulse per second.'],
  ['History', 'Georg Ohm published his law in 1827. His work was criticised at first, and it took years for it to be widely accepted.'],
  ['RF', 'A quarter-wave antenna for the FM band at 100 MHz is about 75 cm long, because the wavelength is c divided by f, which is 3 metres.'],
  ['Computing', 'The Apollo Guidance Computer that helped land astronauts on the Moon had around 4 KB of RAM and about 72 KB of ROM. Your phone has millions of times more memory.'],
  ['Origins', 'The integrated circuit was invented independently by Jack Kilby at Texas Instruments in 1958 and Robert Noyce at Fairchild in 1959.'],
  ['Reliability', 'A static spark you cannot even feel, below roughly 3,000 V, can still destroy a sensitive chip. That is why engineers wear anti-static straps.'],
  ['Fabrication', 'Process node names like “5 nm” or “3 nm” are now mostly marketing labels, and no longer match a physical feature size on the chip.'],
  ['History', 'ENIAC, one of the first electronic computers, used about 18,000 vacuum tubes and filled a large room.'],
  ['Basics', 'The breadboard is named after literal bread boards. Early hobbyists nailed components onto wooden boards used for cutting bread.'],
  ['Chips', 'The 741 op-amp, introduced in 1968, became one of the most widely used analog chips ever and is still taught in labs today.'],
  ['Speed', 'At 3 GHz, one clock cycle lasts about a third of a nanosecond. Light travels only around 10 cm in that time, so wire length really matters.'],
  ['Materials', 'Connectors are often gold plated because gold does not corrode, so the contact stays clean for years.'],
  ['Regulation', 'Since the EU’s RoHS rules in 2006, most consumer electronics use lead-free solder.'],
  ['Chips', 'The 555 timer, introduced in 1972, is still one of the most popular ICs. It can make an oscillator, a timer or a pulse generator with a few resistors.'],
  ['Devices', 'Modern transistors switch on and off billions of times every second, and each switch uses only a tiny amount of energy.'],
  ['Physics', 'The metal mesh in a microwave oven door blocks microwaves because the holes are much smaller than the 12 cm wavelength. You can still see through it.'],
  ['Basics', 'A capacitor blocks steady DC but lets changing AC pass. That is why capacitors sit between amplifier stages.'],
  ['Devices', 'A diode lets current flow in one direction only, which makes it the basic building block of rectifiers that turn AC into DC.'],
  ['Wireless', 'Wi-Fi, Bluetooth and microwave ovens all share the 2.4 GHz band, which is why your microwave can briefly disturb your Wi-Fi.'],
];

export const AVATARS = [
  { n: 'Chip', c: ['#3253dc', '#6f8bff'], p: '<rect x="19" y="19" width="26" height="26" rx="4"/><rect x="26" y="26" width="12" height="12" rx="2"/><path d="M26 12v7M32 12v7M38 12v7M26 45v7M32 45v7M38 45v7M12 26h7M12 32h7M12 38h7M45 26h7M45 32h7M45 38h7"/>' },
  { n: 'Robot', c: ['#7c3aed', '#c084fc'], p: '<rect x="16" y="22" width="32" height="26" rx="7"/><path d="M32 22v-8M26 42h12M12 32v6M52 32v6"/><circle cx="32" cy="12" r="2.5"/><circle cx="25" cy="34" r="3"/><circle cx="39" cy="34" r="3"/>' },
  { n: 'Circuit', c: ['#059669', '#4ade80'], p: '<path d="M10 20h16l6 8h14M10 44h12l8-10M32 28v14h22"/><circle cx="10" cy="20" r="3"/><circle cx="46" cy="28" r="3"/><circle cx="10" cy="44" r="3"/><circle cx="54" cy="42" r="3"/>' },
  { n: 'Satellite', c: ['#0891b2', '#7de0ff'], p: '<g transform="rotate(-45 32 32)"><rect x="25" y="25" width="14" height="14" rx="2"/><rect x="6" y="27" width="15" height="10"/><rect x="43" y="27" width="15" height="10"/><path d="M21 32h4M39 32h4M32 25v-6"/></g>' },
  { n: 'Wave', c: ['#db2777', '#ff9db0'], p: '<rect x="10" y="16" width="44" height="32" rx="5"/><path d="M32 16v32M10 32h44" opacity=".35"/><path d="M15 32c4-12 7-12 10 0s6 12 10 0 6-12 10 0"/>' },
  { n: 'Resistor', c: ['#d97706', '#fbbf24'], p: '<path d="M6 32h12l4-10 8 20 8-20 8 20 4-10h8"/>' },
  { n: 'Diode', c: ['#dc2626', '#fb923c'], p: '<path d="M22 20v24l20-12z"/><path d="M42 20v24M8 32h14M42 32h14M44 16l6-6M50 22l6-6"/>' },
  { n: 'Antenna', c: ['#4f46e5', '#38bdf8'], p: '<path d="M32 50V30M24 50h16"/><circle cx="32" cy="26" r="4"/><path d="M22 18a14 14 0 0 0 0 16M42 18a14 14 0 0 1 0 16M15 11a24 24 0 0 0 0 30M49 11a24 24 0 0 1 0 30"/>' },
];

export const avatarIndexForEmail = (email: string, chosen?: number | null): number => {
  if (typeof chosen === 'number' && AVATARS[chosen]) return chosen;
  let h = 0;
  for (const ch of email || '') h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % AVATARS.length;
};

export const NAV_MAIN: [string, string][] = [
  ['/', 'Home'],
  ['/workshops', 'Workshops'],
  ['/events', 'Events'],
  ['/gl', 'Guest Lectures'],
  ['/schedule', 'Schedule'],
  ['/stay', 'Accommodation'],
];

export const NAV_MORE: [string, string][] = [
  ['/shop', 'Shop'],
  ['/about', 'About and Legacy'],
  ['/team', 'Our Team'],
  ['/sponsors', 'Sponsors'],
  ['/map', 'Campus Map'],
  ['/faq', 'FAQs'],
];
