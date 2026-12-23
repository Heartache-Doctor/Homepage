function drawWorld() {
  // The skyline and bridge come from the carriage windows. Continue the river below them.
  $('world').innerHTML = `<defs>
    ${ramp('river', ['#524460', 'var(--horizon)', '#293451', '#15223b'])}
    ${halo('dusk', '#ff9b62', 0.48)}
    ${ramp('shade', ['#15233300', '#1523330a', '#101a2c'])}
    <clipPath id="bankside">${r(0, 0, 1440, 236, 'white')}</clipPath>
  </defs>
  ${r(0, 0, 1440, 370, 'url(#sky)')}
  <ellipse class="clear" cx="700" cy="193" rx="820" ry="202" fill="url(#dusk)"/>
  <g class="clear">
    <g class="night-sky">${rep(90, () => dot(rnd() * 1440, rnd() * 166, 0.4 + rnd(), '#ffefde', 0.25 + rnd() * 0.65))}</g>
    <g transform="translate(530 0)"><use href="#sun"/><use href="#moon"/></g>
    <g class="highCloud">
      <g id="wisps">${rep(12, i => `<path fill="#ffd7aa" opacity=".18" d="M${i * 140 - 84} ${36 + rnd() * 97}l63 -7 37 3 14 5 87 5z"/>`)}</g>
      <use href="#wisps" x="1680"/>
    </g>
  </g>
  <g clip-path="url(#bankside)">
    <use href="#landscape" x="-465" y="52"/>
    <g class="overcast"><use href="#banks" y="36"/><use href="#banks" x="2400" y="36"/></g>
    <use href="#waterfront" x="-402" y="49"/>
  </g>
  ${r(0, 236, 1440, 134, 'url(#river)')}
  <g class="reflections">${rep(41, i => {
    const x = i * 37
    return rep(13, j =>
      r(
        x + rnd() * 18 - j,
        239 + j * 6 + rnd() * 4,
        3 + rnd() * j * 2.2,
        0.8 + rnd() * 2,
        '#ffca82',
        (0.86 - j * 0.052) * rnd()
      )
    )
  })}</g>
  ${rep(222, () => r(1440 * rnd(), 240 + 125 * rnd(), 4 + rnd() * 66, 0.6 + rnd() * 1.8, '#132040', rnd() * 0.43))}
  ${[617, 839].map(x => rep(14, j => r(x - 4 - rnd() * j, 239 + j * 6, 9 + rnd() * j * 2, 2 + rnd() * 3, '#282038', 0.55))).join('')}
  ${r(0, 246, 1440, 124, 'url(#shade)')}
  <g fill="#101a2c">
    <path d="M0 273Q155 308 280 311T623 370H0ZM1440 258L1324 285 1177 318 1020 338 876 370H1440Z"/>
    ${rep(90, i => {
      const x = rnd() * 395
      return dot(i % 2 ? x : 1440 - x, 286 + x * 0.19, 11 + 22 * rnd(), '#101a2c')
    })}
  </g>
  ${[134, 1262]
    .map(
      (x, i) => `<g transform="translate(${x} ${i ? 0 : 22})">
    ${r(0, 86, 8, 211, '#131a2e') + r(-24, 111, 59, 5, '#141d34') + r(7, 87, 1, 199, '#a66a54')}
    ${edge('M3 128Q5 83 51 88', '#191e30', 4) + r(36, 86, 32, 6, '#241d29')}
    <g class="coach-light">${r(39, 92, 26, 4, '#ffe89e') + dot(52, 96, 65, 'url(#lamp)')}</g></g>`
    )
    .join('')}
  ${edge('M0 76Q94 174 138 133M138 133Q720 293 1266 111M1266 111Q1360 134 1440 87', '#1b1d33', 1.8)}`
}

