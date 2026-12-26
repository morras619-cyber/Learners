// A1.12 presentation reference. The host translates an authorised frame into a cue.
const LivingTeacher = (() => {
  const duration = Object.freeze({
    welcoming: 2300, explaining: 2350, pointing: 1950,
    thinking: 2750, encouraging: 2250, celebrating: 1650
  })
  const modes = new Set(['teaching', 'guided-practice', 'guided-prediction'])
  const smooth = x => {
    x = Math.max(0, Math.min(1, x))
    return x*x*(3-2*x)
  }
  const pulse = (t, a, b, c) => smooth((t-a)/(b-a)) * smooth((c-t)/(c-b))
  const valid = x => typeof x === 'string' && x.trim().length > 0
  function create(manifest, clear, registry) {
    let active = null
    function cancel() {
      active = null
      clear()
    }
    function begin(frame) {
      cancel()
      if (!frame || !modes.has(frame.mode) || frame.authorised !== true ||
          !valid(frame.id) || !valid(frame.teacher) || !valid(frame.pose) ||
          !Object.hasOwn(duration,frame.pose) ||
          !Object.hasOwn(manifest.teachers,frame.teacher)) return null
      const {id,teacher,pose,mode} = frame
      const path = manifest.teachers[teacher]?.poses?.[pose]
      if (!valid(path)) return null
      // A guided prediction can show only an explicitly permitted static cue.
      const prediction = mode === 'guided-prediction'
      if (prediction && (!['pointing','explaining','thinking'].includes(pose) ||
          frame.visualCue !== true || !valid(frame.target))) return null
      const ticket = Object.freeze({id,teacher,pose,path})
      active = {ticket, prediction, speech:frame.narration === true && !prediction}
      return ticket
    }
    function current(ticket) { return !!active && ticket === active.ticket }
    function sample(ticket, ms, prefs = {}, audio = null) {
      if (!current(ticket) || !Number.isFinite(ms) || ms < 0) return null
      const {pose,teacher} = ticket
      const limit = duration[pose]
      const animate = Object.hasOwn(registry,teacher) && !active.prediction &&
        prefs.reducedMotion === false && prefs.systemReduced === false
      const terminal = ms >= limit
      // A cheer is a one-shot. The host may supply a fresh, authorised resting cue.
      if (terminal && pose === 'celebrating') return null
      const t = Math.min(limit,ms)/1000
      const result = {ticket, t, static:!animate, settled:terminal,
        breath:0, blink:0, mouth:0, nod:0, wave:0, tilt:0, cheer:0}
      if (!animate) return result
      const sin = (time,period) => Math.sin(time*2*Math.PI/period)
      const envelope = smooth(t/.18)*smooth((limit-ms)/300)
      result.breath = 1.7*sin(t,3.85)*envelope
      result.tilt = .009*sin(t,4.6)*envelope
      const blinkAt = {welcoming:1.85, explaining:2.04, pointing:1.55,
        thinking:2.25, encouraging:1.6}[pose]
      if (blinkAt) result.blink = pulse(t,blinkAt-.087,blinkAt,blinkAt+.13)
      switch (pose) {
        case 'welcoming':
          result.wave = .195*sin(t-.1,.78)*pulse(t,.01,.28,1.95)
          result.nod = pulse(t,.12,.41,.77)
          break
        case 'pointing': result.nod = pulse(t,.35,.64,1.12); break
        case 'thinking': result.tilt = -.018*pulse(t,0,.78,2.75); break
        case 'encouraging':
          result.nod = pulse(t,.19,.51,.88)+.65*pulse(t,.94,1.21,1.6)
          break
        case 'celebrating':
          result.cheer = pulse(t,0,.33,.72)+.52*pulse(t,.7,.97,1.35)
          break
      }
      // Speech follows the current audio playhead independently of the gesture.
      if (active.speech && prefs.muted === false && audio?.ticket === ticket &&
          audio.playing === true && Number.isFinite(audio.openness) &&
          ['welcoming','explaining','pointing','encouraging'].includes(pose)) {
        result.mouth = Math.min(1,Math.max(0,audio.openness))
      }
      return result
    }
    return {begin, sample, cancel, current}
  }
  return {create,duration}
})()
if (typeof module !== 'undefined') module.exports = LivingTeacher
