// Every option the builder offers lives in this file.
// To add a palette, font pair, event type or variant, add one entry here.
import type { Block, BlockData, BlockType, Details, Design, Invitation, L, Palette } from "./types";
import { FONT_GROUP_OF, MORE_FONTS, MORE_FRAMES, MORE_PALETTES, PALETTE_GROUP_OF } from "./options";
export * from "./options";

const l = (en: string, ar: string): L => ({ en, ar });

export const THEMES = [
  { id: "botanical", label: "Elegant botanical" },
  { id: "garden", label: "Garden florals" },
  { id: "festive", label: "Festive lanterns" },
  { id: "modern", label: "Modern minimal" },
  { id: "classic", label: "Classic double border" },
  { id: "celestial", label: "Celestial stars" },
  { id: "plain", label: "No ornament" },
];

export const TEXTURES = [
  { id: "none", label: "None" }, { id: "paper", label: "Paper" }, { id: "linen", label: "Linen" },
  { id: "dots", label: "Dots" }, { id: "stripes", label: "Fine stripes" },
];


// Default wording of every small label. Each one can be reworded per invitation.
export const LABELS: Record<string, { label: string; text: L }> = {
  open: { label: "Opening hint", text: l("Tap to open", "اضغط للفتح") },
  maps: { label: "Map button", text: l("Open in Maps", "افتح الخريطة") },
  days: { label: "Countdown: days", text: l("Days", "يوم") },
  hours: { label: "Countdown: hours", text: l("Hours", "ساعة") },
  minutes: { label: "Countdown: minutes", text: l("Minutes", "دقيقة") },
  seconds: { label: "Countdown: seconds", text: l("Seconds", "ثانية") },
  started: { label: "After the countdown ends", text: l("The day is here", "حان الموعد") },
  google: { label: "Google Calendar button", text: l("Google Calendar", "تقويم Google") },
  phone: { label: "Phone calendar button", text: l("Phone calendar", "تقويم الهاتف") },
  copy: { label: "Copy button", text: l("Copy", "نسخ") },
  copied: { label: "After copying", text: l("Copied", "تم النسخ") },
  whatsapp: { label: "WhatsApp button", text: l("Message on WhatsApp", "راسلنا على واتساب") },
  call: { label: "Call button", text: l("Call", "اتصال") },
  watch: { label: "Watch button", text: l("Watch live", "شاهد البث المباشر") },
  more: { label: "Link button", text: l("Open", "افتح") },
  table: { label: "Table", text: l("Table", "الطاولة") },
  dear: { label: "Word before a guest's name", text: l("Dear", "إلى") },
  rsvpYes: { label: "RSVP: yes", text: l("Joyfully accept", "سأحضر بكل سرور") },
  rsvpNo: { label: "RSVP: no", text: l("Regretfully decline", "أعتذر عن الحضور") },
  rsvpName: { label: "RSVP: name", text: l("Your name", "الاسم") },
  rsvpCount: { label: "RSVP: number of people", text: l("Number of guests", "عدد الحضور") },
  rsvpNote: { label: "RSVP: message", text: l("A message for the hosts (optional)", "رسالة لأصحاب الدعوة (اختياري)") },
  rsvpSend: { label: "RSVP: send button", text: l("Send my reply", "إرسال الرد") },
  rsvpThanks: { label: "RSVP: thank you", text: l("Thank you. Your reply is saved.", "شكراً لكم، تم حفظ ردكم.") },
  rsvpChange: { label: "RSVP: change reply", text: l("Change my reply", "تعديل الرد") },
  rsvpBy: { label: "RSVP: reply by", text: l("Kindly reply by", "يرجى الرد حتى") },
  rsvpClosed: { label: "RSVP: closed", text: l("Replies are now closed", "انتهى موعد الرد") },
  rsvpSeats: { label: "RSVP: seats reserved", text: l("Seats reserved for you", "المقاعد المحجوزة لكم") },
  rsvpError: { label: "RSVP: error", text: l("We could not save your reply. Please try again.", "تعذّر حفظ الرد، يرجى المحاولة مرة أخرى.") },
};

const BASE_PALETTES: { id: string; label: string; colors: Palette }[] = [
  { id: "ivory-gold", label: "Ivory and gold", colors: { bg: "#F8F3EA", surface: "#FFFDF8", ink: "#2E2A24", accent: "#A98A4F", accent2: "#E8DCC2" } },
  { id: "champagne", label: "Champagne", colors: { bg: "#F3EADC", surface: "#FFFAF2", ink: "#3A3026", accent: "#A3834C", accent2: "#E4D3B5" } },
  { id: "blush-gold", label: "Blush and gold", colors: { bg: "#F9EEEC", surface: "#FFFBF9", ink: "#3D2C2C", accent: "#B08B58", accent2: "#F0D9D6" } },
  { id: "black-tie", label: "Black tie", colors: { bg: "#131114", surface: "#1D1A1E", ink: "#F3EBDC", accent: "#C9A86A", accent2: "#4A4034" } },
  { id: "emerald-gold", label: "Emerald and gold", colors: { bg: "#0F2B25", surface: "#153A32", ink: "#F2EBDB", accent: "#CDAE70", accent2: "#2C5A4E" } },
  { id: "midnight-gold", label: "Midnight and gold", colors: { bg: "#111A2E", surface: "#18233C", ink: "#F0EADC", accent: "#C9AA6E", accent2: "#33415F" } },
  { id: "aubergine-gold", label: "Aubergine", colors: { bg: "#2A1731", surface: "#351F3D", ink: "#F5E9E6", accent: "#D3A68F", accent2: "#573A60" } },
  { id: "lilac-dream", label: "Lilac dream", colors: { bg: "#F6F0FA", surface: "#FFFCFF", ink: "#3A2D4A", accent: "#8467A8", accent2: "#D9C4EC" } },
  { id: "baby-pink", label: "Baby pink", colors: { bg: "#FCEFF3", surface: "#FFFAFC", ink: "#4A2E3B", accent: "#C0708F", accent2: "#F6CFDC" } },
  { id: "soft-purple", label: "Soft purple", colors: { bg: "#EFE7F6", surface: "#FBF7FF", ink: "#33264A", accent: "#6C4C9A", accent2: "#CDB6E6" } },
  { id: "beige-blush", label: "Beige & blush", colors: { bg: "#F7EEE3", surface: "#FFFAF5", ink: "#43362B", accent: "#B47F7C", accent2: "#F0D3CC" } },
  { id: "lilac-pink", label: "Lilac & pink", colors: { bg: "#F8EFF6", surface: "#FFFBFE", ink: "#40304D", accent: "#A06AA8", accent2: "#F3C9DC" } },
  { id: "plum-beige", label: "Plum & beige", colors: { bg: "#F5EDE2", surface: "#FFFBF5", ink: "#3C2A45", accent: "#6F4A7E", accent2: "#DCC7E2" } },
  { id: "pearl-sage", label: "Pearl & sage", colors: { bg: "#FBF7EF", surface: "#FFFDF8", ink: "#35302A", accent: "#6F7F68", accent2: "#D9C7A8" } },
  { id: "pearl-blush", label: "Pearl & blush", colors: { bg: "#FBF3EE", surface: "#FFFBF8", ink: "#3A302C", accent: "#A47F76", accent2: "#E9D3C8" } },
  { id: "pearl-mist", label: "Pearl & mist", colors: { bg: "#F5F5F1", surface: "#FFFFFD", ink: "#2F3336", accent: "#73858C", accent2: "#D5D2C7" } },
  { id: "pearl-sand", label: "Pearl & sand", colors: { bg: "#F7F0E5", surface: "#FFFBF4", ink: "#3A3128", accent: "#8E7654", accent2: "#E2D2B8" } },
  { id: "ivory-sage", label: "Ivory & sage", colors: { bg: "#FAF6EE", surface: "#FFFDF8", ink: "#3B3A2E", accent: "#6F8456", accent2: "#C9A25E" } },
  { id: "emerald-gold", label: "Emerald & gold", colors: { bg: "#0F3B33", surface: "#154A40", ink: "#F6EFDD", accent: "#D9B662", accent2: "#8FBFA6" } },
  { id: "midnight-gold", label: "Midnight & gold", colors: { bg: "#111A33", surface: "#1A2547", ink: "#F3EEDF", accent: "#DDBB6C", accent2: "#8DA2D6" } },
  { id: "burgundy-gold", label: "Burgundy & gold", colors: { bg: "#4A1420", surface: "#5A1C2A", ink: "#F9EEDF", accent: "#E0BC73", accent2: "#E3A6A0" } },
  { id: "blush-rose", label: "Blush & rose", colors: { bg: "#FBF0EC", surface: "#FFF9F6", ink: "#4C2F32", accent: "#B4606B", accent2: "#D6A77F" } },
  { id: "dusty-blue", label: "Dusty blue", colors: { bg: "#EEF2F5", surface: "#FAFCFD", ink: "#27384A", accent: "#4F7290", accent2: "#B69A6A" } },
  { id: "sand-terracotta", label: "Sand & terracotta", colors: { bg: "#F6EDE1", surface: "#FDF8F1", ink: "#44302A", accent: "#B4583A", accent2: "#5F7A68" } },
  { id: "lavender", label: "Lavender", colors: { bg: "#F4F0F8", surface: "#FCFAFE", ink: "#372E4A", accent: "#7A5EA8", accent2: "#C4A25A" } },
  { id: "noir", label: "Black & white", colors: { bg: "#FFFFFF", surface: "#F6F6F4", ink: "#161616", accent: "#161616", accent2: "#8A8A84" } },
  { id: "mocha", label: "Mocha & cream", colors: { bg: "#F3EADF", surface: "#FBF6EF", ink: "#3E2C23", accent: "#8A6248", accent2: "#B8A07E" } },
  { id: "olive", label: "Olive & taupe", colors: { bg: "#EFECE1", surface: "#F9F7EF", ink: "#33352A", accent: "#5E6B3C", accent2: "#A08D72" } },
  { id: "rust", label: "Rust & cream", colors: { bg: "#F8EFE4", surface: "#FFFAF3", ink: "#42261C", accent: "#A5472A", accent2: "#D09A4E" } },
  { id: "teal-copper", label: "Teal & copper", colors: { bg: "#0E3A40", surface: "#14494F", ink: "#F2EDE3", accent: "#D99A6C", accent2: "#7FC1BC" } },
  { id: "royal-purple", label: "Royal purple", colors: { bg: "#2C1B47", surface: "#3A2659", ink: "#F4EDF8", accent: "#E0BE78", accent2: "#B59BE0" } },
  { id: "rose-gold", label: "Rose gold", colors: { bg: "#FAEFEA", surface: "#FFFAF7", ink: "#46302C", accent: "#B06F5F", accent2: "#D9B6A0" } },
  { id: "silver-sky", label: "Silver & sky", colors: { bg: "#F1F5F9", surface: "#FFFFFF", ink: "#26323F", accent: "#5A7FA6", accent2: "#9BA7B4" } },
  { id: "charcoal-gold", label: "Charcoal & gold", colors: { bg: "#1D1D1F", surface: "#2A2A2D", ink: "#F3EFE6", accent: "#D8B868", accent2: "#A8A49A" } },
  { id: "celebration", label: "Bright celebration", colors: { bg: "#FFF7E6", surface: "#FFFFFF", ink: "#2F2A4A", accent: "#D1416A", accent2: "#1E9C96" } },
];

