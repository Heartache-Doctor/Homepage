// The greeting is a sibling of the artwork so the image's accessible name
// never hides the real, focusable button or the live caption.
const greeting = (() => {
  const scene = $('art'),
    pane = $('pane'),
    button = $('hello'),
    text = $('subtitle')
  const name = document.querySelector('.bio h1').textContent.trim()
  const hello = "Hey, I'm " + name + '.'
  const intro = 'I study how AI behaves.'
  // The time bands are morning, daytime, evening, then night.
  const remarks = {
    rain: [
      "Morning. The rain's racing us.",
      'Which raindrop will get there first?',
      'The rain gives every light a tail.',
      'Hear that rain against the glass?'
    ],
    snow: [
      "Morning. It's snowing outside.",
      "Look, the snow's flying backwards.",
      'The streetlights turn the snow gold.',
      "Even the station's quiet in the snow."
    ],
    cloud: [
      "Morning. The sun's still asleep.",
      "That cloud's been with us for miles.",
      'Still a little light under those clouds.',
      "The moon's hiding tonight."
    ],
    clear: [
      'Morning. We caught the first light.',
      'The sun feels good in this seat.',
      'There goes the sun, past the bridge.',
      'Do you like the window seat at night, too?'
    ]
  }
  button.setAttribute('aria-label', 'Say hello to ' + name)
  // The train uses xMidYMid slice. Track the actual central window at every zoom.
  function fit() {
    const s = Math.max(scene.clientWidth / 1440, scene.clientHeight / 370)
    const height = 262 * s
    const y = scene.clientHeight / 2 - height / 2
    const bottom = Math.max(0, -y)
    Object.assign(pane.style, { width: 400 * s + 'px', height: height + 'px', top: y + 'px' })
    pane.style.setProperty('--corner', 23 * s + 'px')
    pane.style.setProperty('--subSize', 18 * s + 'px')
    text.style.bottom = bottom + 'px'
  }
  fit()
  new ResizeObserver(fit).observe(scene)
  let introduction = true,
    followUp = null,
    timer,
    clearTimer
  let start = -Infinity,
    end = -Infinity,
    ack = -Infinity
  function dismiss() {
    if (end !== Infinity) return
    followUp = null
    clearTimeout(timer)
    end = performance.now()
    text.classList.remove('is-talking')
    clearTimer = setTimeout(() => text.replaceChildren(), 320)
  }
  function say(words) {
    clearTimeout(timer)
    clearTimeout(clearTimer)
    const line = document.createElement('span')
    line.textContent = words
    text.replaceChildren(line)
    text.classList.add('is-talking')
    timer = setTimeout(dismiss, 4800)
  }
  function respond() {
    const now = performance.now()
    if (end !== Infinity) start = now
    end = Infinity
    ack = now
    if (!followUp) {
      followUp = introduction ? 'intro' : 'weather'
      introduction = false
      say(hello)
      return
    }
    const period = clock < 5 || clock >= 20 ? 3 : clock < 10 ? 0 : clock < 17 ? 1 : 2
    say(followUp === 'intro' ? intro : remarks[weather][period])
    followUp = null
  }
  button.addEventListener('click', respond)
  window.addEventListener('pageshow', e => {
    if (e.persisted) {
      dismiss()
      introduction = true
    }
  })
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') dismiss()
  })
  document.addEventListener('pointerdown', e => {
    if (!button.contains(e.target)) dismiss()
  })
  button.addEventListener('blur', dismiss)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) dismiss()
  })
  // Blink into a glance at the visitor, then give a short nod. Keep music,
  // time and the earphone gesture independent of the conversation.
  function expression(now) {
    const since = now - start,
      elapsed = now - ack,
      leaving = now - end
    const look = smooth((since - 65) / 125) * (1 - smooth((leaving - 35) / 175))
    const blink = Math.max(
      smooth(since / 80) * (1 - smooth((since - 95) / 105)),
      smooth(leaving / 82) * (1 - smooth((leaving - 85) / 100))
    )
    const nod = smooth((elapsed - 145) / 235) * (1 - smooth((elapsed - 380) / 410)) * look
    return { look, blink, nod }
  }
  return { expression }
})()
