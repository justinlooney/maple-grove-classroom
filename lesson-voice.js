// Manual notebook narration is independent of the classroom bell and teacher announcements.
export function lessonText(lesson) {
  const passage = lesson.comparisonReading ? lesson.passage?.replace(/^\d+\. /gm, '') : lesson.passage;
  const example = lesson.writingDemo
    ? ['Needs work.', lesson.writingDemo.weak, 'One way to fix it.', lesson.example, lesson.writingDemo.reason].join(' ')
    : lesson.example;
  return [lesson.intro, passage, example, ...(lesson.steps || []).map(([title, text]) => title + '. ' + text)].filter(Boolean).join(' ');
}

export function lessonVoice(source, lesson, recording) {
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
  let run = 0, audio, utterance, timer, usingSpeech = false;
  function reset(message = '') {
    run++;
    clearTimeout(timer);
    if (audio) { audio.onended = audio.onerror = null; audio.pause(); audio = null; }
    if (usingSpeech) { usingSpeech = false; synth.cancel(); }
    utterance = null;
    read.disabled = false;
    stop.disabled = true;
    status.textContent = message;
  }
  read.onclick = () => {
    reset();
    const id = run;
    read.disabled = true;
    stop.disabled = false;
    status.textContent = 'Starting the lesson voice…';
    const fail = () => {
      if (id === run) reset('The voice couldn’t start. Try again in Chrome and check your phone’s text-to-speech settings.');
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
    if (!recording) { speak(); return; }
    audio = new Audio(recording);
    function fallback() {
      if (id !== run || !audio) return;
      clearTimeout(timer);
      audio.onerror = audio.onended = null;
      audio.pause();
      audio = null;
      speak();
    }
    audio.onerror = fallback;
    audio.onended = () => { if (id === run) reset('Finished reading.'); };
    timer = setTimeout(fallback, 10000);
    audio.play().then(() => {
      if (id === run && audio) { clearTimeout(timer); status.textContent = 'Reading aloud…'; }
    }, fallback);
  };
  stop.onclick = () => reset('Reading stopped.');
  return () => reset();
}
