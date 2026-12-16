import {warmSpeech, narratorUnavailable, retryNarrator} from './warm-narrator.js';
import {blockedHosts, explain, hosts} from './network-check.js';
// Manual notebook narration is independent of the classroom bell and teacher announcements.
export function lessonText(lesson) {
  const passage = lesson.comparisonReading ? lesson.passage?.replace(/^\d+\. /gm, '') : lesson.passage;
  const example = lesson.writingDemo
    ? ['Needs work.', lesson.writingDemo.weak, 'One way to fix it.', lesson.example, lesson.writingDemo.reason].join(' ')
    : lesson.example;
  return [lesson.intro, passage, example, ...(lesson.steps || []).map(([title, text]) => title + '. ' + text)].filter(Boolean).join(' ');
}

export function lessonVoice(source, lesson, recording, level = 'h4') {
  if (recording) {
    const heading = document.createElement(level); heading.className = 'voice-title';
    heading.textContent = 'Lesson narrator';
    const player = document.createElement('audio');
    player.controls = true;
    player.preload = 'metadata';
    player.src = recording;
    player.setAttribute('aria-label', 'Play the lesson narration');
    player.style.width = '100%';
    const link = document.createElement('a');
    link.href = recording;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Open the recording directly';
    const alternate = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = 'Use my device’s reading voice';
    alternate.append(summary);
    source.append(heading, player, link, alternate);
    const stopSpeech = deviceVoice(alternate, lesson, () => player.pause());
    player.addEventListener('play', () => {
      stopSpeech();
      if (window.speechSynthesis?.speaking) window.speechSynthesis.cancel();
    });
    player.addEventListener('error', () => { alternate.open = true; });
    return () => { player.pause(); stopSpeech(); };
  }
  const heading = document.createElement(level); heading.className = 'voice-title';
  heading.textContent = 'Lesson narrator';
  const play = document.createElement('button'), stop = document.createElement('button');
  play.type = stop.type = 'button';
  play.className = stop.className = 'plain';
  play.textContent = 'Play lesson narrator'; stop.textContent = 'Stop'; stop.disabled = true;
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  const note = document.createElement('small');
  note.textContent = narratorUnavailable()
    ? 'The warm narrator could not load earlier, so your device’s reading voice will read instead.'
    : 'First play downloads the voice model (about 92 MB) plus the player. Your browser can reuse them for other lessons.';
  const alternate = document.createElement('details'), summary = document.createElement('summary');
  summary.textContent = 'Use my device’s reading voice';
  alternate.append(summary);
  source.append(heading, note, play, stop, status, alternate);
  let session, paused;
  function reset(message = '') {
    session?.stop(); session = null; paused = false;
    play.textContent = 'Play lesson narrator'; stop.disabled = true;
    status.textContent = message;
  }
  const stopDevice = deviceVoice(alternate, lesson, () => reset());
  play.onclick = () => {
    if (session) {
      if (paused) session.resume(); else session.pause();
      paused = !paused;
      play.textContent = paused ? 'Resume' : 'Pause';
      status.textContent = paused ? 'Reading paused.' : 'Continuing the lesson…';
      return;
    }
    stopDevice();
    if (window.speechSynthesis?.speaking) window.speechSynthesis.cancel();
    play.textContent = 'Pause'; stop.disabled = false;
    status.textContent = 'Preparing the narrator…';
    const welcome = lesson.title ? 'Let’s explore this together. ' + lesson.title + '. ' : '';
    session = warmSpeech(welcome + lessonText(lesson), {
      status(message) { if (!paused) status.textContent = message; },
      end() { reset('Finished reading.'); },
      interrupted() { reset(); },
      failed() {
        // Switch to the device's own voice right away, then explain why if we can tell.
        reset('Reading with your device’s voice instead.');
        alternate.open = true; stopDevice.read();
        note.textContent = 'The warm narrator could not load, so your device’s reading voice is reading instead.';
        let known = null;
        try { known = sessionStorage.getItem('maple-narrator-why'); } catch { /* ignore */ }
        (known !== null ? Promise.resolve(known) : blockedHosts(hosts.narrator).then(blocked => explain(blocked, 'warm narrator'))).then(why => {
          try { sessionStorage.setItem('maple-narrator-why', why); } catch { /* ignore */ }
          if (why) note.textContent = why + ' Your device’s reading voice works now.';
        });
        if (!note.nextSibling?.classList?.contains('retry')) {
          const again = document.createElement('button');
          again.type = 'button'; again.className = 'plain retry'; again.textContent = 'Try the warm narrator again';
          again.onclick = () => { retryNarrator(); try { sessionStorage.removeItem('maple-narrator-why'); } catch { /* ignore */ } again.remove(); note.textContent = 'The warm narrator will try to load next time you press Play.'; };
          note.after(again);
        }
      }
    });
  };
  stop.onclick = () => reset('Reading stopped.');
  return () => { reset(); stopDevice(); };
}

function deviceVoice(source, lesson, beforeRead) {
  const text = lessonText(lesson);
  const read = document.createElement('button'), stop = document.createElement('button');
  const status = document.createElement('p');
  read.type = stop.type = 'button';
  read.className = stop.className = 'plain';
  read.textContent = 'Read lesson aloud';
  stop.textContent = 'Stop voice';
  stop.disabled = true;
  status.setAttribute('role', 'status');
  source.append(read, stop, status);
  const synth = window.speechSynthesis;
  // Ask the browser for voices while the student reads. Some devices populate them later.
  synth?.getVoices();
  let run = 0, utterance, timer, usingSpeech = false;
  function reset(message = '') {
    run++;
    clearTimeout(timer);
    if (usingSpeech) { usingSpeech = false; synth.cancel(); }
    utterance = null;
    read.disabled = false;
    stop.disabled = true;
    status.textContent = message;
  }
  read.onclick = () => {
    reset();
    beforeRead?.();
    const id = run;
    read.disabled = true;
    stop.disabled = false;
    status.textContent = 'Starting the lesson voice…';
    const fail = () => {
      if (id === run) reset('The voice couldn’t start. Check that the sound is on, then try again. On a phone or tablet, also check the text-to-speech voice in its settings.');
    };
    function speak() {
      if (id !== run) return;
      if (!synth || !window.SpeechSynthesisUtterance) { fail(); return; }
      usingSpeech = true;
      const parts = text.match(/.{1,160}(?:\s+|$)|\S{1,160}/gs) || [];
      let index = 0;
      function next() {
        if (id !== run) return;
        clearTimeout(timer);
        if (index === parts.length) { reset('Finished reading.'); return; }
        utterance = new SpeechSynthesisUtterance(parts[index++].trim());
        utterance.lang = 'en-US';
        utterance.rate = 0.94;
        utterance.onstart = () => {
          if (id !== run) return;
          status.textContent = 'Reading aloud…';
          clearTimeout(timer);
          timer = setTimeout(fail, 60000);
        };
        utterance.onend = next;
        utterance.onerror = fail;
        timer = setTimeout(fail, 7000);
        try { synth.speak(utterance); } catch { fail(); }
      }
      if (synth.paused) synth.resume();
      next();
    }
    if (synth?.speaking || synth?.pending) synth.cancel();
    speak();
  };
  stop.onclick = () => reset('Reading stopped.');
  const stopper = () => reset();
  stopper.read = () => read.onclick();
  return stopper;
}

export function bookNarrator(lesson, recording = null) {
  const host = document.createElement('section');
  document.getElementById('title').after(host);
  const stop = lessonVoice(host, lesson, recording, 'h2');
  window.addEventListener('pagehide', stop);
}
