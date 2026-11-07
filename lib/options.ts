// Every style option in the editor. An id here needs a matching class in invitation.css.
import type { Palette } from "./types";

export type Option = { id: string; label: string; group?: string };

const P = (id: string, label: string, group: string, bg: string, surface: string, ink: string, accent: string, accent2: string) =>
  ({ id, label, group, colors: { bg, surface, ink, accent, accent2 } as Palette });

export const PALETTE_GROUPS = ["Lilac and purple", "Pink and blush", "Beige and neutral", "Green and sage", "Blue", "Warm earth", "Dark luxury", "Bright"];

// Group of each palette that was here before the groups existed.
export const PALETTE_GROUP_OF: Record<string, string> = {
  "ivory-gold": "Beige and neutral", champagne: "Beige and neutral", "blush-gold": "Pink and blush", "black-tie": "Dark luxury", "emerald-gold": "Dark luxury", "midnight-gold": "Dark luxury", "aubergine-gold": "Dark luxury",
  "lilac-dream": "Lilac and purple", "baby-pink": "Pink and blush", "soft-purple": "Lilac and purple", "beige-blush": "Beige and neutral", "lilac-pink": "Lilac and purple", "plum-beige": "Lilac and purple",
  "pearl-sage": "Green and sage", "pearl-blush": "Pink and blush", "pearl-mist": "Blue", "pearl-sand": "Beige and neutral", "ivory-sage": "Green and sage", "burgundy-gold": "Dark luxury", "blush-rose": "Pink and blush",
  "dusty-blue": "Blue", "sand-terracotta": "Warm earth", lavender: "Lilac and purple", noir: "Beige and neutral", mocha: "Warm earth", olive: "Green and sage", rust: "Warm earth", "teal-copper": "Dark luxury",
  "royal-purple": "Dark luxury", "rose-gold": "Pink and blush", "silver-sky": "Blue", "charcoal-gold": "Dark luxury", celebration: "Bright",
};