const BASE_FONTS = [
  { id: "engraved", label: "Engraved", sample: "Cormorant SC + Amiri", headEn: "Cormorant SC", bodyEn: "Cormorant Garamond", headAr: "Amiri", bodyAr: "Amiri" },
  { id: "couture", label: "Couture", sample: "Italiana + Amiri", headEn: "Italiana", bodyEn: "Jost", headAr: "Amiri", bodyAr: "Amiri" },
  { id: "editorial", label: "Editorial", sample: "Bodoni Moda + El Messiri", headEn: "Bodoni Moda", bodyEn: "EB Garamond", headAr: "El Messiri", bodyAr: "Amiri" },
  { id: "romantic", label: "Romantic", sample: "Cormorant + Amiri", headEn: "Cormorant Garamond", bodyEn: "Cormorant Garamond", headAr: "Amiri", bodyAr: "Amiri" },
  { id: "calligraphy", label: "Calligraphy", sample: "Great Vibes + Aref Ruqaa", headEn: "Great Vibes", bodyEn: "Lora", headAr: "Aref Ruqaa", bodyAr: "Noto Naskh Arabic" },
  { id: "royal", label: "Royal", sample: "Cinzel + El Messiri", headEn: "Cinzel", bodyEn: "EB Garamond", headAr: "El Messiri", bodyAr: "Almarai" },
  { id: "kufi", label: "Kufi", sample: "Marcellus + Reem Kufi", headEn: "Marcellus", bodyEn: "Jost", headAr: "Reem Kufi", bodyAr: "Tajawal" },
  { id: "modern", label: "Modern", sample: "Jost + Tajawal", headEn: "Jost", bodyEn: "Jost", headAr: "Tajawal", bodyAr: "Tajawal" },
  { id: "formal", label: "Formal script", sample: "Pinyon Script + Katibeh", headEn: "Pinyon Script", bodyEn: "Cormorant Garamond", headAr: "Katibeh", bodyAr: "Amiri" },
  { id: "flowing", label: "Flowing", sample: "Allura + Mirza", headEn: "Allura", bodyEn: "Lora", headAr: "Mirza", bodyAr: "Mirza" },
  { id: "brush", label: "Brush", sample: "Alex Brush + Lemonada", headEn: "Alex Brush", bodyEn: "Lora", headAr: "Lemonada", bodyAr: "Almarai" },
  { id: "editorial", label: "Editorial", sample: "Playfair + Scheherazade", headEn: "Playfair Display", bodyEn: "Source Serif 4", headAr: "Scheherazade New", bodyAr: "Noto Naskh Arabic" },
  { id: "bold", label: "Bold display", sample: "Bebas Neue + Rakkas", headEn: "Bebas Neue", bodyEn: "Jost", headAr: "Rakkas", bodyAr: "Cairo" },
  { id: "clean", label: "Clean", sample: "Cairo", headEn: "Cairo", bodyEn: "Cairo", headAr: "Cairo", bodyAr: "Cairo" },
  { id: "playful", label: "Playful", sample: "Fredoka + Baloo", headEn: "Fredoka", bodyEn: "Fredoka", headAr: "Baloo Bhaijaan 2", bodyAr: "Baloo Bhaijaan 2" },
];



export const FONTS = [
  ...BASE_FONTS.filter((f, i, all) => all.findIndex((x) => x.id === f.id) === i).map((f) => ({ ...f, group: FONT_GROUP_OF[f.id] ?? "Classic serif", script: f.id === "calligraphy" })),
  ...MORE_FONTS,
];

export const MOTIFS = [
  { id: "none", label: "None" }, { id: "rings", label: "Rings" },
  { id: "olive", label: "Olive branch" }, { id: "star", label: "Star" }, { id: "heart", label: "Heart" },
  { id: "balloons", label: "Balloons" }, { id: "cap", label: "Graduation cap" }, { id: "mandala", label: "Henna mandala" },
];

export const PALETTES = [
  ...BASE_PALETTES.filter((p, i, all) => all.findIndex((x) => x.id === p.id) === i).map((p) => ({ ...p, group: PALETTE_GROUP_OF[p.id] ?? "Beige and neutral" })),
  ...MORE_PALETTES,
];

export const DECOR_GROUPS = ["Roses", "Peonies and camellias", "Lilies and irises", "Spring flowers", "Garden and climbing", "Bouquets", "Classic and luxe", "Drawn flowers", "Greenery", "Not flowers"];

// nat: main, light, leaf or line, center or detail. Used for "Natural colors".
const FINE: [string, string, string][] = [
  ["fa-roses-blush", "Blush rose spray", "Roses"], ["fa-rose-blush", "Blush rose", "Roses"], ["fa-rose-english", "English rose", "Roses"],
  ["fa-rose-agatha", "Agatha rose", "Roses"], ["fa-rose-garden", "Garden rose", "Roses"], ["fa-roses-deep", "Deep rose spray", "Roses"],
  ["fa-rose-deep", "Plum roses", "Roses"], ["fa-rose-china", "China rose", "Roses"], ["fa-rose-pompon", "Moss roses", "Roses"],
  ["fa-rose-white", "White briar rose", "Roses"], ["fa-rose-cabbage", "Cabbage rose", "Roses"], ["fa-rose-moss", "Moss rose", "Roses"],
  ["fa-rose-provence", "Provence rose", "Roses"], ["fa-rose-pale", "Pale pink rose", "Roses"], ["fa-rose-coral", "Coral rose", "Roses"],
  ["fa-rose-yellow", "Yellow rose", "Roses"], ["fa-rose-tea", "White tea rose", "Roses"], ["fa-rose-briar", "Wild rose", "Roses"],
  ["fa-rose-china2", "Small pink roses", "Roses"], ["fa-camellias", "Camellia pair", "Peonies and camellias"], ["fa-camellia-white", "White camellia", "Peonies and camellias"],
  ["fa-camellia-pink", "Pink camellia", "Peonies and camellias"], ["fa-peony-white", "White peony", "Peonies and camellias"], ["fa-peony-pink", "Pink peony", "Peonies and camellias"],
  ["fa-peony-red", "Crimson peony", "Peonies and camellias"], ["fa-peony-fern", "Fern leaf peony", "Peonies and camellias"], ["fa-camellia-rose", "Rose camellia", "Peonies and camellias"],
  ["fa-camellia-cream", "Cream camellia", "Peonies and camellias"], ["fa-iris", "White iris", "Lilies and irises"], ["fa-lily", "Pink lily", "Lilies and irises"],
  ["fa-lily-water", "Blue water lily", "Lilies and irises"], ["fa-amaryllis", "Pink amaryllis", "Lilies and irises"], ["fa-iris-blue", "Blue iris", "Lilies and irises"],
  ["fa-iris-spanish", "Spanish iris", "Lilies and irises"], ["fa-iris-pale", "Pale iris", "Lilies and irises"], ["fa-tulip", "Striped tulip", "Spring flowers"],
  ["fa-hyacinth-pink", "Pink hyacinth", "Spring flowers"], ["fa-hyacinth-blue", "Blue hyacinth", "Spring flowers"], ["fa-narcissus", "Paperwhite narcissus", "Spring flowers"],
  ["fa-daffodil", "Pale daffodil", "Spring flowers"], ["fa-anemone", "Anemones", "Spring flowers"], ["fa-magnolia-tulip", "Tulip magnolia", "Spring flowers"],
  ["fa-primrose", "Lilac primrose", "Spring flowers"], ["fa-magnolia", "White magnolia", "Garden and climbing"], ["fa-lilac", "Lilac", "Garden and climbing"],
  ["fa-hydrangea", "Hydrangea", "Garden and climbing"], ["fa-sweet-pea", "Sweet peas", "Garden and climbing"], ["fa-sweet-pea-pink", "Pink sweet pea", "Garden and climbing"],
  ["fa-jasmine", "Jasmine", "Garden and climbing"], ["fa-honeysuckle", "Honeysuckle", "Garden and climbing"], ["fa-clematis", "Clematis", "Garden and climbing"],
  ["fa-morning-glory", "Morning glory", "Garden and climbing"], ["fa-passion-flower", "Passion flower", "Garden and climbing"], ["fa-hibiscus", "Pale hibiscus", "Garden and climbing"],
  ["fa-aster", "China aster", "Garden and climbing"], ["fa-pelargonium", "Pink pelargonium", "Garden and climbing"], ["fa-red-vine", "Scarlet vine", "Garden and climbing"],
  ["fa-bouquet", "Poppy bouquet", "Bouquets"], ["fa-bouquet-red", "Red bouquet", "Bouquets"], ["fa-bouquet-spring", "Spring bouquet", "Bouquets"],
  ["fa-bouquet-roses", "Rose bouquet", "Bouquets"], ["fa-bouquet-rose-anemone", "Rose and anemone", "Bouquets"], ["fa-bouquet-pansy", "Pansy bouquet", "Bouquets"],
  ["fa-bouquet-carnation", "Carnation bouquet", "Bouquets"],
];

