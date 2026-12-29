import { calibration, signal, sequence } from './studies.js'
import { blocks, include, lovelace } from './prints.js'
import { conversation, constellation } from './networks.js'
import { davis, sacramento } from './landmarks.js'
const size = 1280
function sheet(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}
function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export function grain() {
  const cv = sheet(512, 512),
    ctx = cv.getContext('2d'),
    data = ctx.createImageData(512, 512),
    rand = random(3)
  for (let i = 0; i < data.data.length; i += 4) {
    data.data[i] = rand() * 255
    data.data[i + 1] = rand() * 255
    data.data[i + 2] = rand() * 255
    data.data[i + 3] = 255
  }
  ctx.putImageData(data, 0, 0)
  return cv
}
const work = [calibration, signal, conversation, sequence, davis]
const community = [blocks, include, constellation, sacramento, lovelace]

function render(i, slug, alt) {
  const pixels = alt ? 864 : size
  const cv = sheet(pixels, pixels)
  const c = cv.getContext('2d')
  c.scale(pixels, pixels)
  const collection = slug === 'community' ? community : work
  collection[i](c, alt, random(8368 + 31 * i + Number(alt)))
  return cv
}
export function makeArt(i, slug = 'engineer') {
  return render(i, slug, false)
}
export function companion(i, slug = 'engineer') {
  return render(i, slug, true)
}
export function plaque(i, works) {
  const cv = sheet(520, 344),
    c = cv.getContext('2d')
  c.fillStyle = '#f6f4ed'
  c.fillRect(0, 0, 520, 344)
  c.fillStyle = '#151515'
  c.font = '500 25px Mono, monospace'
  c.fillText('0' + (i + 1) + '    /    05', 28, 46)
  c.fillRect(28, 68, 464, 2)
  c.font = 'bold 43px Manrope, sans-serif'
  c.fillText(works[i].title, 26, 135, 465)
  c.font = '500 27px Manrope, sans-serif'
  c.fillText(works[i].role, 28, 177, 465)
  c.font = 'italic 26px Georgia'
  c.fillText(works[i].label, 28, 260)
  c.font = '400 23px Manrope, sans-serif'
  c.fillText(works[i].type, 28, 302)
  return cv
}