export const MORE_PALETTES = [
  P("wisteria", "Wisteria", "Lilac and purple", "#F3EEFA", "#FFFDFF", "#392C52", "#7E5FB0", "#DCCFF0"),
  P("iris-mist", "Iris mist", "Lilac and purple", "#EFEDF8", "#FCFBFF", "#30304F", "#6A63A8", "#D5D2EC"),
  P("violet-cream", "Violet and cream", "Lilac and purple", "#FAF5EC", "#FFFDF8", "#3E2B55", "#7B4FA0", "#E5D4EE"),
  P("amethyst", "Amethyst", "Lilac and purple", "#EDE3F5", "#FBF7FE", "#37214F", "#8A4FB5", "#D3BCE8"),
  P("orchid-bloom", "Orchid bloom", "Lilac and purple", "#F8EBF5", "#FFFAFE", "#4A2545", "#A64D94", "#EFCFE6"),
  P("mauve-silk", "Mauve silk", "Lilac and purple", "#F1E6EC", "#FDF8FB", "#46303F", "#94607F", "#E0C7D6"),
  P("lavender-haze", "Lavender haze", "Lilac and purple", "#EEEAF4", "#FBFAFD", "#3B3648", "#7D7199", "#D8D1E5"),
  P("heather", "Heather", "Lilac and purple", "#ECE8EE", "#FAF8FB", "#3A3440", "#7F6E8C", "#D6CCDC"),
  P("periwinkle", "Periwinkle", "Lilac and purple", "#ECEEFB", "#FBFBFF", "#2C2F55", "#5F67B8", "#CFD3F2"),
  P("lilac-sage", "Lilac and sage", "Lilac and purple", "#F4F0F6", "#FEFCFE", "#393642", "#7E6A9C", "#CFDACB"),
  P("peony-pink", "Peony pink", "Pink and blush", "#FBE9EE", "#FFF8FA", "#4A2733", "#BC4F78", "#F5CDD9"),
  P("sakura", "Sakura", "Pink and blush", "#FDF1F3", "#FFFBFC", "#4B3038", "#C4688A", "#F8D9E1"),
  P("rosewater", "Rosewater", "Pink and blush", "#FAEDEB", "#FFFAF9", "#46302E", "#AE6A67", "#F0D5D1"),
  P("ballet", "Ballet slipper", "Pink and blush", "#F9E8E6", "#FFF9F7", "#4C3532", "#A86C64", "#F1D2CC"),
  P("powder-rose", "Powder rose", "Pink and blush", "#F4E3E4", "#FDF7F7", "#47322F", "#A76268", "#E9CBCD"),
  P("peach-blossom", "Peach blossom", "Pink and blush", "#FDEDE5", "#FFFAF6", "#4C3226", "#C5714E", "#F9D5C4"),
  P("coral-silk", "Coral silk", "Pink and blush", "#FCE9E3", "#FFF9F6", "#4A2B25", "#C9583F", "#F7CDBF"),
  P("dusty-rose", "Dusty rose", "Pink and blush", "#EFDDDD", "#FBF4F3", "#432E2F", "#9B5A61", "#E2C2C3"),
  P("raspberry-cream", "Raspberry and cream", "Pink and blush", "#FBF3EC", "#FFFCF8", "#46202F", "#A82E5F", "#F3D3DE"),
  P("blush-grey", "Blush and grey", "Pink and blush", "#F4ECEB", "#FCF9F8", "#3A3839", "#8F6F72", "#E2D5D4"),
  P("oat", "Oat linen", "Beige and neutral", "#F3ECE0", "#FCF8F1", "#3B342B", "#8A7656", "#E1D5C0"),
  P("almond", "Almond", "Beige and neutral", "#F2E7D8", "#FCF6EC", "#3E3024", "#96744E", "#E3D0B6"),
  P("cashmere", "Cashmere", "Beige and neutral", "#EFE5DA", "#FAF5EF", "#3D332C", "#8F7666", "#DFCFC1"),
  P("sandstone", "Sandstone", "Beige and neutral", "#EDE0CF", "#F9F3E9", "#3D3024", "#987048", "#DBC8AE"),
  P("pearl-taupe", "Pearl and taupe", "Beige and neutral", "#F4F0EA", "#FDFBF8", "#38332D", "#80705F", "#DFD7CB"),
  P("ivory-ink", "Ivory and ink", "Beige and neutral", "#FBF8F1", "#FFFEFA", "#1E1C1A", "#4A443C", "#E4DDD0"),
  P("vanilla", "Vanilla", "Beige and neutral", "#FBF4E4", "#FFFCF3", "#40351F", "#9A7D3C", "#EFE2BF"),
  P("latte", "Latte", "Beige and neutral", "#E9DDCE", "#F7F0E7", "#3A2C20", "#85664A", "#D5C2AB"),
  P("greige", "Greige", "Beige and neutral", "#EAE6E0", "#F9F7F4", "#34312D", "#716A60", "#D4CFC6"),
  P("bone", "Bone white", "Beige and neutral", "#F7F4EE", "#FFFEFB", "#2C2A26", "#6E675C", "#E5E0D6"),
  P("sage-mist", "Sage mist", "Green and sage", "#EDF0E8", "#FBFCF8", "#2F3A2F", "#64805F", "#CFDBC9"),
  P("eucalyptus", "Eucalyptus", "Green and sage", "#E6EDE7", "#F8FBF8", "#28372F", "#4F7A68", "#C7D9CE"),
  P("olive-grove", "Olive grove", "Green and sage", "#EDEBDB", "#FAF9F0", "#35361F", "#6E7338", "#D8D7B8"),
  P("mint-cream", "Mint and cream", "Green and sage", "#EFF6EF", "#FCFEFB", "#26382E", "#3F8467", "#CDE6D8"),
  P("pistachio", "Pistachio", "Green and sage", "#F1F3DF", "#FCFDF2", "#33391E", "#73853A", "#DCE3B8"),
  P("forest-cream", "Forest and cream", "Green and sage", "#F6F2E5", "#FEFCF4", "#1F3A2C", "#2F6A4C", "#D3E0C9"),
  P("jade", "Jade", "Green and sage", "#E3EFEA", "#F7FBF9", "#1E3A33", "#2F7D69", "#BEDDD2"),
  P("powder-blue", "Powder blue", "Blue", "#E9F0F6", "#FAFCFE", "#263647", "#527FA8", "#C9DCEB"),
  P("french-blue", "French blue", "Blue", "#E7EDF5", "#F9FBFD", "#1F2F4A", "#3F66A0", "#C5D4E8"),
  P("wedgwood", "Wedgwood", "Blue", "#E4EBF1", "#F8FAFC", "#23344A", "#5B7A9C", "#C3D1DE"),
  P("sea-glass", "Sea glass", "Blue", "#E5F1F0", "#F8FCFC", "#1F3A3C", "#3F8589", "#BFDEDD"),
  P("navy-cream", "Navy and cream", "Blue", "#F7F2E7", "#FFFCF5", "#172644", "#2C4A80", "#D8DDE8"),
  P("slate-rose", "Slate and rose", "Blue", "#EBEDF1", "#FAFBFC", "#2B3240", "#8C5F73", "#D9D3DC"),
  P("glacier", "Glacier", "Blue", "#EFF4F7", "#FCFDFE", "#26333D", "#5E7F93", "#D5E2E9"),
  P("terracotta-rose", "Terracotta rose", "Warm earth", "#F6E7DD", "#FDF7F1", "#46291F", "#AF5A3D", "#ECCBB9"),
  P("apricot", "Apricot", "Warm earth", "#FCEBD9", "#FFF9F1", "#4A3019", "#B56A26", "#F6D3AE"),
  P("honey", "Honey", "Warm earth", "#FAEFD5", "#FFFBEF", "#43331A", "#A87B1F", "#F0DDA8"),
  P("caramel", "Caramel", "Warm earth", "#F1E0CB", "#FBF4EA", "#40291A", "#9B5E2F", "#E4C7A6"),
  P("cinnamon", "Cinnamon", "Warm earth", "#EFDCCD", "#FAF2EA", "#3F2419", "#90492C", "#E0BFA8"),
  P("clay", "Soft clay", "Warm earth", "#ECDCD1", "#F9F2EC", "#3C2A22", "#8E5D48", "#DCC3B4"),
  P("velvet-plum", "Velvet plum", "Dark luxury", "#2B1830", "#3A2341", "#F3E9EF", "#CDA6C9", "#553A5E"),
  P("midnight-lilac", "Midnight lilac", "Dark luxury", "#1B1833", "#272347", "#EEEAF8", "#B8A7E6", "#403A68"),
  P("onyx-rose", "Onyx and rose", "Dark luxury", "#17131A", "#231D27", "#F5E9EC", "#D9A1B0", "#463541"),
  P("graphite", "Graphite and champagne", "Dark luxury", "#232325", "#303033", "#F1ECE2", "#CDBB96", "#4B4A49"),
  P("forest-night", "Forest night", "Dark luxury", "#14261F", "#1D342B", "#EDEFE6", "#B7C79A", "#37503F"),
  P("deep-teal", "Deep teal", "Dark luxury", "#0F2F33", "#163F44", "#E9F1EE", "#8CCBC0", "#2E575B"),
  P("espresso", "Espresso", "Dark luxury", "#2A1D17", "#392922", "#F3EADF", "#D2AE85", "#55423A"),
  P("aubergine-silver", "Aubergine and silver", "Dark luxury", "#261A2C", "#33263A", "#EFEBF1", "#C4BFCC", "#4E4257"),
  P("sapphire", "Sapphire", "Dark luxury", "#101F44", "#182B58", "#ECF0F8", "#A9BFEA", "#33487A"),
  P("fuchsia-pop", "Fuchsia", "Bright", "#FFF0F7", "#FFFAFC", "#4A1035", "#D0187F", "#FFC6E2"),
  P("sunshine", "Sunshine", "Bright", "#FFF7DA", "#FFFDF0", "#433100", "#A87400", "#FFE48F"),
  P("turquoise", "Turquoise", "Bright", "#E6FAF8", "#F7FEFD", "#07403F", "#0F8F89", "#AEEBE5"),
  P("tangerine", "Tangerine", "Bright", "#FFF0E2", "#FFFAF4", "#4A2204", "#D9620B", "#FFD2A8"),
];