export const DECORS: { id: string; label: string; group: string; nat: string[]; upright?: boolean; fine?: boolean }[] = [
  ...FINE.map(([id, label, group]) => ({ id, label, group, nat: ["#e7c7cf", "#fbeef0", "#8fa487", "#b49a60"], fine: true })),
  { id: "flourish", label: "Calligraphy flourish", group: "Classic and luxe", nat: ["#d9c7a0", "#f4ecd9", "#b9a26f", "#a98f58"] },
  { id: "filigree", label: "Fine filigree", group: "Classic and luxe", nat: ["#d9c7a0", "#f4ecd9", "#b9a26f", "#a98f58"] },
  { id: "laurel", label: "Laurel wreath", group: "Classic and luxe", nat: ["#d9c7a0", "#f1ead7", "#93a07c", "#b49a60"] },
  { id: "damask", label: "Damask", group: "Classic and luxe", nat: ["#d8c4b6", "#f4ebe4", "#c3ad9c", "#b39a86"] },
  { id: "chandelier", label: "Crystal chandelier", group: "Classic and luxe", nat: ["#cdbfa6", "#fffaf0", "#b9a26f", "#a98f58"], upright: true },
  { id: "swans", label: "Swans", group: "Classic and luxe", nat: ["#d9cfc4", "#fffdf9", "#c3b5a4", "#a98f58"], upright: true },
  { id: "rings", label: "Diamond rings", group: "Classic and luxe", nat: ["#c9d4e2", "#f6fafe", "#b9a26f", "#b49a60"], upright: true },
  { id: "marble", label: "Marble veins", group: "Classic and luxe", nat: ["#d3ccc6", "#efeae5", "#c4bbb3", "#b39d78"] },
  { id: "foil", label: "Champagne foil", group: "Classic and luxe", nat: ["#e4d2ab", "#f5ead2", "#cdb684", "#b49a60"] },
  { id: "drape", label: "Silk drape", group: "Classic and luxe", nat: ["#e4c6d0", "#f7e6ea", "#d2a9b6", "#b98a9a"], upright: true },
  { id: "magnolia", label: "Magnolia", group: "Drawn flowers", nat: ["#e9d8cb", "#fffaf4", "#8a9e86", "#c9a65e"] },
  { id: "calla", label: "Calla lilies", group: "Drawn flowers", nat: ["#dfd9c4", "#fffdf6", "#7f9c78", "#dcae48"] },
  { id: "orchid", label: "Orchids", group: "Drawn flowers", nat: ["#d9a9d6", "#f6e4f4", "#8fa080", "#a0508f"] },
  { id: "ranunculus", label: "Ranunculus", group: "Drawn flowers", nat: ["#f3c3b4", "#fde8df", "#8ea487", "#b9a04f"] },
  { id: "pampas", label: "Pampas grass", group: "Greenery", nat: ["#dcc9ac", "#f3e8d6", "#b9a586", "#a68f6e"] },
  { id: "ginkgo", label: "Ginkgo leaves", group: "Greenery", nat: ["#e0c98a", "#f4e9c8", "#b8a56a", "#a98f58"] },
  { id: "blossom", label: "Soft blossoms", group: "Drawn flowers", nat: ["#f2bccb", "#fbe3e8", "#8fa487", "#d9a441"] },
  { id: "rose", label: "Roses", group: "Drawn flowers", nat: ["#e58aa2", "#f7c6d2", "#7f9a78", "#a8405f"] },
  { id: "peony", label: "Peonies", group: "Drawn flowers", nat: ["#f0a9bf", "#fbdbe4", "#8aa184", "#d8a24a"] },
  { id: "wildflower", label: "Wildflowers", group: "Drawn flowers", nat: ["#b9a2e0", "#f7e6ef", "#8ea67e", "#d9a03f"] },
  { id: "cherry", label: "Cherry blossom", group: "Drawn flowers", nat: ["#f4b6c8", "#fde4ea", "#8f9a7c", "#7a5148"] },
  { id: "tulip", label: "Tulips", group: "Drawn flowers", nat: ["#ee8fa8", "#fbc9d4", "#7fa07a", "#c95c78"], upright: false },
  { id: "lavender", label: "Lavender", group: "Drawn flowers", nat: ["#a78bd6", "#cdbaf0", "#8ba37f", "#7a5fb0"] },
  { id: "daisy", label: "Daisies", group: "Drawn flowers", nat: ["#f0e6c8", "#fffdf6", "#8fa883", "#e6b13c"] },
  { id: "jasmine", label: "Jasmine", group: "Drawn flowers", nat: ["#f3e4c9", "#fffdf8", "#7f9c78", "#dcae48"] },
  { id: "anemone", label: "Anemones", group: "Drawn flowers", nat: ["#e9dff2", "#fffafc", "#8ea487", "#34284a"] },
  { id: "eucalyptus", label: "Eucalyptus", group: "Greenery", nat: ["#c5d2bd", "#e4ebdd", "#8ea58a", "#6f8569"] },
  { id: "olive", label: "Olive branches", group: "Greenery", nat: ["#c5ccae", "#e7ead8", "#8a9a6c", "#5a6b45"] },
  { id: "fern", label: "Ferns", group: "Greenery", nat: ["#bcd0b0", "#e2ecd9", "#7c9c70", "#5c7a52"] },
  { id: "palm", label: "Palm leaves", group: "Greenery", nat: ["#bcd0b0", "#e2ecd9", "#6f9472", "#4f7355"] },
  { id: "ivy", label: "Ivy", group: "Greenery", nat: ["#bcd0b0", "#e2ecd9", "#6d9068", "#4f7050"] },
  { id: "bows", label: "Silk bows", group: "Not flowers", nat: ["#e7a9bd", "#f8dbe3", "#c98ba0", "#b56d86"] },
  { id: "butterflies", label: "Butterflies", group: "Not flowers", nat: ["#c3a4e8", "#f3c8dc", "#9a86b4", "#4a3a5c"], upright: true },
  { id: "pearls", label: "Pearls", group: "Not flowers", nat: ["#e0d3c2", "#fffaf2", "#c9b9a4", "#a8957c"] },
  { id: "hearts", label: "Hearts", group: "Not flowers", nat: ["#ec9db3", "#f9d3dd", "#c98ba0", "#c9607f"], upright: true },
  { id: "sparkles", label: "Stars and sparkle", group: "Not flowers", nat: ["#e0bb6a", "#f6e5b8", "#c9a24f", "#b8913f"] },
  { id: "balloons", label: "Balloons", group: "Not flowers", nat: ["#f0a8bf", "#fbd9e3", "#b9a6c9", "#b7a2e4"], upright: true },
  { id: "clouds", label: "Clouds", group: "Not flowers", nat: ["#cfe0f2", "#fbfdff", "#b4c8dc", "#e4bd6a"], upright: true },
  { id: "confetti", label: "Confetti", group: "Not flowers", nat: ["#ee9db5", "#f6d67d", "#b6a4e0", "#8ec6c0"] },
  { id: "swirls", label: "Ribbon swirls", group: "Not flowers", nat: ["#c99ad0", "#efdcf2", "#c99ad0", "#9c6fb0"] },
  { id: "deco", label: "Art deco lines", group: "Not flowers", nat: ["#d8bc7c", "#f2e6c8", "#c4a35f", "#b08f49"] },
  { id: "watercolor", label: "Watercolor wash", group: "Not flowers", nat: ["#efb6cb", "#d9c6f0", "#c6d8c6", "#b18ee6"] },
  { id: "feathers", label: "Feathers", group: "Not flowers", nat: ["#dccdf0", "#f8f1fc", "#b5a3c9", "#8f7aa8"] },
  { id: "lace", label: "Lace", group: "Not flowers", nat: ["#e8dccb", "#fffaf3", "#d2c3ad", "#b39f85"] },
  { id: "shells", label: "Seashells", group: "Not flowers", nat: ["#eebfae", "#fdeee6", "#d9b09d", "#c58f7b"] },
];


const BASE_FRAMES = [
  { id: "none", label: "None" }, { id: "line", label: "Thin line" }, { id: "double", label: "Double" }, { id: "pearl", label: "Pearl dots" },
  { id: "stitch", label: "Stitched" }, { id: "ornate", label: "Ornate" }, { id: "plate", label: "Full card" }, { id: "card", label: "Paper card" }, { id: "oval", label: "Oval" },
];

export const FRAMES = [...BASE_FRAMES, ...MORE_FRAMES];

export const PAGE_TEXTURES = [
  { id: "none", label: "None" }, { id: "marble-white", label: "White marble" }, { id: "marble-beige", label: "Cream marble" }, { id: "marble-lilac", label: "Lilac marble" },
  { id: "marble-black", label: "Black marble" }, { id: "marble-noir", label: "Noir marble" }, { id: "cotton", label: "Cotton paper", tint: true }, { id: "cloud", label: "Soft cloud", tint: true }, { id: "linen", label: "Linen", tint: true },
  { id: "marble-tint", label: "Marble in my color", tint: true }, { id: "marble-rose", label: "Rose marble" }, { id: "knit", label: "Soft knit", tint: true }, { id: "canvas", label: "Canvas" }, { id: "weave", label: "Fine weave" },
  { id: "charcoal", label: "Charcoal cloth" }, { id: "stone-paper", label: "Stone paper" }, { id: "kraft", label: "Ribbed kraft" }, { id: "sand-paper", label: "Sand paper" }, { id: "brown-paper", label: "Brown paper" },
];


