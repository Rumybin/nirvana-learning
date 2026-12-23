// A module built on this device is kept in IndexedDB, video included, so it opens like a published one.
const STORE = 'draft';

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('nirvana-learning', 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run(mode, action) {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const request = action(database.transaction(STORE, mode).objectStore(STORE));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function saveDraft(lesson, video) {
  return run('readwrite', (store) => store.put({ lesson, video }, STORE));
}

export async function loadDraft() {
  const draft = await run('readonly', (store) => store.get(STORE));
  if (!draft) throw new Error('No module has been built on this device yet.');
  return { ...draft.lesson, video: { src: URL.createObjectURL(draft.video) } };
}