const F = (id: string, label: string, group: string, headEn: string, bodyEn: string, headAr: string, bodyAr: string, script = false) =>
  ({ id, label, group, sample: `${headEn} + ${headAr}`, headEn, bodyEn, headAr, bodyAr, script });

export const FONT_GROUPS = ["Classic serif", "Script and calligraphy", "Couture", "Modern", "Arabic first"];

export const FONT_GROUP_OF: Record<string, string> = { engraved: "Classic serif", romantic: "Classic serif", editorial: "Couture", couture: "Couture", calligraphy: "Script and calligraphy", royal: "Classic serif", kufi: "Modern", modern: "Modern" };

export const MORE_FONTS = [
  F("playfair", "Playfair", "Classic serif", "Playfair Display", "Lora", "Markazi Text", "Amiri"),
  F("prata", "Prata", "Classic serif", "Prata", "Lora", "Amiri", "Noto Naskh Arabic"),
  F("gilda", "Gilda", "Classic serif", "Gilda Display", "EB Garamond", "Scheherazade New", "Amiri"),
  F("caslon", "Caslon", "Classic serif", "Libre Caslon Display", "Libre Caslon Text", "Amiri", "Amiri"),
  F("spectral", "Spectral", "Classic serif", "Spectral", "Spectral", "Noto Naskh Arabic", "Noto Naskh Arabic"),
  F("baskerville", "Baskerville", "Classic serif", "Libre Baskerville", "Libre Baskerville", "Lateef", "Lateef"),
  F("crimson", "Crimson", "Classic serif", "Crimson Pro", "Crimson Pro", "Markazi Text", "Noto Naskh Arabic"),
  F("cinzel-deco", "Cinzel Decorative", "Classic serif", "Cinzel Decorative", "EB Garamond", "El Messiri", "Amiri"),
  F("parisienne", "Parisienne", "Script and calligraphy", "Parisienne", "Lora", "Aref Ruqaa", "Noto Naskh Arabic", true),
  F("allura", "Allura", "Script and calligraphy", "Allura", "Cormorant Garamond", "Aref Ruqaa", "Amiri", true),
  F("alex-brush", "Alex Brush", "Script and calligraphy", "Alex Brush", "EB Garamond", "Katibeh", "Amiri", true),
  F("pinyon", "Pinyon", "Script and calligraphy", "Pinyon Script", "Cormorant Garamond", "Aref Ruqaa", "Amiri", true),
  F("italianno", "Italianno", "Script and calligraphy", "Italianno", "Lora", "Katibeh", "Noto Naskh Arabic", true),
  F("tangerine", "Tangerine", "Script and calligraphy", "Tangerine", "Cormorant Garamond", "Mirza", "Amiri", true),
  F("sacramento", "Sacramento", "Script and calligraphy", "Sacramento", "Jost", "Lemonada", "Tajawal", true),
  F("delafield", "Saint Delafield", "Script and calligraphy", "Mrs Saint Delafield", "EB Garamond", "Aref Ruqaa", "Amiri", true),
  F("doulaise", "La Doulaise", "Script and calligraphy", "Monsieur La Doulaise", "Cormorant Garamond", "Aref Ruqaa", "Amiri", true),
  F("rouge", "Rouge", "Script and calligraphy", "Rouge Script", "Lora", "Katibeh", "Amiri", true),
  F("petit", "Petit Formal", "Script and calligraphy", "Petit Formal Script", "EB Garamond", "Mirza", "Amiri", true),
  F("windsong", "WindSong", "Script and calligraphy", "WindSong", "Cormorant Garamond", "Aref Ruqaa", "Amiri", true),
  F("luxurious", "Luxurious", "Script and calligraphy", "Luxurious Script", "Cormorant Garamond", "Aref Ruqaa", "Amiri", true),
  F("imperial", "Imperial", "Script and calligraphy", "Imperial Script", "Lora", "Aref Ruqaa", "Noto Naskh Arabic", true),
  F("corinthia", "Corinthia", "Script and calligraphy", "Corinthia", "Jost", "Katibeh", "Tajawal", true),
  F("forum", "Forum", "Couture", "Forum", "Jost", "El Messiri", "Almarai"),
  F("bellefair", "Bellefair", "Couture", "Bellefair", "Jost", "Reem Kufi", "Tajawal"),
  F("tenor", "Tenor", "Couture", "Tenor Sans", "Tenor Sans", "Reem Kufi", "Almarai"),
  F("dm-serif", "DM Serif", "Couture", "DM Serif Display", "DM Sans", "Noto Kufi Arabic", "Cairo"),
  F("fraunces", "Fraunces", "Couture", "Fraunces", "Karla", "El Messiri", "Almarai"),
  F("yeseva", "Yeseva", "Couture", "Yeseva One", "Lora", "Rakkas", "Amiri"),
  F("abril", "Abril", "Couture", "Abril Fatface", "Lato", "Lalezar", "Cairo"),
  F("poiret", "Poiret", "Modern", "Poiret One", "Jost", "Reem Kufi", "Tajawal"),
  F("josefin", "Josefin", "Modern", "Josefin Sans", "Josefin Sans", "Tajawal", "Tajawal"),
  F("raleway", "Raleway", "Modern", "Raleway", "Raleway", "Cairo", "Cairo"),
  F("montserrat", "Montserrat", "Modern", "Montserrat", "Montserrat", "Almarai", "Almarai"),
  F("quicksand", "Quicksand", "Modern", "Quicksand", "Quicksand", "Readex Pro", "Readex Pro"),
  F("outfit", "Outfit", "Modern", "Outfit", "Outfit", "IBM Plex Sans Arabic", "IBM Plex Sans Arabic"),
  F("ar-naskh", "Naskh", "Arabic first", "Cormorant Garamond", "Cormorant Garamond", "Noto Naskh Arabic", "Noto Naskh Arabic"),
  F("ar-scheherazade", "Scheherazade", "Arabic first", "EB Garamond", "EB Garamond", "Scheherazade New", "Scheherazade New"),
  F("ar-lateef", "Lateef", "Arabic first", "Lora", "Lora", "Lateef", "Lateef"),
  F("ar-markazi", "Markazi", "Arabic first", "Spectral", "Spectral", "Markazi Text", "Markazi Text"),
  F("ar-mirza", "Mirza", "Arabic first", "Cormorant Garamond", "Lora", "Mirza", "Amiri"),
  F("ar-katibeh", "Katibeh", "Arabic first", "Great Vibes", "Lora", "Katibeh", "Amiri", true),
  F("ar-ruqaa", "Ruqaa Ink", "Arabic first", "Great Vibes", "Lora", "Aref Ruqaa Ink", "Amiri", true),
  F("ar-nastaliq", "Nastaliq", "Arabic first", "Cormorant Garamond", "Lora", "Noto Nastaliq Urdu", "Noto Naskh Arabic"),
  F("ar-gulzar", "Gulzar", "Arabic first", "Italiana", "Jost", "Gulzar", "Noto Naskh Arabic"),
  F("ar-rakkas", "Rakkas", "Arabic first", "Cinzel", "EB Garamond", "Rakkas", "Amiri"),
  F("ar-jomhuria", "Jomhuria", "Arabic first", "Bodoni Moda", "EB Garamond", "Jomhuria", "Almarai"),
  F("ar-changa", "Changa", "Arabic first", "Jost", "Jost", "Changa", "Cairo"),
  F("ar-beiruti", "Beiruti", "Arabic first", "Marcellus", "Jost", "Beiruti", "Tajawal"),
  F("ar-alexandria", "Alexandria", "Arabic first", "Jost", "Jost", "Alexandria", "Alexandria"),
  F("ar-kufam", "Kufam", "Arabic first", "Marcellus", "Jost", "Kufam", "Tajawal"),
];