export const TEMPLATES = [
  { id: "lux-ivory", label: "Ivory and gold", palette: "ivory-gold", decor: "none", layout: "diag", tone: "natural", font: "engraved", frame: "plate", sectionStyle: "plain", bgStyle: "flat", dateStyle: "trio", effect: "none", monogram: true, pageTexture: "marble-white", foil: "gold" },
  { id: "lux-blush", label: "Blush rose", palette: "blush-gold", decor: "fa-roses-blush", layout: "diag", tone: "natural", font: "formal", frame: "none", sectionStyle: "cards", bgStyle: "flat", dateStyle: "trio", effect: "none", monogram: false, pageTexture: "cotton", foil: "gold" },
  { id: "lux-magnolia", label: "White magnolia", palette: "ivory-gold", decor: "fa-magnolia", layout: "one", tone: "natural", font: "couture", frame: "plate", sectionStyle: "plain", bgStyle: "flat", dateStyle: "trio", effect: "none", monogram: false, pageTexture: "marble-beige", foil: "gold" },
  { id: "lux-noir", label: "Black tie", palette: "black-tie", decor: "filigree", layout: "four", tone: "natural", font: "engraved", frame: "none", sectionStyle: "plain", bgStyle: "flat", dateStyle: "trio", effect: "none", monogram: true, pageTexture: "marble-black", foil: "gold" },
  { id: "lux-english", label: "English rose", palette: "lilac-dream", decor: "fa-rose-english", layout: "diag", tone: "natural", font: "calligraphy", frame: "none", sectionStyle: "cards", bgStyle: "flat", dateStyle: "trio", effect: "none", monogram: false, pageTexture: "cotton", foil: "none" },
  { id: "lux-camellia", label: "Camellia", palette: "ivory-gold", decor: "fa-camellias", layout: "one", tone: "natural", font: "editorial", frame: "plate", sectionStyle: "plain", bgStyle: "flat", dateStyle: "lines", effect: "none", monogram: false, pageTexture: "marble-white", foil: "none" },
  { id: "lux-emerald", label: "Emerald evening", palette: "emerald-gold", decor: "flourish", layout: "diag", tone: "natural", font: "couture", frame: "line", sectionStyle: "plain", bgStyle: "flat", dateStyle: "trio", effect: "none", monogram: false, pageTexture: "none", foil: "gold" },
  { id: "lux-deep", label: "Deep roses", palette: "champagne", decor: "fa-roses-deep", layout: "diag", tone: "natural", font: "formal", frame: "none", sectionStyle: "cards", bgStyle: "flat", dateStyle: "trio", effect: "none", monogram: false, pageTexture: "cotton", foil: "gold" },
  { id: "lux-iris", label: "White iris", palette: "ivory-gold", decor: "fa-iris", layout: "one", tone: "natural", font: "couture", frame: "none", sectionStyle: "plain", bgStyle: "flat", dateStyle: "lines", effect: "none", monogram: false, pageTexture: "cotton", foil: "none" },
  { id: "lux-midnight", label: "Midnight", palette: "midnight-gold", decor: "none", layout: "diag", tone: "natural", font: "engraved", frame: "double", sectionStyle: "plain", bgStyle: "flat", dateStyle: "trio", effect: "none", monogram: true, pageTexture: "linen", foil: "gold" },
  { id: "lux-bouquet", label: "Garden bouquet", palette: "champagne", decor: "fa-bouquet", layout: "crest", tone: "natural", font: "calligraphy", frame: "plate", sectionStyle: "plain", bgStyle: "flat", dateStyle: "lines", effect: "none", monogram: false, pageTexture: "marble-beige", foil: "none" },
  { id: "lux-lilac", label: "Lilac marble", palette: "lilac-dream", decor: "fa-rose-pompon", layout: "diag", tone: "natural", font: "formal", frame: "plate", sectionStyle: "plain", bgStyle: "flat", dateStyle: "trio", effect: "none", monogram: false, pageTexture: "marble-lilac", foil: "silver" },
  { id: "lux-aubergine", label: "Aubergine", palette: "aubergine-gold", decor: "none", layout: "diag", tone: "natural", font: "formal", frame: "ornate", sectionStyle: "plain", bgStyle: "flat", dateStyle: "trio", effect: "none", monogram: true, pageTexture: "linen", foil: "rose" },
  { id: "lux-lily", label: "Pink lily", palette: "baby-pink", decor: "fa-lily", layout: "one", tone: "natural", font: "editorial", frame: "none", sectionStyle: "cards", bgStyle: "flat", dateStyle: "trio", effect: "none", monogram: false, pageTexture: "cotton", foil: "rose" },
  { id: "ivory-filigree", label: "Ivory filigree", palette: "pearl-sand", decor: "filigree", layout: "four", tone: "natural", font: "formal", frame: "none", sectionStyle: "plain", bgStyle: "flat", dateStyle: "trio", effect: "none", monogram: true },
  { id: "white-magnolia", label: "White magnolia", palette: "beige-blush", decor: "magnolia", layout: "diag", tone: "natural", font: "romantic", frame: "line", sectionStyle: "cards", bgStyle: "wash", dateStyle: "trio", effect: "none", monogram: false },
  { id: "calla", label: "Calla elegance", palette: "pearl-sage", decor: "calla", layout: "diag", tone: "natural", font: "formal", frame: "none", sectionStyle: "plain", bgStyle: "glow", dateStyle: "lines", effect: "none", monogram: false },
  { id: "grand-ballroom", label: "Grand ballroom", palette: "plum-beige", decor: "chandelier", layout: "top", tone: "natural", font: "royal", frame: "ornate", sectionStyle: "cards", bgStyle: "flat", dateStyle: "trio", effect: "none", monogram: true },
  { id: "champagne", label: "Champagne foil", palette: "beige-blush", decor: "foil", layout: "diag", tone: "natural", font: "calligraphy", frame: "none", sectionStyle: "plain", bgStyle: "flat", dateStyle: "trio", effect: "gold", monogram: false },
  { id: "marble", label: "Marble and gold", palette: "pearl-mist", decor: "marble", layout: "diag", tone: "natural", font: "royal", frame: "card", sectionStyle: "cards", bgStyle: "flat", dateStyle: "trio", effect: "none", monogram: false },
  { id: "lilac-peony", label: "Lilac peonies", palette: "lilac-dream", decor: "peony", layout: "four", tone: "natural", font: "calligraphy", frame: "none", sectionStyle: "cards", bgStyle: "wash", dateStyle: "trio", effect: "petals" },
  { id: "blush-rose", label: "Blush roses", palette: "baby-pink", decor: "rose", layout: "diag", tone: "natural", font: "formal", frame: "line", sectionStyle: "cards", bgStyle: "glow", dateStyle: "trio", effect: "petals" },
  { id: "beige-pearl", label: "Beige pearls", palette: "beige-blush", decor: "pearls", layout: "top", tone: "natural", font: "romantic", frame: "card", sectionStyle: "plain", bgStyle: "wash", dateStyle: "trio", effect: "none" },
  { id: "butterfly", label: "Butterfly garden", palette: "lilac-pink", decor: "butterflies", layout: "scatter", tone: "natural", font: "calligraphy", frame: "none", sectionStyle: "bands", bgStyle: "wash", dateStyle: "lines", effect: "none" },
  { id: "silk-bow", label: "Silk bow", palette: "baby-pink", decor: "bows", layout: "top", tone: "natural", font: "romantic", frame: "stitch", sectionStyle: "cards", bgStyle: "flat", dateStyle: "trio", effect: "none" },
  { id: "cherry", label: "Cherry blossom", palette: "lilac-pink", decor: "cherry", layout: "diag", tone: "natural", font: "formal", frame: "none", sectionStyle: "cards", bgStyle: "glow", dateStyle: "trio", effect: "petals" },
  { id: "olive", label: "Olive and ivory", palette: "pearl-sage", decor: "olive", layout: "diag", tone: "natural", font: "romantic", frame: "line", sectionStyle: "plain", bgStyle: "flat", dateStyle: "lines", effect: "none" },
  { id: "jasmine", label: "Jasmine night", palette: "soft-purple", decor: "jasmine", layout: "wreath", tone: "natural", font: "romantic", frame: "none", sectionStyle: "cards", bgStyle: "wash", dateStyle: "lines", effect: "stars" },
  { id: "deco", label: "Plum deco", palette: "plum-beige", decor: "deco", layout: "four", tone: "palette", font: "royal", frame: "double", sectionStyle: "bands", bgStyle: "flat", dateStyle: "trio", effect: "none" },
  { id: "clouds", label: "Baby clouds", palette: "pearl-mist", decor: "clouds", layout: "top", tone: "natural", font: "modern", frame: "none", sectionStyle: "cards", bgStyle: "glow", dateStyle: "lines", effect: "none" },
  { id: "balloons", label: "Party balloons", palette: "baby-pink", decor: "balloons", layout: "top", tone: "natural", font: "modern", frame: "none", sectionStyle: "bands", bgStyle: "flat", dateStyle: "trio", effect: "confetti" },
  { id: "lavender", label: "Lavender fields", palette: "lilac-dream", decor: "lavender", layout: "bottom", tone: "natural", font: "formal", frame: "none", sectionStyle: "plain", bgStyle: "glow", dateStyle: "lines", effect: "none" },
  { id: "watercolor", label: "Watercolor", palette: "beige-blush", decor: "watercolor", layout: "four", tone: "natural", font: "calligraphy", frame: "oval", sectionStyle: "cards", bgStyle: "flat", dateStyle: "lines", effect: "none" },
  { id: "sparkle", label: "Evening sparkle", palette: "soft-purple", decor: "sparkles", layout: "scatter", tone: "natural", font: "royal", frame: "line", sectionStyle: "cards", bgStyle: "glow", dateStyle: "trio", effect: "gold" },
  { id: "lilac-garden", label: "Lilac garden", palette: "wisteria", decor: "fa-lilac", layout: "diag", tone: "natural", font: "parisienne", frame: "none", sectionStyle: "glass", bgStyle: "aurora", dateStyle: "calendar", effect: "lilac-petals", monogram: false, pageTexture: "cotton", foil: "lilac", heroAnim: "stagger", decorMotion: "sway", headingStyle: "short", buttonStyle: "soft", dividerStyle: "pearls", opening: "swing", openingMark: "flower" },
  { id: "iris-mist", label: "Iris mist", palette: "iris-mist", decor: "fa-iris-blue", layout: "one-r", tone: "natural", font: "prata", frame: "line", sectionStyle: "outline", bgStyle: "wash", dateStyle: "ring", effect: "none", monogram: false, pageTexture: "marble-tint", foil: "silver", heroAnim: "fade", headingStyle: "flank", buttonStyle: "outline", dividerStyle: "short", opening: "veil", openingMark: "names" },
  { id: "peony-silk", label: "Peony silk", palette: "peony-pink", decor: "fa-peony-pink", layout: "diag", tone: "natural", font: "allura", frame: "none", sectionStyle: "paper", bgStyle: "glow", dateStyle: "trio", effect: "rose-petals", monogram: false, pageTexture: "cotton", foil: "rose", heroAnim: "rise", decorMotion: "breathe", headingStyle: "italic", buttonStyle: "solid", dividerStyle: "diamonds", opening: "petals", openingMark: "flower" },
  { id: "cabbage-rose", label: "Cabbage rose", palette: "rosewater", decor: "fa-rose-cabbage", layout: "anti", tone: "natural", font: "formal", frame: "plate", sectionStyle: "plain", bgStyle: "flat", dateStyle: "trio", effect: "none", monogram: false, pageTexture: "marble-rose", foil: "gold", heroAnim: "blur", headingStyle: "short", buttonStyle: "double", dividerStyle: "art", opening: "book", openingMark: "monogram" },
  { id: "moss-rose", label: "Moss rose", palette: "blush-grey", decor: "fa-rose-moss", layout: "one", tone: "natural", font: "gilda", frame: "none", sectionStyle: "ruled", bgStyle: "vignette", dateStyle: "formal", effect: "none", monogram: false, pageTexture: "cotton", foil: "none", heroAnim: "fade", headingStyle: "caps", buttonStyle: "underline", dividerStyle: "line", opening: "lift", openingMark: "names" },
  { id: "cream-camellia", label: "Cream camellia", palette: "almond", decor: "fa-camellia-cream", layout: "diag", tone: "natural", font: "caslon", frame: "line", sectionStyle: "plain", bgStyle: "flat", dateStyle: "stacked", effect: "none", monogram: false, pageTexture: "canvas", foil: "champagne", heroAnim: "stagger", headingStyle: "over", buttonStyle: "outline", dividerStyle: "diamond", opening: "doors" },
  { id: "white-narcissus", label: "White narcissus", palette: "mint-cream", decor: "fa-narcissus", layout: "left", tone: "natural", font: "tenor", frame: "none", sectionStyle: "tinted", bgStyle: "foot", dateStyle: "lines", effect: "blossoms", monogram: false, pageTexture: "cotton", foil: "none", heroAnim: "rise", headingStyle: "dot", buttonStyle: "soft", dividerStyle: "dots", opening: "iris", openingMark: "names" },
  { id: "hyacinth-blue", label: "Blue hyacinth", palette: "powder-blue", decor: "fa-hyacinth-blue", layout: "right", tone: "natural", font: "spectral", frame: "soft", sectionStyle: "outline", bgStyle: "sunrise", dateStyle: "leaf", effect: "butterflies", monogram: false, pageTexture: "cloud", foil: "sapphire", heroAnim: "float", decorMotion: "float", headingStyle: "underline", buttonStyle: "soft", dividerStyle: "wave", opening: "slide-l", openingMark: "seal" },
  { id: "striped-tulip", label: "Striped tulip", palette: "mauve-silk", decor: "fa-tulip", layout: "one-br", tone: "natural", font: "fraunces", frame: "none", sectionStyle: "offset", bgStyle: "flat", dateStyle: "big", effect: "none", monogram: false, pageTexture: "weave", foil: "none", heroAnim: "zoom", headingStyle: "box", buttonStyle: "accent", dividerStyle: "none", opening: "roll", openingMark: "names", decorFilter: "soft" },
  { id: "hydrangea-haze", label: "Hydrangea haze", palette: "sakura", decor: "fa-hydrangea", layout: "bottom", tone: "natural", font: "windsong", frame: "none", sectionStyle: "glass", bgStyle: "mesh", dateStyle: "calendar", effect: "petals", monogram: false, pageTexture: "cloud", foil: "pink", heroAnim: "ink", decorMotion: "grow", headingStyle: "plain", buttonStyle: "gradient", dividerStyle: "pearl", opening: "mist", openingMark: "flower" },
  { id: "aster-evening", label: "Aster evening", palette: "lavender-haze", decor: "fa-aster", layout: "diag", tone: "natural", font: "forum", frame: "double", sectionStyle: "cards", bgStyle: "corners", dateStyle: "ring", effect: "fireflies", monogram: false, pageTexture: "knit", foil: "lilac", heroAnim: "glow", headingStyle: "flank", buttonStyle: "outline", dividerStyle: "ring", opening: "corners", openingMark: "monogram" },
  { id: "sweet-pea", label: "Sweet pea", palette: "peach-blossom", decor: "fa-sweet-pea-pink", layout: "three", tone: "natural", font: "alex-brush", frame: "none", sectionStyle: "pill", bgStyle: "wash", dateStyle: "dots", effect: "none", monogram: false, pageTexture: "cotton", foil: "none", heroAnim: "stagger", decorMotion: "sway", headingStyle: "tag", buttonStyle: "soft", dividerStyle: "dots", opening: "blinds", openingMark: "names" },
  { id: "passion-garden", label: "Passion flower", palette: "sage-mist", decor: "fa-passion-flower", layout: "anti", tone: "natural", font: "playfair", frame: "none", sectionStyle: "stitch", bgStyle: "wash", dateStyle: "lines", effect: "leaves", monogram: false, pageTexture: "cotton", foil: "none", heroAnim: "rise", headingStyle: "short", buttonStyle: "outline", dividerStyle: "art", opening: "fold", openingMark: "flower" },
  { id: "pansy-bouquet", label: "Pansy bouquet", palette: "vanilla", decor: "fa-bouquet-pansy", layout: "one", tone: "natural", font: "corinthia", frame: "none", sectionStyle: "plain", bgStyle: "flat", dateStyle: "ribbon", effect: "none", monogram: false, pageTexture: "sand-paper", foil: "none", heroAnim: "fade", headingStyle: "short", buttonStyle: "soft", dividerStyle: "art", opening: "envelope", decorFilter: "vintage" },
  { id: "rose-anemone", label: "Rose and anemone", palette: "powder-rose", decor: "fa-bouquet-rose-anemone", layout: "diag", tone: "natural", font: "pinyon", frame: "gilt", sectionStyle: "cards", bgStyle: "vignette", dateStyle: "trio", effect: "none", monogram: false, pageTexture: "marble-white", foil: "gold", heroAnim: "spread", headingStyle: "short", buttonStyle: "solid", dividerStyle: "diamonds", opening: "ribbon", openingMark: "bow" },
  { id: "spring-bouquet", label: "Spring bouquet", palette: "pistachio", decor: "fa-bouquet-spring", layout: "diag", tone: "natural", font: "sacramento", frame: "none", sectionStyle: "paper", bgStyle: "sunrise", dateStyle: "calendar", effect: "butterflies", monogram: false, pageTexture: "cotton", foil: "none", heroAnim: "float", decorMotion: "sway", headingStyle: "italic", buttonStyle: "soft", dividerStyle: "wave", opening: "drop", openingMark: "flower" },
  { id: "water-lily", label: "Water lily", palette: "glacier", decor: "fa-lily-water", layout: "bottom", tone: "natural", font: "bellefair", frame: "none", sectionStyle: "glass", bgStyle: "drift", dateStyle: "stacked", effect: "bubbles", monogram: false, pageTexture: "marble-tint", foil: "platinum", heroAnim: "float", decorMotion: "float", headingStyle: "caps", buttonStyle: "outline", dividerStyle: "fade", opening: "ring", openingMark: "names" },
  { id: "pencil-rose", label: "Pencil rose", palette: "bone", decor: "fa-rose-provence", layout: "one-r", tone: "natural", font: "poiret", frame: "corners", sectionStyle: "ruled", bgStyle: "flat", dateStyle: "dots", effect: "none", monogram: false, pageTexture: "stone-paper", foil: "none", heroAnim: "fade", headingStyle: "caps", buttonStyle: "square", dividerStyle: "line", opening: "zoom", openingMark: "names", decorFilter: "pencil" },
  { id: "sepia-keepsake", label: "Sepia keepsake", palette: "latte", decor: "fa-peony-fern", layout: "diag", tone: "natural", font: "petit", frame: "double", sectionStyle: "double", bgStyle: "vignette", dateStyle: "formal", effect: "none", monogram: false, pageTexture: "kraft", foil: "bronze", heroAnim: "blur", headingStyle: "short", buttonStyle: "double", dividerStyle: "double", opening: "seal", decorFilter: "sepia" },
  { id: "velvet-plum", label: "Velvet plum", palette: "velvet-plum", decor: "filigree", layout: "four", tone: "natural", font: "cinzel-deco", frame: "gilt", sectionStyle: "plain", bgStyle: "flat", dateStyle: "trio", effect: "gold", monogram: true, pageTexture: "none", foil: "lilac", heroAnim: "shine", headingStyle: "flank", buttonStyle: "outline", dividerStyle: "diamonds", opening: "curtain-up", openingMark: "monogram", monogramStyle: "diamond" },
  { id: "midnight-lilac", label: "Midnight lilac", palette: "midnight-lilac", decor: "flourish", layout: "diag", tone: "natural", font: "forum", frame: "line", sectionStyle: "outline", bgStyle: "glow", dateStyle: "ring", effect: "stars", monogram: false, pageTexture: "none", foil: "lilac", heroAnim: "glow", headingStyle: "short", buttonStyle: "outline", dividerStyle: "pearl", opening: "flip", openingMark: "names" },
  { id: "onyx-rose", label: "Onyx rose", palette: "onyx-rose", decor: "laurel", layout: "crest", tone: "natural", font: "dm-serif", frame: "none", sectionStyle: "plain", bgStyle: "flat", dateStyle: "big", effect: "silver", monogram: false, pageTexture: "charcoal", foil: "pink", heroAnim: "stagger", headingStyle: "caps", buttonStyle: "outline", dividerStyle: "short", opening: "diagonal", openingMark: "monogram" },
  { id: "arabic-naskh", label: "Arabic classic", palette: "cashmere", decor: "fa-roses-blush", layout: "diag", tone: "natural", font: "ar-naskh", frame: "plate", sectionStyle: "plain", bgStyle: "flat", dateStyle: "trio", effect: "none", monogram: false, pageTexture: "marble-beige", foil: "gold", heroAnim: "fade", headingStyle: "short", buttonStyle: "solid", dividerStyle: "diamonds", opening: "doors", openingMark: "names" },
  { id: "arabic-ruqaa", label: "Arabic script", palette: "amethyst", decor: "fa-primrose", layout: "anti", tone: "natural", font: "ar-ruqaa", frame: "none", sectionStyle: "cards", bgStyle: "aurora", dateStyle: "ring", effect: "sparkles", monogram: false, pageTexture: "cotton", foil: "lilac", heroAnim: "rise", headingStyle: "flank", buttonStyle: "soft", dividerStyle: "pearls", opening: "swing", openingMark: "flower" },
];

