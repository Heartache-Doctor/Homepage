// The rest of the train, built from Home's own window artwork.
function drawCoaches() {
  const home = $('art').querySelector('svg')
  const coaches = $('coaches')
  const originals = [...home.querySelectorAll(':scope > g[transform]')]
  const origin = el => el.transform.baseVal.getItem(0).matrix
  const pitch = origin(originals[1]).e - origin(originals[0]).e
  const y = origin(originals[0]).f
  const glass = $('window').firstElementChild
  const w = glass.width.baseVal.value,
    h = glass.height.baseVal.value,
    radius = glass.rx.baseVal.value
  const count = 4,
    perCar = 4
  const length = perCar * pitch + 412,
    width = count * length
  const first = length - perCar * pitch + origin(originals[0]).e
  coaches.setAttribute('viewBox', `0 0 ${width} 370`)
  $('convoy').style.setProperty('--extension', width / 1440)

  const pane = (x, y, w, h, b) =>
    `M${x + b} ${y}h${w - b * 2}a${b} ${b} 0 0 1 ${b} ${b}v${h - 2 * b}a${b} ${b} 0 0 1 -${b} ${b}h-${w - 2 * b}a${b} ${b} 0 0 1 -${b} -${b}v-${h - 2 * b}a${b} ${b} 0 0 1 ${b} -${b}Z`
  const aperture = (x, y) => pane(x, y, w, h, radius)

  // Reuse Home's actual drawing, including the seats, strap, ceiling, glass
  // reflections and frame. Only the original passenger stays in their seat.
  function emptyWindow(source) {
    const copy = source.cloneNode(true)
    const interior = copy.querySelector('[clip-path="url(#window)"]')
    // The city and moving sky are already present behind the entire train.
    // Keep the original tinted glass and all the interior layers above it.
    const tint = interior.querySelector(
      ':scope > rect[fill="#0c203c"], :scope > rect[fill="url(#shimmer)"]'
    )
    if (!tint) throw new Error('Home window tint layer is missing')
    while (interior.firstElementChild !== tint) interior.firstElementChild.remove()
    for (const item of [...interior.children]) {
      if (item.querySelector('#body')) item.remove()
    }
    for (const frame of copy.querySelectorAll(':scope > rect')) {
      frame.setAttribute('clip-path', 'url(#frameOnly)')
    }
    interior.insertAdjacentHTML(
      'beforeend',
      `
      <use href="#wetGlass" class="wet"/>
      <path class="frost" d="M0 268V261Q38 257 92 262T197 260T295 261T404 259V268Z" fill="#d0e0ef" opacity=".55"/>`
    )
    return copy
  }
  const side = emptyWindow(originals[0])
  const warm = emptyWindow(originals[1])
  const lamp = home.querySelector(':scope > ellipse').cloneNode(true)
  lamp.setAttribute('cx', w / 2)
  const seam = [...home.querySelectorAll(':scope > rect[y="21"]')].slice(0, 2)
  const seamAt = x =>
    seam
      .map(strip => {
        const part = strip.cloneNode()
        part.setAttribute('x', x + strip.x.baseVal.value - seam[0].x.baseVal.value)
        return part.outerHTML
      })
      .join('')
  const doorHoles = (x, y) => rep(2, i => pane(x + 24 + i * 150, y + 39, 101, 172, 14))
  const holes = rep(
    count,
    i =>
      rep(perCar, j => aperture(i * length + first + j * pitch, y)) + doorHoles(i * length + 86, 25)
  )
  const doors = x => `<g transform="translate(${x} 25)">
    <rect width="302" height="318" rx="12" fill="none" stroke="#111727" stroke-width="6"/>
    <path d="M2 3H298V315H2Z${doorHoles(0, 0)}" fill-rule="evenodd" fill="url(#steel)"/>
    ${rep(
      2,
      i => `<g transform="translate(${i * 150} 0)">
      <rect x="15" y="30" width="119" height="190" rx="23" fill="none" stroke="#5d5360" stroke-width="2"/>
      <rect x="20" y="35" width="109" height="180" rx="18" fill="none" stroke="#111727" stroke-width="9"/>
      <rect x="24" y="39" width="101" height="172" rx="14" stroke="#443641" stroke-width="3" fill="#0c203c" fill-opacity=".44"/>
      <g clip-path="url(#doorPane)">
        ${r(23, 39, 104, 21, '#241e2a') + r(32, 48, 75, 6, '#bd8777') + r(22, 182, 106, 30, '#302538') + r(22, 181, 106, 3, '#c07e57')}
        <path d="M8 29H39L126 212H89ZM54 29H60L147 212H140Z" fill="#ffe1ab" opacity=".064"/>
        <use href="#wetGlass" class="wet"/>
      </g>
      ${r(i ? 6 : 143, 3, 2, 312, '#655b61') + r(i ? 14 : 128, 232, 8, 46, '#141a2a') + r(i ? 15 : 129, 234, 2, 42, '#645664')}
    </g>`
    )}
    ${r(148, 0, 6, 318, '#111621') + r(10, 311, 280, 4, '#655864') + dot(151, 17, 4, '#ffbc80')}
  </g>`
  const joint =
    r(0, 14, 56, 340, '#111727') +
    rep(6, i => r(i * 9 + 2, 18, 4, 334, '#293346') + r(i * 9 + 2, 18, 1, 334, '#5d5360'))
  const warmIndex = [1, 2, 1, 2]
  function passengerWindow(x, j, litIndex) {
    // Keep the glass layers in the document so their original CSS selectors apply.
    const lit = litIndex === j
    const win = (lit ? warm : side).cloneNode(true)
    win.setAttribute('class', lit ? 'warmPane' : 'sidePane')
    win.setAttribute('transform', `translate(${x} ${y})`)
    const reflection = win.querySelector('.pass')
    reflection.parentElement.setAttribute(
      'transform',
      `translate(${-origin(originals[(j - litIndex + 4) % 3]).e} 0)`
    )
    return seamAt(x + w + (pitch - w) / 2) + win.outerHTML
  }
  coaches.innerHTML = `<defs>
    <clipPath id="frameOnly"><path clip-rule="evenodd" d="M-20 -20H${w + 20}V${h + 20}H-20Z${aperture(0, 0)}"/></clipPath>
    <clipPath id="doorPane"><rect x="24" y="39" width="101" height="172" rx="14"/></clipPath>
    <g id="wetGlass">${rep(145, i => {
      const d = drops[i],
        x = (d.x * w) / 1440,
        y = ((d.y - 50) * h) / 270
      return dot(x, y, d.r, '#18243c', 0.62) + dot(x, y + 0.7 * d.r, d.r * 0.48, '#f5e4d6', 0.68)
    })}</g>
  </defs>
  <path d="M${width} 0H82Q0 0 0 99V306Q0 370 48 370H${width}Z${holes}" fill-rule="evenodd" fill="url(#steel)"/>
  ${[6, 18, 348, 356].map(y => r(51, y, width - 51, 4, '#101626') + r(51, y + 3, width - 51, 1, '#655864')).join('')}
  ${rep(
    count,
    i => `<g transform="translate(${i * length} 0)">
    ${i ? joint : ''}${doors(86)}
    <g transform="translate(${first + warmIndex[i] * pitch} 0)">${lamp.outerHTML}</g>
    ${rep(perCar, j => passengerWindow(first + j * pitch, j, warmIndex[i]))}
  </g>`
  )}
  ${edge('M62 20Q16 20 16 104V301Q16 346 64 346', '#161b2c', 6)}
  ${[248, 290].map(y => dot(43, y, 15, '#101729') + dot(43, y, 11, '#c54836') + dot(43, y, 7, '#ffc081') + dot(43, y, 43, 'url(#signal)')).join('')}
  `

  // Continue the same window spacing to the right of Home, ahead of Jin.
  const front = $('front')
  const start = origin(originals[2]).e + pitch - 1440
  const cab = start + 3 * pitch + 280
  const nose = cab + 400
  front.setAttribute('viewBox', `0 0 ${nose} 370`)
  front.style.width = (nose / 1440) * 100 + '%'
  front.innerHTML = `
    <path fill="url(#steel)" fill-rule="evenodd" d="M0 0H${cab + 84}
      q86 0 154 72l129 142q33 37 33 75v21q0 49-72 60H0Z
      ${rep(3, j => aperture(start + j * pitch, y))}${doorHoles(cab - 330, 25)}"/>
    ${[6, 18, 348, 356].map(y => r(0, y, cab + (y < 30 ? 110 : 330), 4, '#101626') + r(0, y + 3, cab + (y < 30 ? 110 : 330), 1, '#655864')).join('')}
    ${seamAt(start - (pitch - w) / 2)}
    <g transform="translate(${start + pitch} 0)">${lamp.outerHTML}</g>
    ${rep(3, j => passengerWindow(start + j * pitch, j, 1))}
    ${doors(cab - 330)}
    <g transform="translate(${cab} 0)">
      ${seamAt(0)}
      <path d="M32 71Q32 43 59 43H132Q167 43 199 79L333 226H54Q32 226 32 204Z" fill="#202437" stroke="#111727" stroke-width="9"/>
      <path d="M42 191V72Q42 54 60 54H130Q161 54 188 85L297 205H197L177 179H58Z" fill="url(#sky)" opacity=".49"/>
      <path d="M58 54H96L160 179H122ZM108 54H114L178 179H172Z" fill="#ffe1ab" opacity=".1"/>
      ${edge('M48 202V74Q48 60 63 60H132Q158 60 183 88L290 205', '#b17254', 2)}
      ${edge('M149 52L207 211M32 210H315', '#111827', 10)}
      ${r(55, 68, 73, 5, '#ffc47a') + dot(89, 71, 78, 'url(#gleam)')}
      ${edge('M10 247H314Q367 247 386 269', '#bf7756', 4)}
      ${rep(6, i => r(42, 267 + i * 9, 115, 4, '#131c30'))}
      <rect x="283" y="266" width="98" height="42" rx="21" fill="#101a2c" stroke="#645363" stroke-width="3"/>
      ${[308, 354].map(x => dot(x, 287, 15, '#c06e47') + dot(x, 287, 11, '#ffefb3') + dot(x, 287, 58, 'url(#lamp)')).join('')}
      ${edge('M286 336H351Q381 336 392 307', '#121a2c', 6)}
    </g>`
}