export const EXTRA_ARABIC_FONTS = ["Mada", "Harmattan", "Marhey", "Alkalami", "Vazirmatn", "Zain", "Fustat", "Ruwudu", "Qahiri"];
export const EXTRA_ENGLISH_FONTS = ["Cormorant", "Cormorant Infant", "Ballet", "Ephesis", "Lato", "Karla", "Mulish", "Nunito Sans"];

export const OPENINGS: Option[] = [
  { id: "ribbon", label: "Doors with a silk bow", group: "Doors" }, { id: "doors", label: "Doors with a seal", group: "Doors" }, { id: "swing", label: "Swinging doors", group: "Doors" }, { id: "updown", label: "Top and bottom doors", group: "Doors" },
  { id: "diagonal", label: "Diagonal split", group: "Doors" }, { id: "corners", label: "Four corners", group: "Doors" }, { id: "blinds", label: "Silk blinds", group: "Doors" },
  { id: "envelope", label: "Envelope", group: "Paper" }, { id: "seal", label: "Seal on a card", group: "Paper" }, { id: "book", label: "Book cover", group: "Paper" }, { id: "flip", label: "Card flip", group: "Paper" }, { id: "fold", label: "Folded card", group: "Paper" },
  { id: "lift", label: "Card lifts up", group: "Paper" }, { id: "drop", label: "Card drops away", group: "Paper" }, { id: "slide-l", label: "Card slides left", group: "Paper" }, { id: "slide-r", label: "Card slides right", group: "Paper" }, { id: "roll", label: "Scroll rolls up", group: "Paper" },
  { id: "curtain", label: "Curtains", group: "Stage" }, { id: "curtain-up", label: "Curtain rises", group: "Stage" }, { id: "iris", label: "Circle closes", group: "Stage" }, { id: "ring", label: "Circle opens", group: "Stage" },
  { id: "veil", label: "Soft veil", group: "Soft" }, { id: "mist", label: "Mist clears", group: "Soft" }, { id: "zoom", label: "Zoom through", group: "Soft" }, { id: "petals", label: "Petal burst", group: "Soft" },
  { id: "none", label: "No opening", group: "Soft" },
];

