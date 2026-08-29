'use strict';
/* ═══════════════════════════════════════════════════════════════════════════
   ECLIPSE HOLLOW — 01b TUNING
   Loaded immediately after 01-core.js. Two jobs, both deliberate:

   1. 01-core.js was split out of the monolith BEFORE the locomotion pass that
      is currently shipping in index.html. Its CFG still holds the old grab
      radii and friction. Rather than rewrite that whole file, the shipped
      values are re-applied here as an explicit, reviewable list — so it is
      obvious which numbers were hand-tuned by play, not by design doc.
      CFG is a const binding, so we mutate the object instead of redeclaring.

   2. The Watcher stops sharing the generic monster constants. It is no longer
      a fast blink-teleporter; it is a slow closer with a lethal ring. All of
      its behaviour numbers live in WATCH below.
   ═══════════════════════════════════════════════════════════════════════════ */

Object.assign(CFG, {
  /* ---- shipped locomotion values (hand-tuned, keep) ---- */
  GROUND_FRICTION: 12.0,   // was 0.9 — hard stop when a palm or foot is planted
  GRAB_TOUCH: 0.18,        // was 0.085 — gorilla palms are big, so is the reach
  GRAB_BUTTON: 0.28,       // was 0.18
  BODY_R: 0.20,            // was 0.26 — tighter body sphere, fits the tunnel
  HAND_R: 0.22,            // physical hand radius used by the contact solver

  /* ---- creature reach, per-species overrides live in MTYPE ---- */
  MON_KILL: 1.30
});

/* ═══════════════════════ THE WATCHER ══════════════════════════════════════
   Design intent, because the numbers only make sense together:

   It must never win a footrace. STEP_MIN/MAX and CD give it roughly
   1.6 m/s of average closing speed while unobserved — slower than a walk,
   less than a third of your flat-footed cap. You can always out-distance it.
   What you cannot do is out-distance it while standing still reading a
   terminal, or while carrying a fuse across open ground with your back turned.

   REACH is the ring. It is deliberately large (3.2 m, versus 1.65 for a
   Stalker) and it does NOT kill on contact. Entering the ring starts WINDUP.
   Look at the Watcher before WINDUP completes and the attack aborts entirely,
   with ABORT_CD seconds of enforced stillness as the punishment for it.
   So the ring is survivable by looking — but only if you notice you are in it,
   which is what RING_TELL and the AUD.whineSet glass whine are for.

   FLEE_AT: if you are staring at it from inside the ring it will not simply
   freeze forever at arm's length; once you break line of sight it repositions
   hard. It never gets to feel safe to stand next to.
   ═════════════════════════════════════════════════════════════════════════ */
const WATCH = {
  STEP_MIN: 0.85,        // m per reposition, minimum
  STEP_MAX: 2.10,        // m per reposition, maximum
  CD: 0.85,              // s between repositions  → ~1.55 m/s average closing
  CD_BLOCKED: 0.40,      // s retry when the step lands inside geometry
  REACH: 3.20,           // m — the attack radius. Entering it starts the windup
  RING_TELL: 1.55,       // × REACH — where the floor ring and whine become audible
  WINDUP: 2.60,          // s inside the ring, unobserved, before it takes you
  WINDUP_DECAY: 1.90,    // s^-1 — how fast the windup bleeds off once observed
  ABORT_CD: 2.20,        // s frozen after a look-aborted attack
  FLEE_AT: 2.30,         // m — closer than this while observed and it will bolt
                         //     the moment you break line of sight
  LOOK_DOT: 0.52,        // cos of half-angle counted as "you are looking at it"
  LOOK_RANGE: 62,        // m beyond which your gaze no longer pins it
  GRAB_LEAN: 0.55        // rad the body pitches toward you during windup
};
