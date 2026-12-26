// Looks up a resolved image (file + credit) for a person or place slug.
// The images.json map is produced by a separate script/agent; this app only reads it.
import images from '../data/images.json'

export interface ImageEntry {
  file: string
  title: string
  /** What the picture shows, for screen readers, where the title alone does not say it. */
  alt?: string
  author: string
  license: string
  source: string
}

const IMAGES = images as Record<string, ImageEntry>

export function getImage(slug: string): ImageEntry | undefined {
  return IMAGES[slug]
}

/**
 * Pixel sizes of the pictures that are shown whole on their own page: every person, and the tall
 * places. Knowing the shape before the file arrives keeps the page from jumping.
 */
const SHAPES: Record<string, [width: number, height: number]> = {
  caleb: [520, 655], deborah: [500, 626], gideon: [960, 765], ruth: [500, 659], samson: [960, 861],
  samuel: [500, 617], saul: [500, 681], david: [500, 624], solomon: [500, 615], elijah: [500, 636],
  elisha: [431, 435], jonah: [412, 454], amos: [500, 632], hosea: [500, 793], isaiah: [397, 499],
  hezekiah: [1280, 828], josiah: [500, 734], jeremiah: [500, 629], ezekiel: [452, 600],
  daniel: [500, 634], esther: [500, 627], ezra: [500, 632], nehemiah: [500, 621], mary: [480, 602],
  'john-the-baptist': [564, 698], jesus: [500, 675], peter: [602, 478], john: [500, 685],
  'mary-magdalene': [947, 1200], stephen: [512, 642], paul: [500, 623], barnabas: [1280, 841],
  timothy: [443, 600], luke: [500, 759], james: [319, 450], 'adam-and-eve': [500, 630],
  noah: [960, 1549], abraham: [500, 627], sarah: [960, 697], isaac: [500, 630], rebekah: [338, 434],
  jacob: [795, 1000], joseph: [500, 676], job: [500, 618], moses: [531, 660], aaron: [500, 623],
  miriam: [960, 632], joshua: [539, 463], bethel: [960, 1238], babylon: [960, 1280],
  capernaum: [500, 667], 'samaria-sychar': [560, 680], damascus: [960, 1316], antioch: [960, 1344],
}

export function getShape(slug: string): [width: number, height: number] | undefined {
  return SHAPES[slug]
}

/**
 * Where to hold a tall picture inside its 4:3 card so that the person the card is about keeps their head.
 */
const CARD_FOCUS: Record<string, string> = {
  'adam-and-eve': '50% 37%', noah: '50% 11%', abraham: '50% 35%', isaac: '50% 37%',
  rebekah: '50% 40%', jacob: '50% 40%', joseph: '50% 79%', job: '50% 30%', moses: '50% 0%',
  aaron: '50% 55%', joshua: '50% 100%', miriam: '35% 50%', caleb: '50% 37%', deborah: '50% 15%',
  ruth: '50% 60%', samuel: '50% 43%', saul: '50% 18%', david: '50% 30%', solomon: '50% 33%',
  elijah: '50% 100%', elisha: '50% 35%', amos: '50% 25%', hosea: '50% 19%', isaiah: '50% 50%',
  hezekiah: '100% 50%', josiah: '50% 0%', jeremiah: '50% 45%', ezekiel: '50% 0%', daniel: '50% 60%',
  esther: '50% 75%', ezra: '50% 25%', nehemiah: '50% 75%', mary: '50% 42%',
  'john-the-baptist': '50% 35%', jesus: '50% 56%', john: '50% 26%', 'mary-magdalene': '50% 60%',
  stephen: '50% 50%', paul: '50% 30%', barnabas: '33% 50%', timothy: '50% 18%', luke: '50% 28%',
  james: '50% 15%',
}

export function getCardFocus(slug: string): string | undefined {
  return CARD_FOCUS[slug]
}