export const OPENING_MARKS: Option[] = [
  { id: "auto", label: "Automatic" }, { id: "bow", label: "Silk bow" }, { id: "seal", label: "Wax seal" }, { id: "flower", label: "Flower" }, { id: "monogram", label: "Initials" }, { id: "names", label: "Names" }, { id: "none", label: "Only the words" },
];

export const EFFECTS: (Option & { move: string })[] = [
  { id: "none", label: "None", move: "", group: "Flowers and leaves" },
  { id: "petals", label: "Falling petals", move: "fall", group: "Flowers and leaves" }, { id: "rose-petals", label: "Rose petals", move: "fall", group: "Flowers and leaves" }, { id: "lilac-petals", label: "Lilac petals", move: "fall", group: "Flowers and leaves" },
  { id: "blossoms", label: "Blossoms", move: "fall", group: "Flowers and leaves" }, { id: "leaves", label: "Green leaves", move: "fall", group: "Flowers and leaves" }, { id: "gold-leaf", label: "Gold leaf", move: "fall", group: "Flowers and leaves" }, { id: "seeds", label: "Dandelion seeds", move: "drift", group: "Flowers and leaves" },
  { id: "butterflies", label: "Butterflies", move: "drift", group: "Living things" }, { id: "fireflies", label: "Fireflies", move: "wander", group: "Living things" }, { id: "feathers", label: "Feathers", move: "fall", group: "Living things" },
  { id: "stars", label: "Twinkling stars", move: "twinkle", group: "Sparkle" }, { id: "sparkles", label: "Sparkles", move: "twinkle", group: "Sparkle" }, { id: "gold", label: "Gold dust", move: "twinkle", group: "Sparkle" }, { id: "silver", label: "Silver dust", move: "twinkle", group: "Sparkle" }, { id: "glitter", label: "Glitter rain", move: "fall", group: "Sparkle" },
  { id: "hearts", label: "Hearts", move: "rise", group: "Celebration" }, { id: "bubbles", label: "Bubbles", move: "rise", group: "Celebration" }, { id: "balloons", label: "Balloons", move: "rise", group: "Celebration" }, { id: "pearls", label: "Pearls", move: "fall", group: "Celebration" }, { id: "confetti", label: "Confetti", move: "fall", group: "Celebration" }, { id: "streamers", label: "Streamers", move: "fall", group: "Celebration" }, { id: "snow", label: "Snow", move: "fall", group: "Celebration" },
  { id: "bokeh", label: "Soft lights", move: "wander", group: "Light" }, { id: "mist", label: "Drifting mist", move: "mist", group: "Light" }, { id: "rays", label: "Light rays", move: "rays", group: "Light" }, { id: "shimmer", label: "Shimmer sweep", move: "sweep", group: "Light" },
];

