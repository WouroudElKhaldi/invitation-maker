export type Lang = "en" | "ar";
export type L = { en: string; ar: string };
export type Languages = "en" | "ar" | "both";

export type BlockType =
  | "hero" | "blessing" | "hosts" | "countdown" | "venue" | "schedule"
  | "dress" | "gallery" | "note" | "gifts" | "faq" | "calendar"
  | "events" | "notice" | "story" | "people" | "menu" | "stay"
  | "video" | "live" | "contact" | "custom" | "rsvp"
  | "transport" | "parking" | "family" | "party" | "registry" | "tips" | "activities" | "vendors" | "speakers" | "sponsors" | "rules"
  | "quote" | "poem" | "welcome" | "thanks" | "closing" | "letter" | "vows"
  | "playlist" | "photoshare" | "website" | "social" | "donate" | "survey"
  | "banner" | "spacer" | "line" | "hashtag" | "pass" | "datecard" | "qr" | "audio";

export type ScheduleRow = { time: string; title: L; desc: L };
export type FaqRow = { q: L; a: L };
export type BankRow = { label: L; value: string };

export type EventRow = { name: L; date: string; time: string; place: L; map: string; audience: L };
export type ItemRow = { title: L; text: L; url: string };
export type BlockStyle = { bg?: string; ink?: string; image?: string; align?: "center" | "start"; look?: string; anim?: string; pad?: number; size?: number };

export type BlockData = {
  events?: EventRow[];   // program of several events
  items?: ItemRow[];     // notice, story, people, menu, stay
  url?: string;          // video, live, custom button
  phone?: string;        // contact
  image?: string;        // custom
  button?: L;            // custom, live
  text?: L;              // blessing, note, dress, gifts
  reference?: L;         // blessing source line
  signature?: L;         // note
  left?: L; right?: L;   // hosts
  name?: L; address?: L; // venue
  mapQuery?: string; showMap?: boolean;
  rows?: ScheduleRow[];  // schedule
  faq?: FaqRow[];
  bank?: BankRow[];
  colors?: string[];     // dress
  photos?: string[];     // gallery
  height?: number;       // spacer
  audio?: string;        // audio message
  deadline?: string;     // rsvp: last day to reply, YYYY-MM-DD
  askCount?: boolean;    // rsvp: ask how many are coming
  askNote?: boolean;     // rsvp: allow a message
  openReplies?: boolean; // rsvp: the shared link can reply too
  maxSeats?: number;     // rsvp: most people per reply on the shared link
};

export type Block = {
  id: string;
  type: BlockType;
  enabled: boolean;
  variant: string;
  title: L;
  data: BlockData;
  style?: BlockStyle;
};

// A built-in part of the page moved by hand. x and y are in parts of the page width.
export type Move = { x?: number; y?: number; s?: number; r?: number; o?: number; hide?: boolean };
export type Paint = { mode?: "foil" | "solid" | "gradient" | "accent" | "ink" | "natural"; foil?: string; color?: string; color2?: string; angle?: number };
// Something placed freely on the page: an ornament, flower, shape, text or photo.
export type Layer = {
  id: string; block: string; kind: "ornament" | "art" | "bloom" | "shape" | "text" | "image";
  ref?: string; src?: string; text?: L; font?: string; size?: number; weight?: number; italic?: boolean; spacing?: number; caps?: boolean;
  x: number; y: number; w: number; r?: number; o?: number; flip?: boolean; flipY?: boolean; back?: boolean; lock?: boolean; hide?: boolean;
  paint?: Paint; hue?: number; sat?: number; light?: number; shadow?: boolean;
  name?: string;         // shown in the layers list
  group?: string;        // elements with the same group move and select together
  ar?: { x?: number; y?: number; w?: number; r?: number }; // own place on the Arabic page, when design.splitAr is on
};

export type Palette = { bg: string; surface: string; ink: string; accent: string; accent2: string };

export type Design = {
  theme: string;
  palette: Palette;
  font: string;
  motif: string;
  opening: string;
  scroll: string;
  photo: string;
  logo: string;          // own image instead of the symbol
  bgImage: string;       // own page background
  openingImage: string;  // own artwork on the opening
  music: string;
  texture: string;
  effect: string;
  customHead: string;    // any Google Font by name
  customBody: string;
  fontScale: number;     // percent
  radius: number;        // px
  spacing: number;       // percent
  digits: "arabic" | "western";
  hijriOffset: number;   // days, for local moon sighting
  customCss: string;
  moves?: Record<string, Move>; // parts of the page moved by hand
  splitAr?: boolean;     // the Arabic page keeps its own positions
  movesAr?: Record<string, Move>; // positions used on the Arabic page when splitAr is on
  layers?: Layer[];      // free elements
  decor?: string;        // decoration art, or "none"
  decorLayout?: string;  // where the art sits
  decorSize?: number;    // percent
  decorOpacity?: number; // percent
  decorTone?: string;    // palette, natural or custom
  decorColor?: string;
  decorImage?: string;   // own decoration image
  divider?: boolean;     // small art between sections
  frame?: string;        // frame around the names
  sectionStyle?: string; // plain, cards or bands
  bgStyle?: string;      // flat, wash or glow
  dateStyle?: string;    // lines or trio
  pageTexture?: string;  // real marble, paper or linen behind the page
  foil?: string;         // none, gold, rose or silver on names and titles
  monogram?: boolean;    // initials in a ring above the names
  decorFilter?: string;  // color treatment of the art
  decorMotion?: string;  // how the art moves
  dividerStyle?: string; // line between sections
  headingStyle?: string; // section titles
  buttonStyle?: string;
  monogramStyle?: string;
  nameLayout?: string;   // how the two names sit together
  heroPos?: string;      // where the text sits on the main screen
  textAlign?: string;
  heroAnim?: string;     // how the main screen arrives
  openingMark?: string;  // what sits in the middle of the opening
  motionSpeed?: number;  // percent of the normal length
  effectAmount?: number; // pieces on screen
  effectSpeed?: number;  // percent
  effectColor?: string;
  letterSpacing?: number; // hundredths of an em
  nameScale?: number;    // percent
  nameColor?: string;
  headingColor?: string;
  fontEnHead?: string;   // your own mix, language by language
  fontEnBody?: string;
  fontArHead?: string;
  fontArBody?: string;
};

export type Details = {
  headline: L;  // line above the names
  nameA: L;     // main name or event title
  nameB: L;     // second name, empty when there is only one
  subline: L;   // line under the names
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  showHijri: boolean;
};

export type Invitation = {
  id: string;
  slug: string;
  status: "draft" | "published";
  eventType: string;
  languages: Languages;
  primaryLang: Lang;
  details: Details;
  design: Design;
  blocks: Block[];
  labels: Record<string, L>; // reworded buttons and small text
  createdAt: string;
  updatedAt: string;
};

export type Guest = {
  id: string;
  token: string;        // secret part of the personal link
  name: string;
  phone: string;
  seats: number;        // most people this invitation covers
  group: string;        // family, friends, bride's side and so on
  table: string;        // table or seat, shown on the entry pass
  source: "list" | "open"; // added by you, or replied on the shared link
  status: "waiting" | "yes" | "no";
  count: number;        // people coming
  message: string;
  openedAt: string;
  repliedAt: string;
  sentAt: string;
  createdAt: string;
};

// The only guest details that reach the guest's own page.
export type PageGuest = Pick<Guest, "token" | "name" | "seats" | "table" | "status" | "count" | "message">;

export const emptyL = (): L => ({ en: "", ar: "" });