// Older invitations have no decor fields, so their old look is the default.
export const decorOf = (d: Design) => ({
  id: d.decor ?? (d.theme === "botanical" || d.theme === "garden" ? "blossom" : "none"),
  layout: d.decorLayout ?? (d.theme === "garden" ? "four" : "diag"),
  size: d.decorSize ?? 100, opacity: d.decorOpacity ?? 100, tone: d.decorTone ?? "palette", color: d.decorColor ?? "", image: d.decorImage ?? "",
});

const ROTATE = ["peony", "rose", "blossom", "cherry", "jasmine", "anemone"];
export function eventDecor(id: string, index = 0) {
  const has = (...w: string[]) => w.some((x) => id.includes(x));
  if (has("baby", "gender")) return "clouds";
  if (has("birthday", "kids")) return "balloons";
  if (has("graduat", "gala")) return "sparkles";
  if (has("memorial", "condol")) return "olive";
  if (has("eid", "ramadan")) return "jasmine";
  if (has("bridal", "shower")) return "bows";
  if (has("corporate", "conference", "retire")) return "deco";
  if (has("henna")) return "lavender";
  return ROTATE[index % ROTATE.length];
}

export const BLOCKS: Record<BlockType, { label: string; hint: string; title: L; variants?: { id: string; label: string }[] }> = {
  hero: { label: "Main screen", hint: "Names, date and opening look", title: l("", ""), variants: [
    { id: "ornament", label: "Ornament" }, { id: "photo", label: "Full photo" }, { id: "names", label: "Names only" } ] },
  blessing: { label: "Personal words", hint: "A short line, poem or greeting", title: l("", "") },
  hosts: { label: "Families / hosts", hint: "Who is inviting the guests", title: l("With the families of", "بحضور عائلتي") },
  countdown: { label: "Countdown", hint: "Live time until the event", title: l("Counting down", "العد التنازلي"), variants: [
    { id: "boxes", label: "Boxes" }, { id: "line", label: "One line" } ] },
  venue: { label: "Venue & map", hint: "Place, address and map", title: l("The venue", "المكان") },
  schedule: { label: "Schedule", hint: "Timeline of the day", title: l("Schedule", "برنامج الحفل"), variants: [
    { id: "timeline", label: "Timeline" }, { id: "cards", label: "Cards" } ] },
  dress: { label: "Dress code", hint: "Description and color circles", title: l("Dress code", "اللباس") },
  gallery: { label: "Photo gallery", hint: "Your client's photos", title: l("Moments", "لحظات") },
  note: { label: "Personal note", hint: "A message to the guests", title: l("A note from us", "كلمة منّا") },
  gifts: { label: "Gifts", hint: "Gift message and bank details", title: l("Gifts", "الهدايا") },
  faq: { label: "Questions", hint: "Answers guests may need", title: l("Good to know", "أسئلة شائعة") },
  calendar: { label: "Add to calendar", hint: "Google and phone calendar buttons", title: l("Save the date", "احفظ الموعد") },
  events: { label: "Program of events", hint: "Several events, or separate women's and men's halls", title: l("The celebrations", "المناسبات") },
  notice: { label: "Guest notes", hint: "No children, no phones, modest dress and similar", title: l("Kindly note", "يرجى الانتباه") },
  story: { label: "Our story", hint: "Milestones told in order", title: l("Our story", "قصتنا") },
  people: { label: "People", hint: "Wedding party, godparents, speakers", title: l("Our loved ones", "أحبّتنا") },
  menu: { label: "Menu", hint: "Food and drinks", title: l("Menu", "قائمة الطعام") },
  stay: { label: "Accommodation & travel", hint: "Hotels, transport, tips", title: l("Where to stay", "الإقامة") },
  video: { label: "Video", hint: "A YouTube video", title: l("Watch", "شاهد") },
  live: { label: "Livestream", hint: "For guests who cannot attend", title: l("Join us online", "تابعونا مباشرة") },
  contact: { label: "Contact", hint: "WhatsApp and call buttons", title: l("Questions?", "للاستفسار") },
  custom: { label: "Custom section", hint: "Your own title, text, image and button", title: l("", "") },
  rsvp: { label: "RSVP", hint: "Guests say if they are coming", title: l("Kindly reply", "تأكيد الحضور") },
  transport: { label: "Transport", hint: "Shuttles, buses and how to arrive", title: l("Getting there", "الوصول إلينا") },
  parking: { label: "Parking", hint: "Where guests can park", title: l("Parking", "مواقف السيارات") },
  family: { label: "Family", hint: "Parents and close family", title: l("Our families", "عائلتانا") },
  party: { label: "Wedding party", hint: "Bridesmaids, groomsmen, ushers", title: l("Our wedding party", "المقرّبون") },
  registry: { label: "Gift registry", hint: "Links to your gift lists", title: l("Gift registry", "قائمة الهدايا") },
  tips: { label: "Local tips", hint: "Restaurants, salons, what to know", title: l("Local tips", "نصائح محلية") },
  activities: { label: "Things to do", hint: "For guests who are travelling", title: l("Things to do", "أماكن للزيارة") },
  vendors: { label: "Our team", hint: "Thank your planner, florist and others", title: l("With thanks to", "شكر خاص") },
  speakers: { label: "Speakers", hint: "For conferences and talks", title: l("Speakers", "المتحدثون") },
  sponsors: { label: "Sponsors", hint: "Partners and supporters", title: l("Our sponsors", "الرعاة") },
  rules: { label: "House rules", hint: "Timing, photos, entry rules", title: l("Please remember", "تعليمات") },
  quote: { label: "Quote", hint: "A favorite line", title: l("", "") },
  poem: { label: "Poem", hint: "A verse of poetry, line by line", title: l("", "") },
  welcome: { label: "Welcome", hint: "A warm first message", title: l("Welcome", "أهلاً بكم") },
  thanks: { label: "Thank you", hint: "A word of thanks", title: l("Thank you", "شكراً لكم") },
  closing: { label: "Closing words", hint: "The last line of the page", title: l("", "") },
  letter: { label: "Letter", hint: "A longer message with a signature", title: l("A letter to you", "رسالة إليكم") },
  vows: { label: "Promises", hint: "Words to each other", title: l("Our promises", "وعدنا") },
  playlist: { label: "Playlist", hint: "A shared music link", title: l("Our playlist", "قائمة الأغاني"), },
  photoshare: { label: "Share your photos", hint: "An album link for guests", title: l("Share your photos", "شاركونا صوركم") },
  website: { label: "Website link", hint: "Any page you want to link", title: l("Learn more", "اعرف المزيد") },
  social: { label: "Social links", hint: "Instagram, TikTok and others", title: l("Follow along", "تابعونا") },
  donate: { label: "Donation", hint: "A cause guests can support", title: l("In lieu of gifts", "بدلاً من الهدايا") },
  survey: { label: "Survey", hint: "A link to your own form", title: l("Tell us", "شاركونا رأيكم") },
  banner: { label: "Photo banner", hint: "One large picture with a caption", title: l("", "") },
  spacer: { label: "Empty space", hint: "A gap between sections", title: l("", "") },
  line: { label: "Decorative line", hint: "An extra divider", title: l("", ""), variants: [{ id: "diamonds", label: "Three diamonds" }, { id: "pearls", label: "Pearl string" }, { id: "dots", label: "Three dots" }, { id: "wave", label: "Wave" }, { id: "ring", label: "Ring" }, { id: "fade", label: "Fading line" }] },
  hashtag: { label: "Hashtag", hint: "A tag for guests to use", title: l("Share the moment", "شاركونا اللحظة") },
  pass: { label: "Entry pass", hint: "Name, seats, table and QR on personal links", title: l("Your entry pass", "بطاقة الدخول") },
  datecard: { label: "Date card", hint: "The date again, in any style", title: l("Save the date", "احفظ الموعد"), variants: [{ id: "calendar", label: "Month calendar" }, { id: "leaf", label: "Calendar page" }, { id: "big", label: "Large date" }, { id: "dots", label: "Numbers with dots" }, { id: "ring", label: "Date in a ring" }, { id: "stacked", label: "Stacked lines" }, { id: "ribbon", label: "Ribbon band" }, { id: "formal", label: "Formal sentence" }] },
  qr: { label: "QR code", hint: "A code guests can scan to share", title: l("Scan to share", "امسح للمشاركة") },
  audio: { label: "Voice message", hint: "An MP3 message from the hosts", title: l("A message from us", "رسالة صوتية") },
};