export const SCROLLS: Option[] = [
  { id: "fade", label: "Fade in", group: "Soft" }, { id: "blur", label: "Blur in", group: "Soft" }, { id: "bloom", label: "Bloom", group: "Soft" }, { id: "rise", label: "Slide up", group: "Slide" }, { id: "drop", label: "Slide down", group: "Slide" }, { id: "left", label: "From the left", group: "Slide" }, { id: "right", label: "From the right", group: "Slide" },
  { id: "zoom", label: "Zoom in", group: "Scale" }, { id: "shrink", label: "Settle down", group: "Scale" }, { id: "flip", label: "Flip up", group: "Turn" }, { id: "tilt", label: "Tilt", group: "Turn" }, { id: "swing", label: "Swing", group: "Turn" },
  { id: "wipe", label: "Wipe down", group: "Reveal" }, { id: "wipe-side", label: "Wipe across", group: "Reveal" }, { id: "circle", label: "Circle reveal", group: "Reveal" }, { id: "none", label: "None", group: "Soft" },
];

export const HERO_ANIMS: Option[] = [
  { id: "none", label: "None" }, { id: "fade", label: "Fade in" }, { id: "rise", label: "Rise" }, { id: "drop", label: "Drop in" }, { id: "zoom", label: "Zoom" }, { id: "blur", label: "Come into focus" }, { id: "ink", label: "Written across" }, { id: "spread", label: "Letters spread" },
  { id: "stagger", label: "Line by line" }, { id: "glow", label: "Soft glow" }, { id: "float", label: "Gentle float" }, { id: "pulse", label: "Heartbeat" }, { id: "shine", label: "Foil shine" }, { id: "sway", label: "Slow sway" },
];

