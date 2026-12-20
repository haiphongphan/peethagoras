import paperUrl from '../assets/sprites/collectible-toilet-paper.svg'
import flyUrl from '../assets/sprites/deco-fly.svg'
import puddleUrl from '../assets/sprites/deco-pee-puddle.svg'
import stoolUrl from '../assets/sprites/deco-plastic-stool.svg'
import mascotUrl from '../assets/sprites/mascot-peeing-censored.svg'
import bellUrl from '../assets/sprites/target-bell.svg'
import bucketUrl from '../assets/sprites/target-bucket.svg'
import goldenToiletUrl from '../assets/sprites/target-golden-toilet.svg'
import toiletUrl from '../assets/sprites/target-toilet.svg'
import urinalUrl from '../assets/sprites/target-urinal.svg'
import type { TargetType } from '../engine/types.ts'

export type SpriteName = TargetType | 'mascot' | 'stool' | 'puddle' | 'paper' | 'fly'

export type Sprites = Record<SpriteName, CanvasImageSource>

/** SVG file and size of each Figma "Map kit" component used on the playfield. */
export const SPRITES: Record<SpriteName, { url: string; w: number; h: number }> = {
  mascot: { url: mascotUrl, w: 260, h: 300 },
  stool: { url: stoolUrl, w: 120, h: 80 },
  puddle: { url: puddleUrl, w: 200, h: 30 },
  paper: { url: paperUrl, w: 70, h: 69 },
  fly: { url: flyUrl, w: 34, h: 26 },
  urinal: { url: urinalUrl, w: 160, h: 200 },
  toilet: { url: toiletUrl, w: 180, h: 160 },
  bucket: { url: bucketUrl, w: 142, h: 79 },
  bell: { url: bellUrl, w: 140, h: 160 },
  'golden-toilet': { url: goldenToiletUrl, w: 200, h: 200 },
}

async function loadImage(url: string): Promise<HTMLImageElement> {
  const image = new Image()
  image.src = url
  await image.decode()
  return image
}

export async function loadSprites(): Promise<Sprites> {
  const names = Object.keys(SPRITES) as SpriteName[]
  const images = await Promise.all(names.map((name) => loadImage(SPRITES[name].url)))
  return Object.fromEntries(names.map((name, i) => [name, images[i]])) as Sprites
}