export const ALL_BLOCKS = Object.keys(BLOCKS) as BlockType[];

export const ITEM_BLOCKS: BlockType[] = ["notice", "story", "people", "menu", "stay", "transport", "parking", "family", "party", "registry", "tips", "activities", "vendors", "speakers", "sponsors", "rules"];
export const TEXT_BLOCKS: BlockType[] = ["quote", "poem", "welcome", "thanks", "closing", "letter", "vows"];
export const LINK_BLOCKS: BlockType[] = ["playlist", "photoshare", "website", "donate", "survey"];

export const BLOCK_GROUPS: { label: string; types: BlockType[] }[] = [
  { label: "The event", types: ["hosts", "countdown", "datecard", "venue", "events", "schedule", "dress", "calendar", "rsvp", "pass"] },
  { label: "Words", types: ["blessing", "welcome", "note", "letter", "quote", "poem", "vows", "thanks", "closing", "custom"] },
  { label: "People", types: ["family", "party", "people", "speakers", "sponsors", "vendors", "story"] },
  { label: "Guest information", types: ["notice", "rules", "faq", "transport", "parking", "stay", "tips", "activities", "menu", "contact"] },
  { label: "Gifts and links", types: ["gifts", "registry", "donate", "website", "social", "survey", "playlist", "photoshare", "hashtag", "qr"] },
  { label: "Photos and media", types: ["gallery", "banner", "video", "live", "audio"] },
  { label: "Layout", types: ["spacer", "line"] },
];

type EventDef = {
  id: string; group: string; label: L; theme: string; palette: string; font: string; motif: string; opening: string;
  headline: L; subline?: L; nameA?: L; two?: boolean; hijri?: boolean;
  on: BlockType[];
};

const WEDDING: BlockType[] = ["hero", "blessing", "hosts", "countdown", "venue", "schedule", "dress", "calendar"];
const GATHERING: BlockType[] = ["hero", "blessing", "countdown", "venue", "calendar"];

