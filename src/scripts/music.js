// Two solo piano loops, one for the day and one for the night.
// Silent until the visitor presses Play, and only then is a loop downloaded.
// The earbud follows the same choice.
const repertoire = {
  day: { name: 'It Must Be Love', src: './assets/audio/It-Must-Be-Love.flac' },
  night: { name: 'Soirée', src: './assets/audio/Soiree.flac' }
}

const beatTimes = __TIMING__
let context,
  master,
  score = null,
  sounding = null,
  playing = false,
  wearing = false
let wanted = false,
  failed = false,
  freezeTimer

// Position in beats, interpolated between the mapped beat times.
function beatAt(times, elapsed) {
  let lo = 0,
    hi = times.length - 1
  const t = Math.max(0, elapsed) % times[hi]
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (t < times[mid]) hi = mid
    else lo = mid
  }
  return lo + (t - times[lo]) / (times[hi] - times[lo])
}

function musicPosition() {
  if (!sounding) return 0
  const times = beatTimes[sounding.score]
  return beatAt(
    times,
    ((context.currentTime - sounding.origin) * times[times.length - 1]) / sounding.duration
  )
}

function showPlayer() {
  const waiting = wanted && sounding?.score !== score
  playing = !!(sounding && wanted && context.state === 'running')
  const on = playing || waiting
  $('music').setAttribute('aria-pressed', String(on))
  $('music').setAttribute('aria-busy', String(waiting))
  $('musicText').textContent = failed ? 'Retry audio' : on ? 'Pause music' : 'Play music'
  $('music').title = $('musicText').textContent + ' · ' + repertoire[score].name
  $('music').setAttribute('aria-label', $('music').title)
}

function fade(node, value, seconds) {
  const now = context.currentTime
  if (node.gain.cancelAndHoldAtTime) node.gain.cancelAndHoldAtTime(now)
  else {
    const v = node.gain.value
    node.gain.cancelScheduledValues(now)
    node.gain.setValueAtTime(v, now)
  }
  node.gain.linearRampToValueAtTime(value, now + seconds)
}

// Each loop is downloaded once. A failed download can be tried again.
function load(track) {
  track.buffer ??= fetch(track.src)
    .then(response => {
      if (!response.ok) throw new Error(track.src + ' returned ' + response.status)
      return response.arrayBuffer()
    })
    .then(bytes => context.decodeAudioData(bytes))
    .catch(error => {
      track.buffer = null
      throw error
    })
  return track.buffer
}

function drop(old, seconds) {
  if (!old) return
  if (seconds) fade(old.level, 0, seconds)
  old.source.onended = () => old.level.disconnect()
  old.source.stop(context.currentTime + seconds)
}

// A loop always starts from its first beat. The day loop enters after a short
// gap, while the night loop fades in under the end of the day.
function cue(choice, buffer) {
  const old = sounding,
    now = context.currentTime
  const origin = now + (old && choice === 'day' ? 0.37 : 0.028)
  const source = context.createBufferSource(),
    level = context.createGain()
  source.buffer = buffer
  source.loop = true
  source.connect(level).connect(master)
  source.start(origin)
  sounding = { score: choice, source, level, origin, duration: buffer.duration }
  if (!old) fade(master, 0.62, 0.012)
  else if (choice === 'night') {
    level.gain.value = 0
    fade(level, 1, 1.35)
  }
  drop(old, choice === 'day' ? 0.55 : 1.35)
}

async function playScore() {
  const choice = score
  try {
    const buffer = await load(repertoire[choice])
    // The visitor may have paused, or the hour changed, during the download.
    if (wanted && score === choice && sounding?.score !== choice) cue(choice, buffer)
  } catch (error) {
    if (!wanted || score !== choice) return
    console.error(error)
    failed = true
    silence()
    syncEarbud()
  }
  showPlayer()
}

function selectScore(h) {
  const choice = h >= 6 && h < 18 ? 'day' : 'night'
  if (score === choice) return
  score = choice
  $('song').textContent = repertoire[choice].name
  if (wanted) playScore()
  showPlayer()
}

function silence() {
  wanted = false
  wearing = false
  fade(master, 0, 0.17)
  freezeTimer = setTimeout(() => context.suspend(), 210)
}

function requestSound() {
  wanted = true
  wearing = true
  failed = false
  clearTimeout(freezeTimer)
  if (!context) {
    context = new AudioContext({ latencyHint: 'playback' })
    context.onstatechange = showPlayer
    master = context.createGain()
    master.gain.value = 0
    master.connect(context.destination)
  }
  // Resume inside the click itself. Browsers refuse it after the download.
  context.resume().then(showPlayer, showPlayer)
  if (sounding && sounding.score !== score) {
    drop(sounding, 0)
    sounding = null
  }
  if (sounding) fade(master, 0.62, 0.17)
  else playScore()
}

$('music').onclick = () => {
  // A second click during the download cancels it.
  if ($('music').getAttribute('aria-pressed') === 'true') silence()
  else requestSound()
  syncEarbud()
  showPlayer()
}