export const DECOR_MOTIONS: Option[] = [
  { id: "none", label: "Still" }, { id: "sway", label: "Sway in a breeze" }, { id: "breathe", label: "Breathe" }, { id: "float", label: "Float" }, { id: "grow", label: "Grow in" }, { id: "slide", label: "Slide in" }, { id: "fade", label: "Fade in" }, { id: "swing", label: "Swing" }, { id: "shimmer", label: "Shimmer" }, { id: "spin", label: "Slow turn" },
];

export const DECOR_FILTERS: Option[] = [
  { id: "none", label: "Natural" }, { id: "soft", label: "Soft faded" }, { id: "pastel", label: "Pastel" }, { id: "vivid", label: "Rich" }, { id: "vintage", label: "Vintage" }, { id: "sepia", label: "Sepia" }, { id: "pencil", label: "Pencil grey" },
  { id: "lilac", label: "Lilac wash" }, { id: "blush", label: "Blush wash" }, { id: "peach", label: "Peach wash" }, { id: "sea", label: "Blue wash" }, { id: "dusk", label: "Dusk" },
];

export const DECOR_LAYOUTS: Option[] = [
  { id: "diag", label: "Two corners" }, { id: "anti", label: "Other corners" }, { id: "four", label: "Four corners" }, { id: "top", label: "Top" }, { id: "bottom", label: "Bottom" }, { id: "one", label: "One corner" }, { id: "one-r", label: "Top right" }, { id: "one-bl", label: "Bottom left" }, { id: "one-br", label: "Bottom right" },
  { id: "left", label: "Left side" }, { id: "right", label: "Right side" }, { id: "three", label: "Three corners" }, { id: "crest", label: "Single bloom" }, { id: "foot", label: "Bloom below" }, { id: "both", label: "Bloom above and below" }, { id: "wreath", label: "Wreath" }, { id: "halo", label: "Ring" }, { id: "scatter", label: "Scattered" }, { id: "garland", label: "Top garland" }, { id: "hem", label: "Bottom garland" }, { id: "border", label: "Full border" }, { id: "columns", label: "Side columns" },
];

export const MORE_FRAMES: Option[] = [
  { id: "thick", label: "Bold line" }, { id: "triple", label: "Triple line" }, { id: "soft", label: "Rounded" }, { id: "dotted", label: "Fine dots" }, { id: "dash", label: "Long dash" }, { id: "corners", label: "Corners only" }, { id: "brackets", label: "Brackets" }, { id: "notched", label: "Notched" }, { id: "inset", label: "Inset panel" }, { id: "shadow", label: "Soft shadow" }, { id: "gilt", label: "Gilt edge" }, { id: "rule", label: "Top and bottom" }, { id: "side", label: "Side lines" }, { id: "glass", label: "Frosted panel" },
];

export const FOILS: Option[] = [
  { id: "none", label: "None" }, { id: "gold", label: "Gold" }, { id: "rose", label: "Rose gold" }, { id: "silver", label: "Silver" }, { id: "champagne", label: "Champagne" }, { id: "copper", label: "Copper" }, { id: "bronze", label: "Bronze" }, { id: "platinum", label: "Platinum" }, { id: "lilac", label: "Lilac" }, { id: "pink", label: "Pink" }, { id: "pearl", label: "Pearl" }, { id: "emerald", label: "Emerald" }, { id: "sapphire", label: "Sapphire" },
];