export const EVENTS: EventDef[] = [
  // Islamic
  { id: "islamic-wedding", group: "Islamic", label: l("Islamic wedding", "حفل زفاف"), theme: "botanical", palette: "emerald-gold", font: "royal", motif: "none", opening: "doors", two: true, hijri: true,
    headline: l("We invite you to the wedding of", "يسعدنا دعوتكم لحضور حفل زفاف"), on: WEDDING },
  { id: "katb-kitab", group: "Islamic", label: l("Katb al-Kitab", "كتب الكتاب"), theme: "botanical", palette: "midnight-gold", font: "kufi", motif: "none", opening: "envelope", two: true, hijri: true,
    headline: l("We invite you to the marriage contract of", "يسعدنا دعوتكم لحضور عقد قران"), on: ["hero", "blessing", "hosts", "countdown", "venue", "calendar"] },
  { id: "eid-fitr", group: "Islamic", label: l("Eid al-Fitr", "عيد الفطر"), theme: "festive", palette: "emerald-gold", font: "kufi", motif: "none", opening: "curtain", hijri: true,
    nameA: l("Eid Mubarak", "عيد مبارك"), headline: l("Join us to celebrate Eid al-Fitr", "ندعوكم للاحتفال بعيد الفطر المبارك"), subline: l("May every year find you well", "كل عام وأنتم بخير"), on: GATHERING },
  { id: "eid-adha", group: "Islamic", label: l("Eid al-Adha", "عيد الأضحى"), theme: "festive", palette: "midnight-gold", font: "kufi", motif: "none", opening: "curtain", hijri: true,
    nameA: l("Eid Mubarak", "عيد مبارك"), headline: l("Join us to celebrate Eid al-Adha", "ندعوكم للاحتفال بعيد الأضحى المبارك"), subline: l("May every year find you well", "كل عام وأنتم بخير"), on: GATHERING },
  { id: "iftar", group: "Islamic", label: l("Ramadan iftar", "إفطار رمضاني"), theme: "festive", palette: "burgundy-gold", font: "royal", motif: "none", opening: "doors", hijri: true,
    nameA: l("Ramadan Kareem", "رمضان كريم"), headline: l("You are invited to share iftar with us", "يسعدنا دعوتكم لمشاركتنا مائدة الإفطار"), on: ["hero", "countdown", "venue", "note", "calendar"] },
  { id: "aqiqah", group: "Islamic", label: l("Aqiqah", "عقيقة"), theme: "garden", palette: "dusty-blue", font: "romantic", motif: "none", opening: "envelope", hijri: true,
    headline: l("Join us for the aqiqah of", "ندعوكم لحضور عقيقة"), on: ["hero", "blessing", "venue", "note", "calendar"] },
  { id: "hajj-return", group: "Islamic", label: l("Hajj or Umrah return", "استقبال الحجاج"), theme: "botanical", palette: "ivory-sage", font: "royal", motif: "none", opening: "none", hijri: true,
    headline: l("Join us to welcome home", "ندعوكم لاستقبال"), subline: l("May your Hajj be accepted", "حج مبرور وسعي مشكور"), on: GATHERING },
  { id: "quran-khatm", group: "Islamic", label: l("Quran completion", "ختم القرآن"), theme: "botanical", palette: "emerald-gold", font: "romantic", motif: "none", opening: "none", hijri: true,
    headline: l("Join us to celebrate the Quran completion of", "ندعوكم لحضور حفل ختم القرآن الكريم لـ"), on: GATHERING },
  { id: "mawlid", group: "Islamic", label: l("Mawlid", "المولد النبوي"), theme: "botanical", palette: "emerald-gold", font: "royal", motif: "none", opening: "none", hijri: true,
    nameA: l("Mawlid gathering", "ذكرى المولد النبوي الشريف"), headline: l("You are invited to", "ندعوكم لحضور"), on: GATHERING },
  { id: "suhoor", group: "Islamic", label: l("Suhoor / Ghabga", "سحور / غبقة"), theme: "celestial", palette: "royal-purple", font: "kufi", motif: "none", opening: "none", hijri: true,
    nameA: l("Ramadan Kareem", "رمضان كريم"), headline: l("Join us for a Ramadan evening", "ندعوكم لسهرة رمضانية"), on: ["hero", "venue", "menu", "calendar"] },
  // Christian
  { id: "church-wedding", group: "Christian", label: l("Church wedding", "إكليل"), theme: "botanical", palette: "ivory-sage", font: "romantic", motif: "none", opening: "doors", two: true,
    headline: l("We invite you to the wedding of", "يتشرفون بدعوتكم لحضور إكليل"), on: WEDDING },
  { id: "baptism", group: "Christian", label: l("Baptism", "عماد"), theme: "botanical", palette: "dusty-blue", font: "romantic", motif: "none", opening: "envelope",
    headline: l("Join us for the baptism of", "ندعوكم لحضور عماد"), on: ["hero", "blessing", "hosts", "venue", "schedule", "calendar"] },
  { id: "communion", group: "Christian", label: l("First Communion", "المناولة الأولى"), theme: "botanical", palette: "lavender", font: "romantic", motif: "none", opening: "envelope",
    headline: l("Join us for the First Communion of", "ندعوكم لحضور المناولة الأولى لـ"), on: ["hero", "blessing", "venue", "calendar"] },
  { id: "confirmation", group: "Christian", label: l("Confirmation", "التثبيت"), theme: "botanical", palette: "dusty-blue", font: "royal", motif: "none", opening: "none",
    headline: l("Join us for the Confirmation of", "ندعوكم لحضور سر التثبيت لـ"), on: ["hero", "blessing", "venue", "calendar"] },
  { id: "chrismation", group: "Christian", label: l("Baptism & Chrismation", "العماد والميرون"), theme: "botanical", palette: "silver-sky", font: "romantic", motif: "none", opening: "envelope",
    headline: l("Join us for the baptism and chrismation of", "ندعوكم لحضور سر العماد والميرون لـ"), on: ["hero", "blessing", "hosts", "people", "venue", "calendar"] },
  { id: "ordination", group: "Christian", label: l("Ordination", "رسامة كهنوتية"), theme: "botanical", palette: "burgundy-gold", font: "royal", motif: "none", opening: "none",
    headline: l("Join us for the ordination of", "ندعوكم لحضور رسامة"), on: ["hero", "blessing", "venue", "schedule", "calendar"] },
  { id: "name-day", group: "Christian", label: l("Saint's feast or name day", "عيد القديس"), theme: "botanical", palette: "olive", font: "editorial", motif: "none", opening: "none",
    headline: l("Join us to celebrate the feast of", "ندعوكم للاحتفال بعيد"), on: ["hero", "venue", "calendar"] },
  { id: "christmas", group: "Christian", label: l("Christmas", "عيد الميلاد"), theme: "festive", palette: "burgundy-gold", font: "royal", motif: "star", opening: "curtain",
    nameA: l("Merry Christmas", "ميلاد مجيد"), headline: l("Join us to celebrate", "ندعوكم للاحتفال بعيد الميلاد"), on: GATHERING },
  { id: "easter", group: "Christian", label: l("Easter", "عيد الفصح"), theme: "botanical", palette: "ivory-sage", font: "romantic", motif: "none", opening: "none",
    nameA: l("Christ is Risen", "المسيح قام"), headline: l("Join us to celebrate Easter", "ندعوكم للاحتفال بعيد القيامة"), subline: l("Truly He is risen", "حقاً قام"), on: GATHERING },
  // Arabic celebrations
  { id: "wedding", group: "Arabic celebrations", label: l("Wedding", "زفاف"), theme: "garden", palette: "ivory-sage", font: "romantic", motif: "rings", opening: "doors", two: true,
    headline: l("We invite you to the wedding of", "يسعدنا دعوتكم لحضور حفل زفاف"), on: WEDDING },
  { id: "engagement", group: "Arabic celebrations", label: l("Engagement", "خطوبة"), theme: "garden", palette: "blush-rose", font: "calligraphy", motif: "rings", opening: "envelope", two: true,
    headline: l("We invite you to the engagement of", "يسعدنا دعوتكم لحضور حفل خطوبة"), on: ["hero", "hosts", "countdown", "venue", "dress", "calendar"] },
  { id: "henna", group: "Arabic celebrations", label: l("Henna night", "ليلة الحنة"), theme: "botanical", palette: "burgundy-gold", font: "calligraphy", motif: "mandala", opening: "curtain",
    headline: l("Join us for the henna night of", "ندعوكم لحضور ليلة حنة"), on: ["hero", "countdown", "venue", "dress", "calendar"] },
  { id: "welcome-baby", group: "Arabic celebrations", label: l("New baby", "استقبال مولود"), theme: "garden", palette: "dusty-blue", font: "playful", motif: "star", opening: "envelope",
    headline: l("Come celebrate the arrival of", "ندعوكم للاحتفال بقدوم"), on: ["hero", "gallery", "venue", "note", "calendar"] },
  { id: "tolba", group: "Arabic celebrations", label: l("Tolba / Jaha", "طلبة / جاهة"), theme: "classic", palette: "mocha", font: "royal", motif: "none", opening: "none", two: true,
    headline: l("Join our families for the asking of the hand of", "يتشرفون بدعوتكم لحضور جاهة"), on: ["hero", "hosts", "venue", "calendar"] },
  { id: "shabka", group: "Arabic celebrations", label: l("Shabka", "شبكة"), theme: "garden", palette: "rose-gold", font: "calligraphy", motif: "rings", opening: "envelope", two: true,
    headline: l("We invite you to the shabka of", "يسعدنا دعوتكم لحضور شبكة"), on: ["hero", "hosts", "countdown", "venue", "calendar"] },
  { id: "milka", group: "Arabic celebrations", label: l("Milka", "ملكة"), theme: "botanical", palette: "charcoal-gold", font: "royal", motif: "none", opening: "doors", two: true, hijri: true,
    headline: l("We invite you to the milka of", "يسعدنا دعوتكم لحضور ملكة"), on: ["hero", "blessing", "hosts", "countdown", "venue", "notice", "calendar"] },
  { id: "zaffa", group: "Arabic celebrations", label: l("Zaffa", "زفة"), theme: "festive", palette: "royal-purple", font: "kufi", motif: "star", opening: "curtain", two: true,
    headline: l("Walk with us in the zaffa of", "شاركونا زفة"), on: ["hero", "countdown", "venue", "calendar"] },
  { id: "walima", group: "Arabic celebrations", label: l("Walima", "وليمة"), theme: "botanical", palette: "sand-terracotta", font: "romantic", motif: "none", opening: "none", two: true, hijri: true,
    headline: l("We invite you to the walima of", "ندعوكم لحضور وليمة"), on: ["hero", "venue", "menu", "calendar"] },
  { id: "wedding-week", group: "Arabic celebrations", label: l("Full wedding program", "برنامج الزفاف الكامل"), theme: "botanical", palette: "burgundy-gold", font: "royal", motif: "rings", opening: "doors", two: true,
    headline: l("We invite you to the celebrations of", "يسعدنا دعوتكم لحضور احتفالات"), on: ["hero", "blessing", "hosts", "countdown", "events", "dress", "notice", "calendar"] },
  { id: "women-party", group: "Arabic celebrations", label: l("Women's celebration", "حفل نسائي"), theme: "garden", palette: "lavender", font: "calligraphy", motif: "heart", opening: "envelope",
    headline: l("Ladies, you are invited to celebrate", "يسعدنا دعوتكن لحضور حفل"), on: ["hero", "countdown", "venue", "notice", "calendar"] },
  // General
  { id: "bridal-shower", group: "General", label: l("Bridal shower", "حفلة العروس"), theme: "garden", palette: "blush-rose", font: "flowing", motif: "heart", opening: "envelope",
    headline: l("Join us to shower with love", "شاركونا الاحتفال بالعروس"), on: ["hero", "venue", "dress", "calendar"] },
  { id: "baby-shower", group: "General", label: l("Baby shower", "حفلة المولود"), theme: "festive", palette: "silver-sky", font: "playful", motif: "balloons", opening: "none",
    headline: l("Join us for a baby shower for", "شاركونا حفلة المولود لـ"), on: ["hero", "venue", "gifts", "calendar"] },
  { id: "gender-reveal", group: "General", label: l("Gender reveal", "كشف جنس المولود"), theme: "festive", palette: "lavender", font: "playful", motif: "balloons", opening: "curtain",
    nameA: l("Boy or girl?", "ولد أم بنت؟"), headline: l("Join us for the big reveal", "شاركونا اللحظة المنتظرة"), on: ["hero", "countdown", "venue", "calendar"] },
  { id: "kids-party", group: "General", label: l("Kids' party", "حفلة أطفال"), theme: "festive", palette: "celebration", font: "playful", motif: "balloons", opening: "none",
    headline: l("Come and play at the party of", "تعالوا إلى حفلة"), on: ["hero", "venue", "contact", "calendar"] },
  { id: "housewarming", group: "General", label: l("Housewarming", "حفل منزل جديد"), theme: "modern", palette: "olive", font: "kufi", motif: "olive", opening: "none",
    headline: l("Come see our new home", "شاركونا فرحة بيتنا الجديد"), on: ["hero", "venue", "calendar"] },
  { id: "retirement", group: "General", label: l("Retirement", "حفل تقاعد"), theme: "classic", palette: "dusty-blue", font: "editorial", motif: "star", opening: "none",
    headline: l("Join us in honoring", "ندعوكم لتكريم"), on: ["hero", "venue", "note", "calendar"] },
  { id: "gala", group: "General", label: l("Gala or dinner", "حفل عشاء"), theme: "classic", palette: "charcoal-gold", font: "royal", motif: "none", opening: "curtain",
    headline: l("You are cordially invited to", "يتشرفون بدعوتكم لحضور"), on: ["hero", "venue", "schedule", "dress", "menu", "calendar"] },
  { id: "conference", group: "General", label: l("Conference or launch", "مؤتمر أو إطلاق"), theme: "modern", palette: "silver-sky", font: "clean", motif: "none", opening: "none",
    headline: l("You are invited to", "يسعدنا دعوتكم لحضور"), on: ["hero", "schedule", "people", "venue", "live", "contact", "calendar"] },
  { id: "memorial", group: "General", label: l("Memorial or condolences", "تأبين أو عزاء"), theme: "plain", palette: "noir", font: "editorial", motif: "none", opening: "none",
    headline: l("In loving memory of", "في ذكرى"), on: ["hero", "blessing", "venue", "note"] },
  { id: "birthday", group: "General", label: l("Birthday", "عيد ميلاد"), theme: "festive", palette: "celebration", font: "playful", motif: "balloons", opening: "none",
    headline: l("You are invited to the birthday of", "ندعوكم لحضور عيد ميلاد"), on: ["hero", "countdown", "venue", "dress", "calendar"] },
  { id: "anniversary", group: "General", label: l("Anniversary", "ذكرى زواج"), theme: "garden", palette: "blush-rose", font: "romantic", motif: "heart", opening: "envelope", two: true,
    headline: l("Celebrate the anniversary of", "احتفلوا معنا بذكرى زواج"), on: ["hero", "gallery", "venue", "note", "calendar"] },
  { id: "graduation", group: "General", label: l("Graduation", "حفل تخرج"), theme: "modern", palette: "midnight-gold", font: "royal", motif: "cap", opening: "none",
    headline: l("Celebrate the graduation of", "ندعوكم للاحتفال بتخرج"), on: ["hero", "countdown", "venue", "note", "calendar"] },
  { id: "corporate", group: "General", label: l("Corporate event", "فعالية شركة"), theme: "modern", palette: "noir", font: "modern", motif: "none", opening: "none",
    headline: l("You are invited to", "يسعدنا دعوتكم لحضور"), on: ["hero", "venue", "schedule", "faq", "calendar"] },
  { id: "custom", group: "General", label: l("Other event", "مناسبة أخرى"), theme: "modern", palette: "ivory-sage", font: "romantic", motif: "none", opening: "none",
    headline: l("You are invited", "أنتم مدعوون"), on: ["hero", "venue", "calendar"] },
];

