// Two solo piano loops, one for the day and one for the night.
// Silent until the visitor presses Play. The earbud follows the same choice.
const repertoire = {
  day: { name: 'It Must Be Love', content: '__DAY__' },
  night: { name: 'Soirée', content: '__NIGHT__' }
}

const beatTimes = __TIMING__
let context,
  master,
  score = null,
  playing = false,
  wearing = false
let wanted = false,
  ready = false,
  freezeTimer,
  failed = false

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
  const track = repertoire[score]
  if (!track?.source) return 0
  const times = beatTimes[score]
  return beatAt(
    times,
    ((context.currentTime - track.origin) * times[times.length - 1]) / track.buffer.duration
  )
}

function showPlayer() {
  playing = !!(ready && wanted && context?.state === 'running')
  $('music').setAttribute('aria-pressed', String(playing))
  $('musicText').textContent = failed ? 'Retry audio' : playing ? 'Pause music' : 'Play music'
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

// The day loop always starts from its first beat.
function cueDay(when) {
  const track = repertoire.day
  if (track.source) {
    const old = track.source,
      previous = track.level
    fade(previous, 0, 0.025)
    if (track.started) {
      old.onended = () => {
        old.disconnect()
        previous.disconnect()
      }
      old.stop(context.currentTime + 0.03)
    } else {
      old.disconnect()
      previous.disconnect()
    }
  }
  track.source = context.createBufferSource()
  track.source.buffer = track.buffer
  track.source.loop = true
  track.level = context.createGain()
  track.source.connect(track.level).connect(master)
  track.started = score === 'day'
  track.level.gain.value = track.started ? 1 : 0
  track.origin = when
  if (track.started) track.source.start(when)
}

function selectScore(h) {
  const choice = h >= 6 && h < 18 ? 'day' : 'night'
  if (score === choice) return
  score = choice
  $('song').textContent = repertoire[choice].name
  if (ready) {
    if (choice === 'day') {
      fade(repertoire.night.level, 0, playing ? 0.55 : 0.02)
      cueDay(context.currentTime + (playing ? 0.37 : 0.028))
    } else {
      fade(repertoire.day.level, 0, playing ? 1.35 : 0.02)
      fade(repertoire.night.level, 1, playing ? 1.35 : 0.02)
    }
  }
  showPlayer()
}

function requestSound() {
  if (!context || !wanted || context.state === 'closed') return
  clearTimeout(freezeTimer)
  // Request in this event's call stack, including while the piano is decoding.
  context.resume().then(showPlayer, showPlayer)
  const enteringDay = score === 'day' && (!ready || context.currentTime <= repertoire.day.origin)
  if (master) fade(master, 0.62, enteringDay ? 0.012 : 0.17)
}

async function bootMusic() {
  try {
    context = new AudioContext({ latencyHint: 'playback' })
    context.onstatechange = showPlayer
    master = context.createGain()
    master.gain.value = 0
    master.connect(context.destination)
    // Browsers that allow autoplay start the clock at once. Hold it until Play.
    context.suspend()
    await Promise.all(
      Object.values(repertoire).map(async track => {
        const raw = atob(track.content)
        const bytes = new Uint8Array(raw.length)
        for (let i = 0; i < bytes.length; i++) bytes[i] = raw.charCodeAt(i)
        track.buffer = await context.decodeAudioData(bytes.buffer)
      })
    )
    const when = context.currentTime + 0.028
    cueDay(when)
    const night = repertoire.night
    night.source = context.createBufferSource()
    night.source.buffer = night.buffer
    night.source.loop = true
    night.level = context.createGain()
    night.level.gain.value = score === 'night' ? 1 : 0
    night.source.connect(night.level).connect(master)
    night.origin = when
    night.source.start(when)
    ready = true
    showPlayer()
  } catch (error) {
    console.error(error)
    failed = true
    wearing = false
    showPlayer()
  }
}

$('music').onclick = () => {
  if (failed) {
    location.reload()
    return
  }
  if (playing) {
    wanted = false
    wearing = false
    fade(master, 0, 0.17)
    freezeTimer = setTimeout(() => {
      if (!wanted) context.suspend()
    }, 210)
  } else {
    wanted = true
    wearing = true
    requestSound()
  }
  syncEarbud()
  showPlayer()
}
