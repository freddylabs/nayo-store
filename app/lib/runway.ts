import type { Product } from "@/app/data/products";

export interface RunwayPiece {
  id: string;
  name: string;
  price: number;
  product: Product;
  src: string;
  /** Photos sit in a round white rim; cut-outs stand on their own. */
  round?: boolean;
}

export interface RunwayLook {
  id: string;
  name: string;
  src: string;
  /** The shop item, if it is one. */
  product?: Product;
  /** Shown in a round white rim, like the food. */
  round?: boolean;
  /** Width over height of the picture. */
  ratio: number;
  /** Height and distance off the floor, as shares of a standing person. */
  tall: number;
  lift: number;
  /** The two pieces shown beside this look. */
  pieces: RunwayPiece[];
}

const dress = { tall: 0.86, lift: 0.05 };
const person = { tall: 1, lift: 0 };
const socks = { tall: 0.62, lift: 0.1 };
const plate = { tall: 0.5, lift: 0.18, ratio: 1, round: true };

interface Stop {
  /** Picture name. */
  src: string;
  ratio: number;
  tall: number;
  lift: number;
  round?: boolean;
  /** The shop photo this stop is for. Without one, it is a person in a scrub colour the shop does not list. */
  photo?: string;
  name?: string;
  /** Shop photos of what goes with it. */
  with: string[];
}

const DRESS_TEAL_GREEN = "/health-nurse-dress.jpg";
const DRESS_BLACK_BEIGE = "/health-nurse-dress-neutral.jpg";
const DRESS_TURQUOISE = "/health-nurse-dress-teal.jpg";
const DRESS_EMERALD = "/health-nurse-dress-green.jpg";
const SCRUBS = "/health-scrub-charcoal.jpg";
const STETHOSCOPE = "/health-stethoscope.jpg";
const REEL = "/health-badge-reel.jpg";
const NOTEBOOK = "/health-clipboard-folio.jpg";
const LANYARD = "/health-lanyard-teal.jpg";
const KEYCHAIN = "/health-scrub-keychain.jpg";
const WRISTLET = "/health-bead-keychain.jpg";
const SOCKS_COMPRESSION = "/health-socks-compression.jpg";
const SOCKS_KNEE = "/health-socks-knee-heartbeat.jpg";
const SOCKS_CLINICAL = "/health-socks-clinical.jpg";
const SOCKS_NURSE = "/health-socks-nurse-life.jpg";
const SOCKS_HEARTBEAT = "/health-socks-heartbeat.jpg";
const SOCKS_PACK = "/health-socks-essentials.jpg";

/** The medical line, front to back: something to wear, then socks or an accessory, and so on. */
const LINE: Stop[] = [
  { ...person, src: "scrubs-sky", ratio: 564 / 1944, name: "Nayo scrubs in sky blue", with: [STETHOSCOPE, REEL] },
  { ...socks, src: "socks-clinical", ratio: 1211 / 1505, photo: SOCKS_CLINICAL, with: [SCRUBS] },
  { ...dress, src: "dress-blue", ratio: 890 / 1609, photo: DRESS_TEAL_GREEN, with: [LANYARD] },
  { src: "stethoscope", ratio: 1927 / 1527, tall: 0.46, lift: 0.16, photo: STETHOSCOPE, with: [DRESS_TEAL_GREEN] },
  { ...person, src: "scrubs-charcoal", ratio: 619 / 1937, photo: SCRUBS, with: [NOTEBOOK] },
  { ...plate, src: "badge-reel-big", photo: REEL, with: [SCRUBS] },
  { ...dress, src: "dress-beige", ratio: 878 / 1667, photo: DRESS_BLACK_BEIGE, with: [SOCKS_COMPRESSION] },
  { ...socks, src: "socks-compression", ratio: 929 / 1637, photo: SOCKS_COMPRESSION, with: [DRESS_BLACK_BEIGE] },
  { ...plate, src: "notebook-big", photo: NOTEBOOK, with: [SCRUBS] },
  { ...person, src: "scrubs-duo", ratio: 1055 / 1969, name: "Nayo scrubs in teal and burgundy", with: [SOCKS_NURSE, SOCKS_HEARTBEAT] },
  { ...plate, src: "socks-nurse-life", photo: SOCKS_NURSE, with: [SCRUBS] },
  { ...dress, src: "dress-turquoise", ratio: 1014 / 1793, photo: DRESS_TURQUOISE, with: [SOCKS_KNEE] },
  { ...socks, src: "socks-knee", ratio: 1013 / 1705, photo: SOCKS_KNEE, with: [DRESS_TURQUOISE] },
  { ...plate, src: "lanyard-big", photo: LANYARD, with: [DRESS_TURQUOISE] },
  { ...person, src: "scrubs-sage", ratio: 592 / 1905, name: "Nayo scrubs in sage", with: [SOCKS_CLINICAL, WRISTLET] },
  { ...plate, src: "wristlet-big", photo: WRISTLET, with: [DRESS_EMERALD] },
  { ...dress, src: "dress-black", ratio: 874 / 1667, photo: DRESS_BLACK_BEIGE, with: [SOCKS_PACK] },
  { ...plate, src: "socks-essentials", photo: SOCKS_PACK, with: [DRESS_BLACK_BEIGE] },
  { ...dress, src: "dress-emerald", ratio: 983 / 1726, photo: DRESS_EMERALD, with: [KEYCHAIN] },
  { ...plate, src: "keychain-big", photo: KEYCHAIN, with: [DRESS_EMERALD] },
  { ...dress, src: "dress-green", ratio: 898 / 1609, photo: DRESS_TEAL_GREEN, with: [STETHOSCOPE] },
  { ...plate, src: "socks-heartbeat", photo: SOCKS_HEARTBEAT, with: [DRESS_TEAL_GREEN] },
];

