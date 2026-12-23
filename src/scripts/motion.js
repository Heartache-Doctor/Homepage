// The clock, the sky and the animation loop. Starts the page once all parts exist.
const reduce = matchMedia('(prefers-reduced-motion: reduce)')

// The visitor's own clock, in their system time zone.
function localHour() {
  const now = new Date()
  return now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600
}

let still = reduce.matches,
  visible = true,
  clock = localHour(),
  t = 0,
  previous = 0
let progress = 0,
  angle = 0,
  dirty = true
const clamp = x => Math.min(1, Math.max(0, x))
const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x))
const pos = (id, s) => $(id).setAttribute('transform', s)
const path = (id, d) => $(id).setAttribute('d', d)
const translate = (x, y) => 'translate(' + x + ' ' + y + ')'

// The gesture only plays in view. Elsewhere, match the player at once, so the
// passenger never returns to Home with the wrong earbud state.
function syncEarbud() {
  if (visible && !document.body.classList.contains('inside')) return
  progress = Number(wearing)
  dirty = true
}

// The passenger's head, eyes, hand, earbud and cord.
function rider(dt) {
  // Raise empty hand, carry the earbud, release it, lower hand.
  // The same continuous path runs backwards when playback stops.
  const goal = wearing ? 1 : 0
  progress = still ? goal : Math.max(0, Math.min(1, progress + ((wearing ? 1 : -1) * dt) / 1.62))
  const hold = clamp((progress - 0.035) / 0.57)
  const reach = 1 - smooth((progress - 0.72) / 0.28)
  const pinch = 1 - smooth((progress - 0.645) / 0.115)
  const nod = playing ? musicPosition() * Math.PI : 0
  if (!still) {
    const face = greeting.expression(performance.now())
    const pulse = playing
      ? (Math.sin(nod - 0.4) * 1.18 + 0.31 * Math.sin(nod * 2 - 0.8)) *
        smooth((progress - 0.55) / 0.45)
      : 0
    angle =
      0.35 * Math.sin(t * 1.7) +
      0.17 * Math.sin(t * 3.4) +
      pulse * (1 - 0.76 * face.look) +
      reach * 1.9 +
      0.86 * face.look +
      2.42 * face.nod
    pos(
      'body',
      translate(
        0.62 * Math.sin(t * 3.4),
        1.6 * Math.sin(t * 1.34) + 0.47 * Math.sin(t * 5.2) + 1.9 * face.nod
      )
    )
    $('glance').setAttribute('opacity', face.look)
    pos('pupils', translate(-13 * face.look, 5.5 * face.look))
    const blink = Math.min(
      Math.abs((t % 10.2) - 2.4),
      Math.abs((t % 10.2) - 6.97),
      Math.abs((t % 10.2) - 7.32)
    )
    $('eyes').style.opacity = Math.max(face.blink, 1 - smooth((blink - 0.036) / 0.063))
  }
  if (still) {
    $('eyes').style.opacity = 0
    $('glance').setAttribute('opacity', 0)
  }
  pos('head', 'rotate(' + angle + ' 178 225)')
  const q = (angle * Math.PI) / 180,
    earX = 178 - 36 * Math.cos(q) + 90 * Math.sin(q),
    earY = 225 - 36 * Math.sin(q) - 90 * Math.cos(q)
  // The plug first clears the ear slightly to the left. Then elbow extension
  // brings it below the window. Reverse the same path to put it back in.
  const lower = 1 - hold
  const out = smooth(lower / 0.21)
  const drop = smooth((lower - 0.08) / 0.92)
  const x = earX - 10 * out + (203 - earX) * drop
  const y = earY + 5 * out + (296 - earY) * drop
  const tilt = angle * hold + out * 9 + drop * 34
  pos('bud', translate(x, y) + 'rotate(' + tilt + ')')
  const sway = 5 * Math.sin(1.95 * t)
  const wireAngle = (tilt * Math.PI) / 180
  const linkX = x + 12 * Math.cos(wireAngle) - 15 * Math.sin(wireAngle)
  const linkY = y + 12 * Math.sin(wireAngle) + 15 * Math.cos(wireAngle)
  path(
    'cord',
    `M${linkX} ${linkY}C${x - 25 + 69 * hold + sway} ${y + 46} ${211 + sway} ${307 - hold * 70} 213 310`
  )
  const show = reach > 0 && y < 282
  $('arm').style.display = $('behindHand').style.display = show ? '' : 'none'
  if (!show) return
  // The pinch is anchored to the stem, so direction changes never detach it.
  const gripX = x + 6 * Math.cos(wireAngle) - 7 * Math.sin(wireAngle)
  const gripY = y + 6 * Math.sin(wireAngle) + 7 * Math.cos(wireAngle)
  const free = 1 - reach
  const hx = gripX + free * 41 - 11 * Math.sin(Math.PI * free)
  const hy = gripY + (303 - gripY) * free
  const roll = -9 + angle * hold + 23 * drop + 20 * free
  const armPose = translate(hx, hy) + 'rotate(' + roll + ')scale(.126)translate(-650 -120)'
  pos('hand', armPose)
  pos('behindHand', armPose)
  pos('thumb', 'rotate(' + (7 + 6 * (1 - pinch)) + ' 636 234)')
  pos('indexFinger', 'rotate(' + (-0.9 - 7 * (1 - pinch)) + ' 423 331)')
}

