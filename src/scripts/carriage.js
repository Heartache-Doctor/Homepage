// Drawing helpers shared by every script, then the Home carriage and its windows.
// The seeded generator keeps the artwork identical on each load.
const $ = id => document.getElementById(id)
let seed = 33065
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
const r = (x, y, w, h, c, o = 1) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" opacity="${o}"/>`
const dot = (x, y, rad, c, o = 1) =>
  `<circle cx="${x}" cy="${y}" r="${rad}" fill="${c}" opacity="${o}"/>`
const edge = (d, c, w = 1) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none"/>`
const ramp = (id, colors) =>
  `<linearGradient id="${id}" x2="0" y2="1">${colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
const halo = (id, c, o) =>
  `<radialGradient id="${id}"><stop stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`
// Outdoor lights, off during the day.
const lamplight = svg => `<g class="lamplight">${svg}</g>`
const blocks = rep(75, i => {
  const x = i * 32,
    w = 14 + 18 * rnd(),
    y = 107 + rnd() * 67 - (i % 17 === 4 ? 55 : 0)
  if ((i > 30 && i < 41) || (i > 56 && i < 64)) return ''
  return (
    r(x, y, w, 186 - y, '#24253f', 0.56 + rnd() * 0.4) +
    r(x + 4, y - 5, w / 2, 6, '#312944', 0.8) +
    (i % 4 === 0 ? r(x + 8, y - 24, 1, 20, '#342841') + dot(x + 8, y - 24, 1.5, '#ff6f54') : '') +
    r(x, y, 3, 184 - y, '#cc6358', 0.34) +
    rep(Math.max(0, Math.floor((181 - y) / 10)), j =>
      rnd() > 0.35
        ? r(
            x + 4,
            y + 4 + 10 * j,
            w * (0.2 + 0.45 * rnd()),
            2,
            rnd() < 0.22 ? '#b5d4e5' : '#ffd38a',
            rnd() * 0.78 + 0.1
          )
        : ''
    )
  )
})
const bridge = `<g transform="translate(910 0)">
${[106, 328].map(x => r(x, 81, 6, 135, '#22243a') + r(x - 2, 86, 10, 3, '#22243a') + dot(x + 3, 81, 2.2, '#ff8f43')).join('')}
${edge('M0 173Q57 172 109 86Q220 216 331 86Q382 171 460 173', '#31253d', 2)}
${rep(19, j => {
  let t = j / 18,
    h = 86 + 260 * t * (1 - t)
  return (
    r(109 + (j * 222) / 18, h, 1, 174 - h, '#30273b') +
    lamplight(dot(109 + (j * 222) / 18, h, 1.7, '#ffdb84'))
  )
})}
${r(0, 171, 460, 6, '#29283e')}${lamplight(rep(27, j => dot(j * 17, 170, 1.5, '#ffbc60')))}</g>`
const waterfront = `${blocks}${r(0, 182, 2400, 7, '#283047')}
${r(0, 189, 2400, 70, 'url(#water)')}
${rep(210, i => r(i * 11.4, 190 + rnd() * 43, 4 + rnd() * 25, 1, '#ffe2ad', rnd() * 0.36))}
${rep(40, i => {
  const x = 21 + i * 60
  return lamplight(
    dot(x, 182, 2.5, '#ffda86') +
      dot(x, 182, 12, 'url(#lamp)') +
      rep(6, k => r(x - 4 + rnd() * 6, 190 + 6 * k, rnd() * 16, 2, '#ffc579', rnd() * 0.8))
  )
})}
${bridge}
<g transform="translate(1810 0)"><circle cx="110" cy="128" r="52" stroke="#34304a" stroke-width="3" fill="none"/>
${rep(24, i => `<g transform="rotate(${i * 15} 110 128)">${edge('M110 76V128', '#443b55', 0.8)}${lamplight(dot(110, 76, 3, '#ffce90'))}</g>`)}
${edge('M85 184L110 128L136 184', '#282638', 4)}</g>`
const track =
  rep(12, i => {
    let x = 82 + 200 * i,
      y = 72 + 45 * rnd()
    if (i === 3 || i === 8 || i === 11) return ''
    if (i === 2 || i === 7 || i === 10)
      return `<g opacity=".88">${rep(6, j => {
        let tx = x - 70 + j * 25,
          v = 118 + 35 * rnd()
        return (
          r(tx, v, 6, 150, '#202237') +
          rep(6, () => dot(tx + rnd() * 42 - 21, v + rnd() * 50, 12 + 22 * rnd(), '#202237'))
        )
      })}</g>`
    if (i === 5)
      return (
        r(x, 0, 8, 266, '#172038') +
        r(x - 25, 47, 66, 6, '#1a2038') +
        r(x - 6, 82, 19, 43, '#152035') +
        dot(x + 4, 94, 5, '#ff6d41') +
        dot(x + 4, 94, 30, 'url(#signal)')
      )
    return (
      r(x, y, 3, 235, '#2c2635') +
      edge(`M${x} ${y + 21}q0 -23 27 -23`, '#292635', 3) +
      r(x + 17, y - 3, 22, 4, '#5b5668') +
      lamplight(
        r(x + 17, y - 3, 22, 4, '#ffeaab') +
          dot(x + 28, y, 47, 'url(#lamp)') +
          dot(x + 28, y, 5, '#ffefae')
      )
    )
  }) +
  r(0, 215, 2400, 5, '#1c2236') +
  r(0, 233, 2400, 3, '#1c2236')
const landscape = `
<g id="stars">${rep(86, () => dot(2400 * rnd(), 15 + 125 * rnd(), 0.5 + rnd(), '#fff4d2', rnd() * 0.88))}</g>
<g class="litCloud">${rep(13, i => `<path fill="#ffcc96" opacity=".21" d="M${i * 190} ${rnd() * 54 + 48}q24 -8 65 -4q22 -13 41 -5l43 8Z"/>`)}</g>
<path fill="#41416a" opacity=".44" d="M0 179L0 153${rep(31, i => 'L' + (i + 1) * 75 + ' ' + (96 + rnd() * 55))}L2400 153V189Z"/>
${rep(120, i => r(i * 20, 124 + rnd() * 49, 20, 64, '#47405e', 0.45))}`
const scenery = (name, x) =>
  `<g transform="translate(${-x} 0)"><g class="${name}">${[0, 2400].map(d => `<use href="#${name}" x="${d}"/>`).join('')}</g></g>`

function windowView(center, x) {
  return `<g transform="translate(${x},52)">
 <rect x="-14" y="-14" width="432" height="294" rx="38" fill="#111727" stroke="#5d5360" stroke-width="2"/>
 <rect x="-6" y="-6" width="416" height="278" rx="31" fill="#211e2b" stroke="${center ? '#97503a' : '#443641'}" stroke-width="2"/>
 <g clip-path="url(#window)">
 ${r(0, 0, 404, 266, 'url(#sky)')}
 ${center ? `<g class="celestial"><g class="orb"><g id="sun">${dot(282, 102, 84, 'url(#lamp)')}${dot(282, 102, 19, '#fff6bc')}</g><g id="moon">${dot(282, 102, 12, '#fff0ce')}</g></g></g>` : ''}
 ${scenery('landscape', x)}${scenery('banks', x)}${scenery('waterfront', x)}
 <rect width="404" height="225" fill="url(#mist)" class="valley"/>
 ${scenery('track', x)}
 ${r(0, 0, 404, 266, center ? 'url(#shimmer)' : '#0c203c', center ? 0.79 : 0.44)}
 ${r(0, 225, 404, 41, '#302538')}${r(0, 224, 404, 4, '#c07e57')}
 <path d="M0 175V0H404V25L98 36Q63 40 63 92V192Z" fill="${center ? '#522e30' : '#242334'}"/>
 <path d="M57 147V86Q57 39 98 32L404 21" fill="none" stroke="#151829" stroke-width="7"/>
 ${edge('M60 139V76Q61 36 104 34L404 23', center ? '#fbac60' : '#776365', 2)}
 <path d="M0 32L218 11H404V0H0Z" fill="#241e2a"/>
 <rect x="24" y="14" width="116" height="9" rx="5" transform="rotate(-5 24 14)" fill="${center ? '#ffcf80' : '#bd8777'}"/>
 ${center ? '<ellipse cx="75" cy="15" rx="170" ry="62" fill="url(#lamp)"/>' : ''}
 ${edge('M323 0V30l-12 19q-2 6 4 6h17q5 0 3-6l-12-19', '#452732', 3)}
 ${[0, 1].map(i => `<g transform="translate(${i * 303 - 19},0)"><path d="M0 269V185Q0 162 14 162H88Q104 162 110 217L118 268" fill="#15192c" stroke="#8a5250" stroke-width="2"/>${r(5, 171, 6, 93, '#3a3345')}</g>`).join('')}
 ${center ? `<g transform="translate(-2 1) scale(.989)">${portrait}</g>` : ''}
 <rect width="404" height="266" fill="url(#fogged)" class="fogged"/>
 <path fill="#ffe1ab" opacity=".064" d="M-90 0H32L160 266H69ZM66 0H74L203 266H196Z"/>
 <g transform="translate(${-x} 0)"><g class="pass"><ellipse cy="128" rx="172" ry="258" fill="url(#gleam)"/>
 <path fill="#ffcf99" opacity=".145" d="M6 0H23L-51 266H-68ZM40 0H45L-29 266H-34Z"/></g></g>
 <rect x="0" width="404" height="266" rx="25" fill="none" stroke="${center ? '#ec9854' : '#3a3646'}" stroke-width="4"/>
 </g></g>`
}

$('art').innerHTML =
  `<svg viewBox="0 0 1440 370" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