export const SECTION_STYLES: Option[] = [
  { id: "plain", label: "Open" }, { id: "cards", label: "Soft cards" }, { id: "bands", label: "Color bands" }, { id: "outline", label: "Thin outline" }, { id: "double", label: "Double outline" }, { id: "paper", label: "Paper sheet" }, { id: "glass", label: "Frosted glass" }, { id: "ticket", label: "Ticket" }, { id: "tinted", label: "Tinted panel" },
  { id: "ruled", label: "Ruled lines" }, { id: "brackets", label: "Corner brackets" }, { id: "bar", label: "Side bar" }, { id: "stitch", label: "Stitched" }, { id: "offset", label: "Offset shadow" }, { id: "pill", label: "Very rounded" },
];

export const BG_STYLES: Option[] = [
  { id: "flat", label: "Flat color" }, { id: "wash", label: "Soft wash" }, { id: "glow", label: "Top glow" }, { id: "foot", label: "Bottom glow" }, { id: "diagonal", label: "Diagonal fade" }, { id: "vignette", label: "Soft edges" }, { id: "corners", label: "Corner light" }, { id: "aurora", label: "Aurora" }, { id: "mesh", label: "Color mesh" },
  { id: "sunrise", label: "Sunrise" }, { id: "stripes", label: "Fine stripes" }, { id: "dots", label: "Polka dots" }, { id: "grid", label: "Fine grid" }, { id: "rings", label: "Soft rings" }, { id: "diamonds", label: "Diamond lattice" }, { id: "drift", label: "Moving color" },
];

export const DATE_STYLES: Option[] = [
  { id: "lines", label: "Simple lines" }, { id: "trio", label: "Day, date, time" }, { id: "calendar", label: "Month calendar" }, { id: "leaf", label: "Calendar page" }, { id: "big", label: "Large date" }, { id: "dots", label: "Numbers with dots" }, { id: "ring", label: "Date in a ring" }, { id: "stacked", label: "Stacked lines" }, { id: "ribbon", label: "Ribbon band" }, { id: "formal", label: "Formal sentence" },
];

export const DIVIDERS: Option[] = [
  { id: "art", label: "Matching art" }, { id: "line", label: "Thin line" }, { id: "short", label: "Short line" }, { id: "double", label: "Double line" }, { id: "dots", label: "Three dots" }, { id: "diamond", label: "Diamond" }, { id: "diamonds", label: "Three diamonds" }, { id: "pearl", label: "Pearl" }, { id: "pearls", label: "Pearl string" }, { id: "wave", label: "Wave" }, { id: "dashes", label: "Dashes" }, { id: "ring", label: "Ring" }, { id: "fade", label: "Fading line" }, { id: "none", label: "None" },
];

export const HEADING_STYLES: Option[] = [
  { id: "plain", label: "Plain" }, { id: "underline", label: "Underlined" }, { id: "short", label: "Short underline" }, { id: "flank", label: "Lines each side" }, { id: "over", label: "Line above" }, { id: "box", label: "Boxed" }, { id: "tag", label: "Label" }, { id: "dot", label: "Dot below" }, { id: "caps", label: "Spaced capitals" }, { id: "italic", label: "Italic" }, { id: "large", label: "Extra large" },
];

export const BUTTON_STYLES: Option[] = [
  { id: "auto", label: "Automatic" }, { id: "solid", label: "Solid" }, { id: "outline", label: "Outline" }, { id: "soft", label: "Soft fill" }, { id: "square", label: "Square" }, { id: "underline", label: "Underlined text" }, { id: "accent", label: "Accent color" }, { id: "shadow", label: "Raised" }, { id: "double", label: "Double line" }, { id: "gradient", label: "Gradient" },
];

export const MONOGRAM_STYLES: Option[] = [
  { id: "ring", label: "Double ring" }, { id: "single", label: "Single ring" }, { id: "square", label: "Square" }, { id: "diamond", label: "Diamond" }, { id: "oval", label: "Oval" }, { id: "plain", label: "Letters only" }, { id: "filled", label: "Filled circle" }, { id: "dots", label: "Dotted ring" }, { id: "large", label: "Large letters" },
];

export const NAME_LAYOUTS: Option[] = [
  { id: "stack", label: "Stacked" }, { id: "inline", label: "On one line" }, { id: "bigamp", label: "Large and sign" }, { id: "lines", label: "Lines between" }, { id: "plainand", label: "Small and sign" },
];

export const HERO_POSITIONS: Option[] = [{ id: "center", label: "Center" }, { id: "top", label: "Higher" }, { id: "bottom", label: "Lower" }];
export const TEXT_ALIGNS: Option[] = [{ id: "center", label: "Center" }, { id: "start", label: "Side" }];