// The refined look is the default. Bolder styles stay available in the Design tab.
const SOFT = ["lilac-dream", "baby-pink", "beige-blush", "lilac-pink", "soft-purple", "plum-beige"];
EVENTS.forEach((e, i) => {
  if (e.group === "General" && !["anniversary", "bridal-shower", "memorial", "retirement", "gala", "custom"].includes(e.id)) return;
  e.theme = "botanical";
  e.palette = SOFT[i % SOFT.length];
  e.font = "romantic";
  if (e.id !== "memorial") e.opening = "ribbon";
  e.motif = "none";
});

export const EVENT_GROUPS = ["Islamic", "Christian", "Arabic celebrations", "General"];

function blockDefaults(type: BlockType, ev?: EventDef): BlockData {
  switch (type) {
    case "blessing": return { text: l("", ""), reference: l("", "") };
    case "rsvp": return { deadline: "", askCount: true, askNote: true, openReplies: true, maxSeats: 5 };
    case "spacer": return { height: 40 };
    case "playlist": return { text: l("", ""), url: "", button: l("Listen", "استمعوا") };
    case "photoshare": return { text: l("", ""), url: "", button: l("Open the album", "افتحوا الألبوم") };
    case "website": return { text: l("", ""), url: "", button: l("Open", "افتح") };
    case "donate": return { text: l("", ""), url: "", button: l("Donate", "تبرّع") };
    case "survey": return { text: l("", ""), url: "", button: l("Open the form", "افتح النموذج") };
    case "social": return { items: [] };
    case "hosts": return { left: l("", ""), right: l("", "") };
    case "venue": return { name: l("", ""), address: l("", ""), mapQuery: "", showMap: true };
    case "schedule": return { rows: [] };
    case "dress": return { text: l("", ""), colors: [] };
    case "gallery": return { photos: [] };
    case "note": return { text: l("", ""), signature: l("", "") };
    case "gifts": return { text: l("", ""), bank: [] };
    case "faq": return { faq: [] };
    case "events": return { events: [] };
    case "notice": case "story": case "people": case "menu": case "stay": return { items: [] };
    case "video": case "live": return { url: "", button: l("", "") };
    case "contact": return { phone: "" };
    case "custom": return { text: l("", ""), image: "", url: "", button: l("", "") };
    default: return {};
  }
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export function newBlock(type: BlockType, ev?: EventDef): Block {
  return { id: uid(), type, enabled: true, variant: BLOCKS[type].variants?.[0].id ?? "", title: { ...BLOCKS[type].title }, data: blockDefaults(type, ev), style: {} };
}

export function newInvitation(eventId: string): Invitation {
  const ev = EVENTS.find((e) => e.id === eventId) ?? EVENTS[EVENTS.length - 1];
  const palette = PALETTES.find((p) => p.id === ev.palette)!.colors;
  const details: Details = {
    headline: { ...ev.headline }, nameA: ev.nameA ? { ...ev.nameA } : l("", ""), nameB: l("", ""),
    subline: ev.subline ? { ...ev.subline } : l("", ""), date: "", time: "", showHijri: !!ev.hijri,
  };
  const design: Design = { theme: ev.theme, palette: { ...palette }, font: ev.font, motif: ev.motif, opening: ev.opening, scroll: "fade", photo: "",
    logo: "", bgImage: "", openingImage: "", music: "", texture: "none", effect: "none", customHead: "", customBody: "",
    fontScale: 100, radius: 8, spacing: 100, digits: "arabic", hijriOffset: 0, customCss: "",
    decor: ev.theme === "botanical" ? eventDecor(ev.id, EVENTS.indexOf(ev)) : "none", decorLayout: "four", decorSize: 100, decorOpacity: 100, decorTone: "natural", decorColor: "", decorImage: "",
    divider: true, frame: "none", sectionStyle: "cards", bgStyle: "wash", dateStyle: "trio" };
  // Personal words start switched off; they can be added from the section list.
  const types = ev.on.filter((type) => type !== "blessing");
  if (ev.id !== "memorial") types.splice(types.includes("calendar") ? types.indexOf("calendar") : types.length, 0, "rsvp");
  const blocks: Block[] = types.map((type) => newBlock(type, ev));
  const now = new Date().toISOString();
  return { id: uid() + uid(), slug: `${ev.id}-${uid().slice(0, 5)}`, status: "draft", eventType: ev.id,
    languages: "both", primaryLang: "ar", details, design, blocks, labels: {}, createdAt: now, updatedAt: now };
}

// The last day to reply counts in full, in every time zone.
export const rsvpClosed = (deadline?: string) => !!deadline && /^\d{4}-\d{2}-\d{2}$/.test(deadline) && Date.now() > Date.parse(`${deadline}T23:59:59Z`) + 12 * 3600000;

export const GUEST_MESSAGE = l("Dear {name}, we would love to celebrate with you. Here is your personal invitation: {link}", "{name}، يسعدنا أن تشاركونا فرحتنا. هذه دعوتكم الخاصة: {link}");

export const hasTwoNames = (eventType: string) => !!EVENTS.find((e) => e.id === eventType)?.two;

// True for deep page colors, where foil should catch the light instead of reading as dark ink.
export function isDark(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return false;
  const n = parseInt(m[1], 16);
  return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 110;
}
