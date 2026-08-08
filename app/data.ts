// Everything here is hardcoded. No backend, no persistence, no fetch.
//
// Business type is the top-level switch: BUSINESSES[bizId] holds the whole
// demo — fields, catalogue, customers, conversations. Nothing below this
// file branches on business type; components just read what they are given.

export const C = {
  header: "#075E54", // WhatsApp header green
  statusBar: "#054C44", // header, darkened
  accent: "#25D366", // accent / FAB green
  teal: "#128C7E",
  bubbleOut: "#DCF8C6", // outgoing bubble
  bubbleIn: "#FFFFFF", // incoming bubble
  chatBg: "#ECE5DD", // chat background
  ink: "#111B21", // primary text
  sub: "#667781", // secondary text
  muted: "#B4BDC2", // "not set"
  divider: "#E9EDEF",
  panel: "#F0F2F5",
  tick: "#53BDEB", // read receipt blue
  unpaid: "#C0392B",
  progress: "#B26A00",
} as const;

/** Mix a hex toward white (amt > 0) or black (amt < 0). */
export function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  const t = amt < 0 ? 0 : 255;
  const p = Math.abs(amt);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) =>
    Math.round((t - v) * p + v)
  );
  return `#${ch.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/* ── Types ────────────────────────────────────────────────────────── */

export type BizId = "boutique" | "cakes" | "coaching";
export type ShotKind = "garment" | "cake" | "course";

export type FieldDef = {
  key: string;
  label: string;
  icon: string;
  /** Renders the value as labelled chips, split on "/". */
  chipLabels?: string[];
};

export type Msg = {
  id: string;
  from: "them" | "me";
  text: string;
  time: string;
};

export type Order = {
  id: string;
  product: string;
  variant: string;
  hex: string;
  price: number;
  stage: string;
  payment: "Paid" | "Unpaid" | "Part paid";
  date: string;
};

export type Label = { id: string; text: string; colour: string };

/** WhatsApp Business ships with these five. */
export const DEFAULT_LABELS: Label[] = [
  { id: "new_customer", text: "New Customer", colour: "#D95F5F" },
  { id: "new_order", text: "New Order", colour: "#E8A317" },
  { id: "pending_payment", text: "Pending Payment", colour: "#7E57C2" },
  { id: "paid", text: "Paid", colour: "#1B9E4B" },
  { id: "order_complete", text: "Order Complete", colour: "#2B7FD4" },
];

/** Swatches offered when a business creates its own label. */
export const LABEL_COLOURS = [
  "#D95F5F",
  "#E8A317",
  "#7E57C2",
  "#1B9E4B",
  "#2B7FD4",
  "#C2569E",
  "#0E9BA6",
  "#B5651D",
];

export type Customer = {
  id: string;
  name: string;
  tint: string;
  phone: string;
  status: string;
  time: string; // chat-list timestamp
  unread?: number;
  /** Label ids, resolved against DEFAULT_LABELS + the business's own. */
  labels: string[];
  thread: Msg[];
  /** Keyed by FieldDef.key. Missing or "" means the field is empty. */
  details: Record<string, string>;
  /** Field keys the owner already tagged out of the chat. */
  fromChat?: string[];
  orders: Order[];
};

/** One colour / flavour / batch, with the sub-options available for it. */
export type Variant = {
  name: string;
  hex: string;
  options: string[];
  /** Defaults to SHOTS_PER_VARIANT. Only set by products made in-session. */
  photos?: number;
};

export type Product = {
  id: string;
  name: string;
  price: number;
  code: string;
  hex: string;
  desc?: string;
  variants: Variant[];
  optionSet: string[];
};

export type Business = {
  id: BizId;
  label: string;
  tagline: string;
  kind: ShotKind;
  /** "Colour" / "Flavour" / "Batch" */
  variantLabel: string;
  variantPlural: string;
  /** "Size" / "Weight" / "Duration" */
  optionLabel: string;
  optionPlural: string;
  stages: string[];
  fields: FieldDef[];
  /** Custom labels this business has created, on top of the five defaults. */
  labels: Label[];
  catalogue: Product[];
  customers: Customer[];
  searchHints: string[];
};

export const PAYMENTS = ["Unpaid", "Part paid", "Paid"] as const;
export const SHOTS_PER_VARIANT = 5;

/* ── Terse constructors, so the data below stays readable ─────────── */

let _m = 0;
const them = (text: string, time: string): Msg => ({
  id: `m${++_m}`,
  from: "them",
  text,
  time,
});
const me = (text: string, time: string): Msg => ({
  id: `m${++_m}`,
  from: "me",
  text,
  time,
});

let _o = 0;
const ord = (
  product: string,
  variant: string,
  hex: string,
  price: number,
  stage: string,
  payment: Order["payment"],
  date: string
): Order => ({ id: `o${++_o}`, product, variant, hex, price, stage, payment, date });

/* ══ Boutique ═══════════════════════════════════════════════════════ */

const BOUTIQUE_COLOURS: Variant[] = [
  { name: "Red", hex: "#B3272D", options: ["S", "M", "L"] },
  { name: "Blue", hex: "#2B4C8C", options: ["M"] },
  { name: "Black", hex: "#22242A", options: ["S", "M", "L", "XL"] },
  { name: "Green", hex: "#1F6B4A", options: ["M", "L"] },
  { name: "White", hex: "#EFEAE1", options: ["S", "M", "XL"] },
];

const boutique: Business = {
  id: "boutique",
  label: "Boutique",
  tagline: "Tailoring & ethnic wear",
  kind: "garment",
  variantLabel: "Colour",
  variantPlural: "colours",
  optionLabel: "Size",
  optionPlural: "sizes",
  stages: ["Enquiry", "In progress", "Dispatched", "Delivered"],
  fields: [
    {
      key: "measurements",
      label: "Measurements",
      icon: "ruler",
      chipLabels: ["Bust", "Waist", "Length"],
    },
    { key: "address", label: "Address", icon: "pin" },
    { key: "material", label: "Material preference", icon: "hanger" },
    { key: "buys", label: "Buys during", icon: "calendar" },
    { key: "age", label: "Age group", icon: "person" },
  ],
  searchHints: ["unpaid", "red", "size M", "Satellite", "Diwali"],
  labels: [
    { id: "repeat", text: "Repeat customer", colour: "#0E9BA6" },
    { id: "bridal", text: "Bridal", colour: "#C2569E" },
    { id: "vip", text: "VIP", colour: "#B5651D" },
  ],
  catalogue: [
    {
      id: "b1",
      name: "Cotton Anarkali Kurta",
      price: 2400,
      code: "CAK-240",
      hex: "#B3272D",
      desc: 'Straight-cut cotton anarkali with churidar. Length 42".',
      variants: BOUTIQUE_COLOURS,
      optionSet: ["S", "M", "L", "XL"],
    },
    {
      id: "b2",
      name: "Georgette Anarkali",
      price: 4200,
      code: "GAN-420",
      hex: "#9C3B6B",
      desc: "Flared georgette anarkali with dupatta.",
      optionSet: ["S", "M", "L", "XL"],
      variants: [
        { name: "Maroon", hex: "#7B2D3A", options: ["S", "M", "L"] },
        { name: "Navy", hex: "#2B3A5C", options: ["M", "L", "XL"] },
        { name: "Rose", hex: "#C2569E", options: ["S", "M"] },
      ],
    },
    {
      id: "b3",
      name: "Silk Saree",
      price: 8500,
      code: "SLK-850",
      hex: "#1F6B4A",
      desc: "Pure silk saree with unstitched blouse piece.",
      optionSet: ["32", "34", "36", "38"],
      variants: [
        { name: "Green", hex: "#1F6B4A", options: ["32", "34", "36"] },
        { name: "Gold", hex: "#C9A227", options: ["34", "36", "38"] },
        { name: "Maroon", hex: "#7B2D3A", options: ["36", "38"] },
      ],
    },
    {
      id: "b4",
      name: "Lehenga Choli",
      price: 1800,
      code: "LEH-180",
      hex: "#C46A2E",
      desc: "Cotton lehenga with mirror work choli.",
      optionSet: ["S", "M", "L", "XL"],
      variants: [
        { name: "Orange", hex: "#C46A2E", options: ["S", "M"] },
        { name: "Blue", hex: "#2B4C8C", options: ["M", "L"] },
        { name: "Pink", hex: "#C2569E", options: ["S", "M", "L"] },
      ],
    },
  ],
  customers: [
    {
      id: "priya",
      name: "Priya Shah",
      tint: "#8C6D62",
      phone: "+91 98250 41xxx",
      status: "online",
      time: "10:07",
      unread: 2,
      labels: ["repeat", "bridal"],
      thread: [
        them("Didi anarkali chahiye tha", "10:01"),
        me("Sure, size bhej dijiye", "10:02"),
        them("Bust 36, waist 30, length 42", "10:05"),
        me("Noted, colour?", "10:06"),
        them("Red", "10:07"),
        them("Diwali tak mil jayega na?", "10:07"),
      ],
      details: {
        measurements: "36 / 30 / 42",
        address: "Satellite, Ahmedabad",
        material: "Cotton, traditional",
        buys: "Diwali, weddings",
        age: "25–34",
      },
      fromChat: ["measurements"],
      orders: [
        ord("Anarkali", "Red · Size M", "#B3272D", 4200, "Delivered", "Paid", "18 Oct"),
        ord("Silk saree", "Green", "#1F6B4A", 8500, "Delivered", "Paid", "2 Nov"),
        ord("Cotton kurta", "Blue · Size M", "#2B4C8C", 2400, "In progress", "Unpaid", "6 Nov"),
      ],
    },
    {
      id: "meera",
      name: "Meera Patel",
      tint: "#5C6BC0",
      phone: "+91 99045 77xxx",
      status: "last seen today at 09:44",
      time: "09:41",
      unread: 1,
      labels: ["new_customer"],
      thread: [
        them("Didi lehenga ka order karna tha", "09:30"),
        me("Zaroor, konsa colour?", "09:32"),
        them("Blue wala bhejo please", "09:35"),
        me("Theek hai. Delivery address bhej dijiye", "09:38"),
        them("B-402 Shalin Residency, Bopal, Ahmedabad 380058", "09:41"),
      ],
      details: {
        measurements: "34 / 28 / 40",
        address: "", // sitting in the chat, not saved yet
        material: "Georgette, party wear",
        buys: "Weddings",
        age: "18–24",
      },
      orders: [
        ord("Lehenga", "Blue · Size S", "#2B4C8C", 1800, "In progress", "Unpaid", "4 Nov"),
      ],
    },
    {
      id: "anjali",
      name: "Anjali Desai",
      tint: "#00897B",
      phone: "+91 98795 12xxx",
      status: "last seen yesterday at 20:12",
      time: "Yesterday",
      labels: ["pending_payment", "repeat"],
      thread: [
        me("Anjali ji, saree set ready hai", "18:40"),
        them("Bahut sundar! Kab pickup kar sakti hoon?", "18:52"),
        me("Kabhi bhi aa jaiye. Payment pending hai ₹7,850", "18:55"),
        them("Payment kal kar dungi", "19:02"),
        me("Ji bilkul, no problem 👍", "19:03"),
      ],
      details: {
        measurements: "38 / 32 / 44",
        address: "Vastrapur, Ahmedabad",
        material: "Silk, festive",
        buys: "Navratri, weddings",
        age: "35–44",
      },
      orders: [
        ord("Saree set", "Green", "#1F6B4A", 6200, "Dispatched", "Unpaid", "1 Nov"),
        ord("Chikankari kurti", "White · Size L", "#D9CFC0", 1650, "Delivered", "Unpaid", "24 Oct"),
        ord("Anarkali", "Black · Size L", "#22242A", 4200, "Delivered", "Paid", "12 Oct"),
      ],
    },
    {
      id: "kavita",
      name: "Kavita Joshi",
      tint: "#AD6A9E",
      phone: "+91 97140 63xxx",
      status: "last seen yesterday at 17:30",
      time: "Yesterday",
      unread: 3,
      labels: ["new_customer"],
      thread: [
        them("Hello, aapka shop Satellite mein hai?", "17:20"),
        me("Ji haan, Satellite mein hai", "17:24"),
        them("Didi ye available hai?", "17:28"),
        them("Cotton kurta, blue colour", "17:29"),
        them("Size M chahiye tha", "17:30"),
      ],
      details: {},
      orders: [],
    },
    {
      id: "ritu",
      name: "Ritu Mehta",
      tint: "#C46A4E",
      phone: "+91 98240 08xxx",
      status: "last seen Tuesday at 15:10",
      time: "Tuesday",
      labels: ["repeat", "vip"],
      thread: [
        them("Didi, last time wali kurti bahut acchi thi", "14:40"),
        me("Thank you Ritu ji! Nayi stock aa gayi hai", "14:44"),
        them("Photo bhejiye please", "14:46"),
        me("Abhi bhejti hoon, 5 naye colour aaye hain", "14:48"),
        them("Thank you!", "15:02"),
        me("Welcome ji 🙏", "15:10"),
      ],
      details: {
        measurements: "40 / 34 / 46",
        address: "Prahlad Nagar, Ahmedabad",
        material: "Cotton, daily wear",
        buys: "Diwali, Raksha Bandhan, birthdays",
        age: "45–54",
      },
      orders: [
        ord("Cotton kurta", "White · Size L", "#EFEAE1", 2400, "Delivered", "Paid", "2 Nov"),
        ord("Silk saree", "Red · Free size", "#B3272D", 8500, "Delivered", "Paid", "14 Sep"),
        ord("Chikankari kurti", "Green · Size L", "#1F6B4A", 1650, "Delivered", "Paid", "3 Aug"),
        ord("Anarkali", "Black · Size L", "#22242A", 4200, "Delivered", "Paid", "20 Jun"),
        ord("Saree set", "Blue · Free size", "#2B4C8C", 6200, "Delivered", "Paid", "11 May"),
        ord("Cotton kurta", "Green · Size L", "#1F6B4A", 2400, "Delivered", "Paid", "28 Mar"),
      ],
    },
    {
      id: "sneha",
      name: "Sneha Trivedi",
      tint: "#4E7A9E",
      phone: "+91 90999 24xxx",
      status: "last seen Tuesday at 11:20",
      time: "Tuesday",
      unread: 2,
      labels: ["new_order"],
      thread: [
        them("Didi order ka kya status hai?", "10:50"),
        me("Stitching chal rahi hai, 3 din mein ready", "10:55"),
        them("Ok. Size chart bhejiye", "11:02"),
        me("Bhej rahi hoon", "11:04"),
        them("Aur delivery Satellite mein ho jayegi?", "11:18"),
        them("Address bhej diya tha na?", "11:20"),
      ],
      details: {
        measurements: "36 / 31 / 41",
        address: "Satellite, Ahmedabad",
        material: "Cotton, office wear",
        buys: "Birthdays",
        age: "25–34",
      },
      orders: [
        ord("Cotton kurta", "Red · Size M", "#B3272D", 2400, "In progress", "Part paid", "5 Nov"),
      ],
    },
  ],
};

/* ══ Cake shop ══════════════════════════════════════════════════════ */

const CAKE_FLAVOURS: Variant[] = [
  { name: "Chocolate", hex: "#5B3A29", options: ["500g", "1kg", "1.5kg", "2kg"] },
  { name: "Butterscotch", hex: "#C68A3E", options: ["500g", "1kg"] },
  { name: "Red Velvet", hex: "#A8202E", options: ["1kg", "1.5kg", "2kg"] },
  { name: "Pineapple", hex: "#E3C25A", options: ["500g", "1kg", "1.5kg"] },
  { name: "Black Forest", hex: "#33241F", options: ["1kg", "2kg"] },
];

const cakes: Business = {
  id: "cakes",
  label: "Cake shop",
  tagline: "Home bakery & custom cakes",
  kind: "cake",
  variantLabel: "Flavour",
  variantPlural: "flavours",
  optionLabel: "Weight",
  optionPlural: "weights",
  stages: ["Enquiry", "Baking", "Out for delivery", "Delivered"],
  fields: [
    { key: "eggless", label: "Eggless", icon: "egg" },
    { key: "cream", label: "Cream preference", icon: "droplet" },
    { key: "address", label: "Delivery address", icon: "pin" },
    { key: "occasion", label: "Occasion", icon: "gift" },
    { key: "allergies", label: "Allergies", icon: "warning" },
  ],
  searchHints: ["unpaid", "eggless", "chocolate", "1kg", "birthday"],
  labels: [
    { id: "repeat", text: "Repeat customer", colour: "#0E9BA6" },
    { id: "eggless", text: "Eggless only", colour: "#7A8B3D" },
    { id: "corporate", text: "Corporate", colour: "#C2569E" },
    { id: "vip", text: "VIP", colour: "#B5651D" },
  ],
  catalogue: [
    {
      id: "c1",
      name: "Chocolate Truffle Cake",
      price: 850,
      code: "CTC-850",
      hex: "#5B3A29",
      desc: "Belgian chocolate truffle, layered sponge.",
      variants: CAKE_FLAVOURS,
      optionSet: ["500g", "1kg", "1.5kg", "2kg"],
    },
    {
      id: "c2",
      name: "Jar Cake",
      price: 450,
      code: "RVJ-450",
      hex: "#A8202E",
      desc: "Layered jar cakes, chilled. Sold in sets.",
      optionSet: ["Set of 2", "Set of 4", "Set of 6"],
      variants: [
        { name: "Red Velvet", hex: "#A8202E", options: ["Set of 2", "Set of 4", "Set of 6"] },
        { name: "Chocolate", hex: "#5B3A29", options: ["Set of 4", "Set of 6"] },
        { name: "Blueberry", hex: "#4A5B9E", options: ["Set of 2", "Set of 4"] },
      ],
    },
    {
      id: "c3",
      name: "Brownie Box",
      price: 850,
      code: "BRW-850",
      hex: "#4A3226",
      desc: "Dense fudge brownies, baked fresh daily.",
      optionSet: ["Box of 6", "Box of 9", "Box of 12"],
      variants: [
        { name: "Classic", hex: "#4A3226", options: ["Box of 6", "Box of 9", "Box of 12"] },
        { name: "Walnut", hex: "#7A5C4F", options: ["Box of 6", "Box of 12"] },
        { name: "Fudge", hex: "#33241F", options: ["Box of 9", "Box of 12"] },
      ],
    },
    {
      id: "c4",
      name: "Pastry Box",
      price: 480,
      code: "PPS-480",
      hex: "#E3C25A",
      desc: "Fresh cream pastries, boxed to order.",
      optionSet: ["Set of 4", "Set of 6", "Set of 12"],
      variants: [
        { name: "Pineapple", hex: "#E3C25A", options: ["Set of 4", "Set of 6", "Set of 12"] },
        { name: "Mango", hex: "#E0A030", options: ["Set of 4", "Set of 6"] },
        { name: "Strawberry", hex: "#C2569E", options: ["Set of 6", "Set of 12"] },
      ],
    },
  ],
  customers: [
    {
      id: "rohan",
      name: "Rohan Mehta",
      tint: "#7A5C4F",
      phone: "+91 98253 66xxx",
      status: "online",
      time: "10:20",
      unread: 2,
      labels: ["repeat", "eggless"],
      thread: [
        them("Bhai birthday cake chahiye Saturday ko", "10:12"),
        me("Sure! Kitne kg aur konsa flavour?", "10:14"),
        them("1kg chocolate truffle", "10:15"),
        them("Eggless chahiye, aur cream kam rakhna", "10:16"),
        me("Note kar liya. Naam likhwana hai cake pe?", "10:18"),
        them("Haan — Happy Birthday Aarohi", "10:19"),
        them("Aur delivery 6 baje tak ho jaye", "10:20"),
      ],
      details: {
        eggless: "Always eggless",
        cream: "Less cream, not too sweet",
        address: "Bodakdev, Ahmedabad",
        occasion: "Birthdays, anniversaries",
        allergies: "No nuts",
      },
      fromChat: ["eggless"],
      orders: [
        ord("Chocolate Truffle Cake", "Chocolate · 1kg", "#5B3A29", 850, "Delivered", "Paid", "12 Oct"),
        ord("Jar Cake", "Red Velvet · Set of 4", "#A8202E", 450, "Delivered", "Paid", "28 Oct"),
        ord("Chocolate Truffle Cake", "Black Forest · 1.5kg", "#33241F", 1250, "Baking", "Unpaid", "6 Nov"),
      ],
    },
    {
      id: "divya",
      name: "Divya Nair",
      tint: "#5C6BC0",
      phone: "+91 99786 41xxx",
      status: "last seen today at 09:35",
      time: "09:31",
      unread: 1,
      labels: ["new_customer"],
      thread: [
        them("Hi, anniversary cake order karna tha", "09:22"),
        me("Congratulations! Flavour aur weight?", "09:24"),
        them("Butterscotch, 500g", "09:26"),
        me("Delivery address bhej dijiye", "09:28"),
        them("12 Sunrise Apartments, Navrangpura, Ahmedabad 380009", "09:31"),
      ],
      details: {
        eggless: "No preference",
        cream: "Extra cream",
        address: "", // sitting in the chat, not saved yet
        occasion: "Anniversary",
        allergies: "",
      },
      orders: [
        ord("Chocolate Truffle Cake", "Butterscotch · 500g", "#C68A3E", 520, "Enquiry", "Unpaid", "8 Nov"),
      ],
    },
    {
      id: "farhan",
      name: "Farhan Ali",
      tint: "#00897B",
      phone: "+91 98240 55xxx",
      status: "last seen yesterday at 21:04",
      time: "Yesterday",
      labels: ["pending_payment", "corporate"],
      thread: [
        me("Farhan bhai, dono cakes deliver ho gaye", "20:30"),
        them("Ji bilkul, sabko bahut pasand aaye", "20:44"),
        me("Payment pending hai — ₹2,450 total", "20:50"),
        them("Kal transfer kar dunga pakka", "21:00"),
        me("Theek hai bhai 👍", "21:04"),
      ],
      details: {
        eggless: "Eggless for office orders",
        cream: "Standard",
        address: "Prahlad Nagar, Ahmedabad",
        occasion: "Office parties",
        allergies: "None",
      },
      orders: [
        ord("Chocolate Truffle Cake", "Chocolate · 2kg", "#5B3A29", 1600, "Delivered", "Unpaid", "3 Nov"),
        ord("Brownie Box", "Classic · Box of 12", "#4A3226", 850, "Delivered", "Unpaid", "3 Nov"),
        ord("Pastry Box", "Pineapple · Set of 6", "#E3C25A", 480, "Delivered", "Paid", "18 Oct"),
      ],
    },
    {
      id: "sunita",
      name: "Sunita Rao",
      tint: "#AD6A9E",
      phone: "+91 90333 17xxx",
      status: "last seen yesterday at 16:02",
      time: "Yesterday",
      unread: 3,
      labels: ["new_customer"],
      thread: [
        them("Hello, aap eggless cake banate ho?", "15:48"),
        me("Ji haan, sab flavours mein", "15:52"),
        them("Red velvet 1kg ka kya rate hai?", "15:58"),
        them("Aur delivery Satellite mein hoti hai?", "16:00"),
        them("Sunday ke liye chahiye tha", "16:02"),
      ],
      details: {},
      orders: [],
    },
    {
      id: "karthik",
      name: "Karthik Iyer",
      tint: "#C46A4E",
      phone: "+91 98795 90xxx",
      status: "last seen Tuesday at 12:30",
      time: "Tuesday",
      labels: ["repeat", "vip"],
      thread: [
        them("Same as last time, Sunday ko", "11:50"),
        me("1kg black forest, eggless — confirm?", "11:54"),
        them("Perfect 👌", "11:56"),
        me("Ho jayega. 5 baje pickup?", "12:00"),
        them("Haan, thank you!", "12:20"),
        me("Welcome sir 🙏", "12:30"),
      ],
      details: {
        eggless: "Always eggless",
        cream: "Less sugar",
        address: "Thaltej, Ahmedabad",
        occasion: "Monthly family dinner",
        allergies: "No nuts, no gelatin",
      },
      orders: [
        ord("Chocolate Truffle Cake", "Black Forest · 1kg", "#33241F", 900, "Delivered", "Paid", "3 Nov"),
        ord("Chocolate Truffle Cake", "Chocolate · 1kg", "#5B3A29", 850, "Delivered", "Paid", "6 Oct"),
        ord("Brownie Box", "Walnut · Box of 12", "#7A5C4F", 880, "Delivered", "Paid", "8 Sep"),
        ord("Chocolate Truffle Cake", "Pineapple · 1.5kg", "#E3C25A", 1100, "Delivered", "Paid", "4 Aug"),
        ord("Pastry Box", "Mango · Set of 4", "#E0A030", 380, "Delivered", "Paid", "7 Jul"),
        ord("Chocolate Truffle Cake", "Red Velvet · 2kg", "#A8202E", 1700, "Delivered", "Paid", "2 Jun"),
      ],
    },
    {
      id: "neha",
      name: "Neha Bansal",
      tint: "#4E7A9E",
      phone: "+91 97250 38xxx",
      status: "last seen Tuesday at 18:40",
      time: "Tuesday",
      unread: 2,
      labels: ["new_order"],
      thread: [
        them("Cake ka status kya hai?", "18:02"),
        me("Bake ho chuka hai, decoration chal rahi hai", "18:08"),
        them("Photo bhej sakte ho?", "18:12"),
        me("Ji, 1 ghante mein bhejta hoon", "18:15"),
        them("Ok, aur naam spelling check kar lena", "18:38"),
        them("N-E-H-A, Happy Birthday Neha", "18:40"),
      ],
      details: {
        eggless: "Eggless",
        cream: "Standard",
        address: "Vastrapur, Ahmedabad",
        occasion: "Birthday",
        allergies: "None",
      },
      orders: [
        ord("Chocolate Truffle Cake", "Pineapple · 1kg", "#E3C25A", 780, "Baking", "Part paid", "7 Nov"),
      ],
    },
  ],
};

/* ══ Coaching class ═════════════════════════════════════════════════ */

const COACHING_BATCHES: Variant[] = [
  { name: "Morning", hex: "#E0A030", options: ["3 months", "6 months", "1 year"] },
  { name: "Afternoon", hex: "#2E86C1", options: ["6 months", "1 year"] },
  { name: "Evening", hex: "#6C4AB6", options: ["3 months", "6 months", "1 year"] },
  { name: "Weekend", hex: "#1F8A5F", options: ["6 months"] },
];

const coaching: Business = {
  id: "coaching",
  label: "Coaching class",
  tagline: "JEE / NEET tuition",
  kind: "course",
  variantLabel: "Batch",
  variantPlural: "batches",
  optionLabel: "Duration",
  optionPlural: "durations",
  stages: ["Enquiry", "Enrolled", "Ongoing", "Completed"],
  fields: [
    { key: "batch", label: "Batch", icon: "clock" },
    { key: "fees", label: "Fee status", icon: "rupee" },
    { key: "parent", label: "Parent contact", icon: "call" },
    { key: "subjects", label: "Subjects", icon: "book" },
    { key: "attendance", label: "Attendance", icon: "checkcircle" },
  ],
  searchHints: ["unpaid", "morning", "physics", "6 months", "pending"],
  labels: [
    { id: "regular", text: "Regular", colour: "#0E9BA6" },
    { id: "topper", text: "Topper", colour: "#7A8B3D" },
    { id: "morning_batch", text: "Morning batch", colour: "#C2569E" },
    { id: "evening_batch", text: "Evening batch", colour: "#B5651D" },
  ],
  catalogue: [
    {
      id: "k1",
      name: "JEE Foundation Course",
      price: 18000,
      code: "JEE-180",
      hex: "#2E86C1",
      desc: "Class 11–12 JEE foundation. Live classes, weekly tests.",
      variants: COACHING_BATCHES,
      optionSet: ["3 months", "6 months", "1 year"],
    },
    {
      id: "k2",
      name: "NEET Crash Course",
      price: 15000,
      code: "NET-150",
      hex: "#2E86C1",
      desc: "Intensive NEET revision with daily mock tests.",
      optionSet: ["3 months", "6 months", "1 year"],
      variants: [
        { name: "Morning", hex: "#E0A030", options: ["3 months", "6 months"] },
        { name: "Afternoon", hex: "#2E86C1", options: ["6 months"] },
        { name: "Weekend", hex: "#1F8A5F", options: ["3 months", "6 months"] },
      ],
    },
    {
      id: "k3",
      name: "Class 10 Maths",
      price: 9000,
      code: "X10-090",
      hex: "#E0A030",
      desc: "Board-focused maths with weekly worksheets.",
      optionSet: ["3 months", "6 months", "1 year"],
      variants: [
        { name: "Morning", hex: "#E0A030", options: ["6 months", "1 year"] },
        { name: "Evening", hex: "#6C4AB6", options: ["3 months", "6 months", "1 year"] },
        { name: "Weekend", hex: "#1F8A5F", options: ["6 months"] },
      ],
    },
    {
      id: "k4",
      name: "Olympiad Prep",
      price: 12000,
      code: "OLY-120",
      hex: "#6C4AB6",
      desc: "Maths and science olympiad training.",
      optionSet: ["3 months", "6 months", "1 year"],
      variants: [
        { name: "Evening", hex: "#6C4AB6", options: ["3 months", "6 months"] },
        { name: "Weekend", hex: "#1F8A5F", options: ["6 months", "1 year"] },
      ],
    },
  ],
  customers: [
    {
      id: "aarav",
      name: "Aarav Sharma",
      tint: "#4E7A9E",
      phone: "+91 98250 77xxx",
      status: "online",
      time: "16:10",
      unread: 2,
      labels: ["regular", "morning_batch"],
      thread: [
        them("Sir JEE foundation batch join karna hai", "16:02"),
        me("Welcome! Morning ya evening batch?", "16:04"),
        them("Morning better rahega", "16:05"),
        them("Papa ka number 98xxx hai, fees ke liye", "16:06"),
        me("Noted. 6 months ka batch ₹18,000 hai", "16:08"),
        them("Theek hai sir, kal aa jaunga", "16:09"),
        them("Physics aur Maths dono chahiye", "16:10"),
      ],
      details: {
        batch: "Morning · 7–9 am",
        fees: "Paid till Dec",
        parent: "Rajesh Sharma · 98250 41xxx",
        subjects: "Physics, Maths",
        attendance: "92% this term",
      },
      fromChat: ["parent"],
      orders: [
        ord("JEE Foundation Course", "Morning · 6 months", "#E0A030", 18000, "Ongoing", "Paid", "1 Jul"),
        ord("Class 10 Maths", "Evening · 1 year", "#6C4AB6", 9000, "Completed", "Paid", "4 Apr"),
        ord("Olympiad Prep", "Weekend · 6 months", "#1F8A5F", 12000, "Enrolled", "Unpaid", "5 Nov"),
      ],
    },
    {
      id: "ishita",
      name: "Ishita Gupta",
      tint: "#AD6A9E",
      phone: "+91 99745 22xxx",
      status: "last seen today at 15:20",
      time: "15:14",
      unread: 1,
      labels: ["new_customer"],
      thread: [
        them("Sir mujhe class 10 maths batch chahiye", "15:02"),
        me("Sure. Morning ya evening?", "15:05"),
        them("Evening, school ke baad", "15:08"),
        me("Parent ka contact bhej dijiye records ke liye", "15:11"),
        them("Mummy ka number 99745 22xxx hai", "15:14"),
      ],
      details: {
        batch: "Evening · 6–8 pm",
        fees: "Pending",
        parent: "", // sitting in the chat, not saved yet
        subjects: "Maths",
        attendance: "",
      },
      orders: [
        ord("Class 10 Maths", "Evening · 6 months", "#6C4AB6", 9000, "Enrolled", "Unpaid", "7 Nov"),
      ],
    },
    {
      id: "vivek",
      name: "Vivek Menon",
      tint: "#00897B",
      phone: "+91 98795 30xxx",
      status: "last seen yesterday at 19:22",
      time: "Yesterday",
      labels: ["pending_payment"],
      thread: [
        me("Vivek, do installments pending hain", "18:50"),
        them("Sir kitna hai total?", "19:00"),
        me("₹21,000 — NEET crash aur olympiad", "19:04"),
        them("Papa se baat karke kal bata dunga", "19:18"),
        me("Theek hai, jaldi karna 👍", "19:22"),
      ],
      details: {
        batch: "Afternoon · 2–4 pm",
        fees: "₹21,000 pending",
        parent: "Suresh Menon · 98795 30xxx",
        subjects: "Physics, Chemistry, Biology",
        attendance: "78% this term",
      },
      orders: [
        ord("NEET Crash Course", "Afternoon · 1 year", "#2E86C1", 15000, "Ongoing", "Unpaid", "2 Aug"),
        ord("Olympiad Prep", "Weekend · 6 months", "#1F8A5F", 6000, "Enrolled", "Unpaid", "1 Nov"),
        ord("JEE Foundation Course", "Morning · 3 months", "#E0A030", 9000, "Completed", "Paid", "10 Mar"),
      ],
    },
    {
      id: "tanya",
      name: "Tanya Kapoor",
      tint: "#C46A4E",
      phone: "+91 90999 64xxx",
      status: "last seen yesterday at 14:10",
      time: "Yesterday",
      unread: 3,
      labels: ["new_customer"],
      thread: [
        them("Hello sir, admission open hai?", "13:50"),
        me("Ji haan, JEE foundation ke liye", "13:56"),
        them("Timings kya hain?", "14:02"),
        them("Aur fees kitni hai?", "14:04"),
        them("Main class 11 mein hoon", "14:10"),
      ],
      details: {},
      orders: [],
    },
    {
      id: "sid",
      name: "Siddharth Jain",
      tint: "#5C6BC0",
      phone: "+91 98240 11xxx",
      status: "last seen Tuesday at 17:45",
      time: "Tuesday",
      labels: ["regular", "topper"],
      thread: [
        them("Sir next term ka form bhej dijiye", "17:10"),
        me("Bhej diya hai email pe", "17:18"),
        them("Mil gaya, thank you sir", "17:24"),
        me("Attendance bahut acchi hai tumhari 👏", "17:30"),
        them("Thank you sir!", "17:40"),
        me("Keep it up 🙏", "17:45"),
      ],
      details: {
        batch: "Morning · 7–9 am",
        fees: "Paid in full",
        parent: "Anil Jain · 98240 11xxx",
        subjects: "Physics, Chemistry, Maths",
        attendance: "97% this term",
      },
      orders: [
        ord("JEE Foundation Course", "Morning · 1 year", "#E0A030", 32000, "Ongoing", "Paid", "1 Apr"),
        ord("Olympiad Prep", "Weekend · 6 months", "#1F8A5F", 12000, "Completed", "Paid", "6 Jan"),
        ord("Class 10 Maths", "Evening · 6 months", "#6C4AB6", 7500, "Completed", "Paid", "2 Nov"),
        ord("Olympiad Prep", "Evening · 3 months", "#6C4AB6", 6000, "Completed", "Paid", "5 Aug"),
        ord("NEET Crash Course", "Afternoon · 6 months", "#2E86C1", 15000, "Completed", "Paid", "3 Feb"),
        ord("Class 10 Maths", "Morning · 1 year", "#E0A030", 9000, "Completed", "Paid", "4 Apr"),
      ],
    },
    {
      id: "riya",
      name: "Riya Chauhan",
      tint: "#8C6D62",
      phone: "+91 97250 88xxx",
      status: "last seen Tuesday at 20:05",
      time: "Tuesday",
      unread: 2,
      labels: ["new_order", "evening_batch"],
      thread: [
        them("Sir test result kab aayega?", "19:30"),
        me("Kal shaam tak upload ho jayega", "19:36"),
        them("Ok sir. Aur weekend batch mein shift ho sakti hoon?", "19:44"),
        me("Haan, next month se possible hai", "19:50"),
        them("Theek hai sir", "20:02"),
        them("Fees ka difference kitna hoga?", "20:05"),
      ],
      details: {
        batch: "Evening · 6–8 pm",
        fees: "Paid till Jan",
        parent: "Meena Chauhan · 97250 88xxx",
        subjects: "Maths, Chemistry",
        attendance: "85% this term",
      },
      orders: [
        ord("JEE Foundation Course", "Evening · 6 months", "#6C4AB6", 18000, "Ongoing", "Part paid", "1 Oct"),
      ],
    },
  ],
};

/* ══ The switch ═════════════════════════════════════════════════════ */

export const BUSINESSES: Record<BizId, Business> = { boutique, cakes, coaching };
export const BIZ_IDS: BizId[] = ["boutique", "cakes", "coaching"];

/* ── Derived helpers, so components stay dumb ─────────────────────── */

export const preview = (c: Customer) => c.thread[c.thread.length - 1].text;

export const heroProduct = (b: Business) => b.catalogue[0];

export const photoCount = (p: Product) =>
  p.variants.reduce((a, v) => a + (v.photos ?? SHOTS_PER_VARIANT), 0);

export function orderTotals(orders: Order[]) {
  const total = orders.reduce((a, o) => a + o.price, 0);
  const unpaid = orders
    .filter((o) => o.payment !== "Paid")
    .reduce((a, o) => a + o.price, 0);
  return { count: orders.length, total, unpaid };
}

/** Everything about a customer that search can hit. */
export type Hit = { label: string; display: string; match: string; price?: number };

export function hitsFor(
  c: Customer,
  fields: FieldDef[],
  details: Record<string, string>
): Hit[] {
  const out: Hit[] = [];
  for (const f of fields) {
    const v = details[f.key];
    if (v) out.push({ label: f.label, display: v, match: `${f.label} ${v}` });
  }
  for (const o of c.orders) {
    const display = `${o.product} · ${o.variant} · ${o.payment.toLowerCase()}`;
    out.push({
      label: "Order",
      display,
      match: `${o.product} ${o.variant} ${o.stage} ${o.payment} ${o.price}`,
      price: o.price,
    });
  }
  return out;
}
