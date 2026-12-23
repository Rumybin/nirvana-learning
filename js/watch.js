import { formatClock, groupByStop } from './lesson.js';
import { createQuestion } from './question.js';

const overviewTemplate = document.querySelector('#overview-template');
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

export function setUpWatch({ lesson, progress, save, open, report, download }) {
  const screen = document.querySelector('[data-screen="watch"]');
  const video = screen.querySelector('video');
  const panel = screen.querySelector('.panel');
  const slider = screen.querySelector('.timeline input');
  const clock = screen.querySelector('.clock');
  const playButton = screen.querySelector('[data-action="play"]');
  const captionsButton = screen.querySelector('[data-action="captions"]');

  const stops = groupByStop(lesson.questions);
  let openStop = null;

  const isAnswered = ({ id }) => progress.answered[id];
  const nextStop = () => stops.find((stop) => !stop.questions.every(isAnswered));
  const lastStopBefore = (stop) => stops[stops.indexOf(stop) - 1]?.time ?? 0;

  function showOverview() {
    const next = nextStop();
    const overview = overviewTemplate.content.cloneNode(true);
    const heading = overview.querySelector('h2');
    if (!next) heading.textContent = `All ${lesson.questions.length} questions answered`;
    else if (next.time === Infinity) heading.textContent = 'Last questions at the end of the video';
    else heading.textContent = `The video stops at ${formatClock(next.time)}`;

    overview.querySelector('.stops').append(
      ...stops.map((stop, index) => {
        const item = document.createElement('li');
        const done = stop.questions.every(isAnswered);
        item.className = done ? 'is-done' : '';
        item.innerHTML = '<span class="numeral"></span><b></b><span></span>';
        item.children[0].textContent = index + 1;
        item.children[1].textContent = stop.time === Infinity ? 'End' : formatClock(stop.time);
        item.children[2].textContent = done ? 'Answered' : plural(stop.questions.length, 'question');
        return item;
      }),
    );
    panel.replaceChildren(overview);

    panel.querySelector('.button').hidden = Boolean(next);
    panel.querySelector('[data-action="download"]').addEventListener('click', download);
  }

  function saveAnswer(question, right) {
    progress.tries[question.id] = (progress.tries[question.id] ?? 0) + 1;
    if (right) progress.answered[question.id] = true;
    if (!nextStop()) progress.finishedAt ??= new Date().toISOString();
    save();
    if (!nextStop()) report();
  }

  function ask(stop) {
    openStop = stop;
    const question = stop.questions.find((item) => !isAnswered(item));
    const position = lesson.questions.filter(isAnswered).length + 1;

    const afterThis = () => {
      if (!nextStop()) return { label: 'Go to the cards', go: () => open('cards') };
      if (nextStop() === stop || video.ended) return { label: 'Next question', go: () => ask(nextStop()) };
      return { label: 'Continue the video', go: () => video.play() };
    };

    panel.replaceChildren(
      createQuestion(question, {
        label: `Question ${position} of ${lesson.questions.length}`,
        onAnswer(right) {
          saveAnswer(question, right);
          return right ? afterThis().label : '';
        },
        onNext: () => afterThis().go(),
        onReplay() {
          video.currentTime = lastStopBefore(stop);
          video.play();
        },
      }),
    );
    panel.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  function holdAtStop() {
    const stop = nextStop();
    if (!stop || stop === openStop || video.currentTime < stop.time) return;
    video.pause();
    video.currentTime = stop.time;
    ask(stop);
  }

  function showTime() {
    const played = video.duration ? video.currentTime / video.duration : 0;
    slider.value = video.currentTime;
    slider.style.setProperty('--played', played);
    clock.textContent = formatClock(video.currentTime);
  }

  function followPlayback() {
    if (video.paused) return;
    holdAtStop();
    showTime();
    requestAnimationFrame(followPlayback);
  }

  function placeStopMarks() {
    const marks = stops.map((stop, index) => {
      const mark = document.createElement('span');
      mark.className = 'timeline-mark';
      mark.style.setProperty('--at', Math.min(stop.time / video.duration, 1));
      mark.textContent = index + 1;
      return mark;
    });
    screen.querySelector('.timeline').append(...marks);
  }

  const togglePlay = () => (video.paused ? video.play() : video.pause());

  video.addEventListener('loadedmetadata', () => {
    slider.max = video.duration;
    placeStopMarks();
    const next = nextStop();
    if (next) video.currentTime = lastStopBefore(next);
  }, { once: true });

  video.addEventListener('play', () => {
    openStop = null;
    playButton.setAttribute('aria-label', 'Pause');
    screen.classList.add('is-playing');
    showOverview();
    screen.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    followPlayback();
  });

  video.addEventListener('pause', () => {
    playButton.setAttribute('aria-label', 'Play');
    screen.classList.remove('is-playing');
  });

  video.addEventListener('timeupdate', () => {
    holdAtStop();
    showTime();
  });

  video.addEventListener('ended', () => {
    if (nextStop()) ask(nextStop());
  });

  slider.addEventListener('input', () => {
    video.currentTime = Math.min(slider.value, nextStop()?.time ?? Infinity);
  });

  captionsButton.addEventListener('click', () => {
    const [track] = video.textTracks;
    const show = track.mode !== 'showing';
    track.mode = show ? 'showing' : 'hidden';
    captionsButton.setAttribute('aria-pressed', show);
  });

  video.addEventListener('click', togglePlay);
  playButton.addEventListener('click', togglePlay);
  window.addEventListener('hashchange', () => {
    if (location.hash !== '#watch') video.pause();
  });

  if (lesson.video.captions) {
    const track = document.createElement('track');
    Object.assign(track, { kind: 'subtitles', srclang: 'id', label: 'Indonesia', src: lesson.video.captions, default: true });
    video.append(track);
  } else captionsButton.hidden = true;
  if (lesson.video.poster) video.poster = lesson.video.poster;
  video.src = lesson.video.src;

  return () => {
    if (!openStop) showOverview();
  };
}