<defs>
 <clipPath id="window"><rect width="404" height="266" rx="25"/></clipPath>
 ${ramp('steel', ['#101a2c', '#354357', '#2a3448', '#162138'])}
 ${ramp('sky', ['var(--zenith)', 'var(--horizon)', 'var(--low)'])}
 ${ramp('water', ['#4c465d', 'var(--horizon)', '#303047'])}
 ${halo('lamp', '#ffad48', 1)}${halo('signal', '#ff6138', 0.78)}
 ${halo('gleam', '#ffb362', 0.33)}${halo('shimmer', '#ffcd7c', 0.26)}
 <linearGradient id="mist" x2="0" y2="1"><stop stop-color="#b4cbdc" stop-opacity="0"/><stop offset=".62" stop-color="var(--vapour)"/><stop offset="1" stop-color="#8593af" stop-opacity="0"/></linearGradient>
 <radialGradient id="fogged" cx=".48" cy=".43" r=".62"><stop offset=".52" stop-color="#d8edf3" stop-opacity="0"/><stop offset="1" stop-color="#c6deed" stop-opacity=".55"/></radialGradient>
 <g id="banks"></g>
 <g id="landscape">${landscape}</g><g id="waterfront">${waterfront}</g><g id="track">${track}</g>
</defs>
${r(0, 0, 1440, 370, 'url(#steel)')}
${[6, 18, 348, 356].map(y => r(0, y, 1440, 4, '#101626') + r(0, y + 3, 1440, 1, '#655864')).join('')}
${[469, 971].map(x => r(x, 21, 3, 328, '#121e34') + r(x + 3, 21, 1, 328, '#655b61')).join('')}
<ellipse cx="720" cy="163" rx="330" ry="222" fill="url(#gleam)"/>
${[16, 518, 1020].map(x => windowView(x === 518, x)).join('')}
</svg><canvas id="weatherFx" aria-hidden="true"></canvas>`
// Paper grain, shared by all layers.
const grain = document.createElement('canvas')
grain.width = grain.height = 180
const g = grain.getContext('2d'),
  pixels = g.createImageData(180, 180)
for (let i = 0; i < pixels.data.length; i += 4) {
  const v = rnd() * 255
  pixels.data.set([v, v, v, 255], i)
}

g.putImageData(pixels, 0, 0)
$('art').style.setProperty('--grain', 'url(' + grain.toDataURL() + ')')