// All layers use the Home clock, in the same 1440 by 370 coordinate system.
// The river sits behind the cut-out windows. Precipitation passes in front.
function startRiver(root, plate, banner) {
  const water = $('current').getContext('2d')
  const air = $('air').getContext('2d')
  const banks = plate.querySelector('.overcast'),
    wisps = plate.querySelector('.highCloud')
  const ripples = Array.from({ length: 350 }, () => ({
    x: 205 + rnd() * 1030,
    y: 239 + rnd() * 88,
    phase: rnd() * Math.PI * 2,
    length: 4 + rnd() * 24,
    speed: 1 + rnd() * 1.8
  }))
  let previousTime = -1,
    previousState = ''
  function fit() {
    const ratio = Math.min(devicePixelRatio || 1, 2)
    for (const { canvas } of [water, air]) {
      canvas.width = Math.round(banner.clientWidth * ratio)
      canvas.height = Math.round(banner.clientHeight * ratio)
    }
    previousState = ''
  }
  function clearLayer(context) {
    const { width, height } = context.canvas
    const scale = Math.max(width / 1440, height / 370)
    context.setTransform(1, 0, 0, 1, 0, 0)
    context.clearRect(0, 0, width, height)
    context.setTransform(scale, 0, 0, scale, (width - scale * 1440) / 2, (height - scale * 370) / 2)
    context.globalAlpha = 1
  }
  function reflect(s, night) {
    clearLayer(water)
    // Waves break the reflections into short strips moving out of phase.
    for (const wave of ripples) {
      const { x, y, phase, length, speed } = wave
      if (y > 281 + Math.min(x, 1440 - x) * 0.13) continue
      const pulse = Math.sin(phase + s * speed)
      water.fillStyle = pulse > 0 ? (night > 0.5 ? '#ffca85' : '#ffedc9') : '#162641'
      water.globalAlpha = Math.abs(pulse) * (0.48 - (y - 239) * 0.004)
      water.fillRect(
        x + 7 * Math.sin(s * 0.89 + phase),
        y + 0.9 * pulse,
        length * (0.7 + 0.3 * pulse),
        1.2
      )
    }
    if (weather === 'rain') {
      water.strokeStyle = '#d3e5ee'
      water.lineWidth = 0.9
      for (const wave of ripples.slice(0, 88)) {
        const phase = mod(s * wave.speed + wave.phase, 1)
        if (wave.y > 302) continue
        water.globalAlpha = 0.56 * (1 - phase)
        water.beginPath()
        water.ellipse(wave.x, wave.y, 10 * phase + 0.3, 2.1 * phase + 0.1, 0, 0, Math.PI * 2)
        water.stroke()
      }
    }
    // Passing headlights and their broken highlights directly under the bridge.
    for (let i = 0; i < 9; i++) {
      const direction = i % 2 === 0 ? 1 : -1
      const x = 736 + direction * (mod(s * (22 + (i % 3) * 4) + i * 137, 448) - 224)
      const color = direction === 1 ? '#fff0af' : '#ff8355'
      water.fillStyle = '#30273b'
      water.globalAlpha = 0.9
      water.fillRect(x - 4, 216, 9, 4)
      water.fillStyle = color
      water.globalAlpha = 0.38 + 0.62 * night
      water.fillRect(x + direction * 4, 217, 3, 2)
      for (let j = 0; j < 6; j++) {
        water.globalAlpha = (0.32 - j * 0.048) * night
        water.fillRect(x + Math.sin(j + s * 3) * 5, 241 + j * 4, 3 + j, 1.3)
      }
    }
  }
  function precipitation(s, context) {
    if (weather === 'rain') {
      drawStreaks(context, s, 0.22)
    } else if (weather === 'snow') {
      context.fillStyle = '#f4f7ff'
      for (const f of flakes) {
        const { x, y, size, alpha } = flakeAt(f, s)
        context.globalAlpha = alpha
        context.beginPath()
        context.ellipse(x, y, size, size * 0.86, -0.54, 0, Math.PI * 2)
        context.fill()
      }
    }
  }
  function paint() {
    requestAnimationFrame(paint)
    if (document.hidden || !visible) return
    const travelling = root.classList.contains('travelling')
    if (!travelling && !root.classList.contains('inside')) return
    const night = Number(root.style.getPropertyValue('--night'))
    const key = weather + travelling + night
    if (t === previousTime && key === previousState) return
    previousTime = t
    previousState = key
    banks.style.transform = 'translateX(' + -mod(t * 12 + 370, 2400) + 'px)'
    wisps.style.transform = 'translateX(' + -mod(t * 6, 1680) + 'px)'
    reflect(t, night)
    clearLayer(air)
    precipitation(t, air)
  }
  fit()
  new ResizeObserver(fit).observe(banner)
  paint()
}