/** The picture used for each shop item in the side column. */
const CARDS: Record<string, { src: string; round?: boolean }> = {
  [DRESS_TEAL_GREEN]: { src: "dress-blue" },
  [DRESS_BLACK_BEIGE]: { src: "dress-beige" },
  [DRESS_TURQUOISE]: { src: "dress-turquoise" },
  [DRESS_EMERALD]: { src: "dress-emerald" },
  [SCRUBS]: { src: "scrubs-charcoal" },
  [STETHOSCOPE]: { src: "stethoscope-big", round: true },
  [REEL]: { src: "badge-reel-big", round: true },
  [NOTEBOOK]: { src: "notebook-big", round: true },
  [LANYARD]: { src: "lanyard-big", round: true },
  [KEYCHAIN]: { src: "keychain-big", round: true },
  [WRISTLET]: { src: "wristlet-big", round: true },
  [SOCKS_COMPRESSION]: { src: "socks-compression", round: true },
  [SOCKS_KNEE]: { src: "socks-knee", round: true },
  [SOCKS_CLINICAL]: { src: "socks-clinical", round: true },
  [SOCKS_NURSE]: { src: "socks-nurse-life", round: true },
  [SOCKS_HEARTBEAT]: { src: "socks-heartbeat", round: true },
  [SOCKS_PACK]: { src: "socks-essentials", round: true },
};

/** Round photos live in /pieces, cut-outs in /cutouts. */
const file = (name: string, round?: boolean) => `/${round ? "pieces" : "cutouts"}/${name}.webp`;

/** Builds the line from what is in the shop now, so names and prices are always the live ones. */
export function getRunway(products: Product[]): RunwayLook[] {
  const byPhoto = new Map(products.map((item) => [item.image, item]));
  return LINE.flatMap(({ src, photo, name, with: extras, ...shape }) => {
    const item = photo ? byPhoto.get(photo) : undefined;
    if (photo && !item) return [];
    const card = (of: Product, picture = CARDS[of.image]): RunwayPiece => ({
      id: `${src}-${of.id}`,
      name: of.name,
      price: of.price,
      product: of,
      src: file(picture.src, picture.round),
      round: picture.round,
    });
    // Its own card first. A dress shows the colour that is in the line.
    const pieces = item ? [card(item, shape.tall === dress.tall ? { src } : undefined)] : [];
    for (const extra of extras) {
      const found = byPhoto.get(extra);
      if (found) pieces.push(card(found));
    }
    // Every look needs exactly two cards for the column to stay in step.
    if (pieces.length === 0) return [];
    while (pieces.length < 2) pieces.push({ ...pieces[0], id: `${src}-again` });
    return [{ id: src, name: item?.name ?? name ?? "", src: file(src, shape.round), ...shape, product: item, pieces }];
  });
}