// Hour, then the sky's zenith, horizon and low colors.
const stops = [
  [0, '122147', '364579', '946379'],
  [4, '192449', '49588e', 'dd846e'],
  [6.5, '8481ab', 'ffa37c', 'ffdf94'],
  [9, '73a5ca', 'f7d0b0', 'fff2bd'],
  [15, '769ec1', 'ffbb91', 'ffd38d'],
  [18, 'd56753', 'ffa354', 'ffdf95'],
  [19.6, '53446d', 'df6454', 'ffaf58'],
  [21.5, '1d2955', '574c80', 'be5b60'],
  [24, '122147', '364579', '946379']
]

function sky() {
  const h = clock
  const midnight = 1 - smooth((h - 4) / 3) + smooth((h - 18) / 3)
  const i = Math.max(
      1,
      stops.findIndex(s => s[0] >= h)
    ),
    a = stops[i - 1],
    b = stops[i]
  const f = smooth((h - a[0]) / (b[0] - a[0]))
  ;['--zenith', '--horizon', '--low'].forEach((name, n) => {
    const rgb = [0, 2, 4].map(j => {
      const v = s => parseInt(s[n + 1].slice(j, j + 2), 16)
      return Math.round(v(a) + (v(b) - v(a)) * f)
    })
    $('art').style.setProperty(name, 'rgb(' + skyMix(rgb, n, midnight).join(',') + ')')
  })
  const theta = ((h - 6) * Math.PI) / 12
  pos('sun', translate(-24 * Math.cos(theta), 10 - 55 * Math.sin(theta)))
  pos('moon', translate(23 * Math.cos(theta), 20 + 54 * Math.sin(theta)))
  $('art').style.setProperty('--night', midnight)
  // Streetlights go out after sunrise and are back on by 17:00, when the evening remarks begin.
  $('art').style.setProperty('--lamps', 1 - smooth(h - 6.5) + smooth((h - 16.5) / 0.5))
  selectScore(h)
}

// The scene holds still only for visitors whose system asks for reduced motion.
function matchMotion() {
  still = reduce.matches
  document.body.classList.toggle('still', still)
  dirty = true
}

function syncTime() {
  if (!document.hidden) {
    clock = localHour()
    sky()
  }
}

setInterval(syncTime, 1000)
document.addEventListener('visibilitychange', syncTime)
window.addEventListener('pageshow', syncTime)
reduce.onchange = matchMotion
// The river stays on screen after the passenger's carriage moves out of view.
new IntersectionObserver(([e]) => {
  visible = e.isIntersecting
  $('art').classList.toggle('away', !visible)
  dirty = true
}).observe(document.querySelector('.carriage'))

function frame(ms) {
  requestAnimationFrame(frame)
  if (!visible || document.hidden) return
  if (!dirty && still && progress === Number(wearing)) return
  if (ms - previous < 30 && !dirty) return
  const dt = Math.min(0.065, (ms - previous) / 1000)
  previous = ms
  if (!still) t += dt
  if (dirty) sky()
  rider(dt)
  drawWeather(t)
  dirty = false
}

matchMotion()
sky()
resizeWeather()
new ResizeObserver(resizeWeather).observe($('art'))
rider(0)
requestAnimationFrame(frame)
