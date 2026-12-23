import { LOCAL_HOST, PDF } from '../config/constants.js';
import { STRINGS } from '../config/strings.js';
import {
  canSaveQuestions,
  getProjectFolder,
  loadKnownFormulas,
  PermissionDeniedError,
  saveQuestions,
  WrongFolderError,
} from '../storage/question-store.js';
import { el } from './dom.js';
import { isValidFormula } from './markup-view.js';
import { createReviewItem } from './review-item.js';

const TEXT = STRINGS.upload;
const isPdf = (file) =>
  file.type === PDF.MIME || file.name.toLowerCase().endsWith(PDF.FILE_EXTENSION);

/** Upload flow: choose a PDF, review what was found, save to the project folder. */
export function createUploadDialog(dialog, { hasQuestion, onSaved }) {
  const body = el('div', { class: 'dialog-body' });
  const closeButton = el(
    'button',
    { type: 'button', class: 'button', onclick: () => dialog.close() },
    TEXT.close,
  );
  dialog.replaceChildren(
    el('header', { class: 'dialog-head' }, el('h2', { id: 'upload-title' }, TEXT.title), closeButton),
    body,
  );
  dialog.setAttribute('aria-labelledby', 'upload-title');

  let reading = null;
  let imageUrls = [];
  let isSaving = false;

  const cleanUp = () => {
    reading?.abort();
    reading = null;
    imageUrls.forEach((url) => URL.revokeObjectURL(url));
    imageUrls = [];
  };
  dialog.addEventListener('close', cleanUp);
  // Escape must not interrupt a save halfway.
  dialog.addEventListener('cancel', (event) => {
    if (isSaving) event.preventDefault();
  });

  const showChooser = (error = null) => {
    if (!window.isSecureContext) {
      const url = new URL(window.location.href);
      url.protocol = 'http:';
      url.hostname = LOCAL_HOST;
      body.replaceChildren(
        el('p', { class: 'notice' }, TEXT.insecure, el('a', { href: url.href }, url.href)),
      );
      return;
    }
    if (!canSaveQuestions()) {
      body.replaceChildren(el('p', { class: 'notice' }, TEXT.unsupported));
      return;
    }
    const input = el('input', {
      type: 'file',
      accept: PDF.MIME,
      onchange: () => input.files[0] && read(input.files[0]),
    });
    const zone = el(
      'label',
      {
        class: 'dropzone',
        ondragover: (event) => {
          event.preventDefault();
          zone.classList.add('is-over');
        },
        ondragleave: () => zone.classList.remove('is-over'),
        ondrop: (event) => {
          event.preventDefault();
          zone.classList.remove('is-over');
          if (event.dataTransfer.files[0]) read(event.dataTransfer.files[0]);
        },
      },
      input,
      el('strong', {}, TEXT.drop),
      el('span', {}, TEXT.dropHint),
    );
    body.replaceChildren(...(error ? [errorNotice(error)] : []), zone);
  };

  const read = async (file) => {
    if (!isPdf(file)) {
      showChooser(TEXT.notPdf);
      return;
    }
    const controller = new AbortController();
    reading = controller;
    const status = el('p', { role: 'status' }, TEXT.preparing);
    const bar = el('progress', { 'aria-label': TEXT.title });
    body.replaceChildren(el('div', { class: 'working' }, status, bar));
    try {
      // Loaded on demand: PDF.js is large and only uploads need it.
      const { extractQuestions } = await import('../pdf/extractor.js');
      const known = await loadKnownFormulas().catch(() => ({}));
      const result = await extractQuestions(file, {
        signal: controller.signal,
        onProgress: (page, total) => {
          status.textContent = TEXT.reading(page, total);
          bar.max = total;
          bar.value = page;
        },
      });
      showReview(result, known);
    } catch (error) {
      if (controller.signal.aborted) return;
      console.error(error);
      showChooser(TEXT.readError(error.message));
    }
  };

  const showReview = ({ drafts, failedPages }, known) => {
    if (drafts.length === 0) {
      showChooser(TEXT.noneFound);
      return;
    }
    const message = el('div', { role: 'alert' });
    const saveButton = el('button', {
      type: 'button',
      class: 'button is-primary',
      onclick: () => save(),
    });
    const included = () => items.filter((item) => item.isIncluded());
    const refresh = () => {
      const count = included().length;
      saveButton.textContent = TEXT.save(count);
      saveButton.disabled = count === 0;
    };
    const trackUrl = (blob) => {
      const url = URL.createObjectURL(blob);
      imageUrls.push(url);
      return url;
    };
    const formulaSync = createFormulaSync(known);
    const items = uniqueById(drafts).map((draft) =>
      createReviewItem(draft, {
        isDuplicate: hasQuestion(draft.id),
        trackUrl,
        formulaSync,
        onChange: refresh,
      }),
    );

    const save = async () => {
      const chosen = included();
      const incomplete = chosen.filter((item) => !item.validate());
      message.replaceChildren();
      if (incomplete.length > 0) {
        message.append(errorNotice(TEXT.incomplete(incomplete.map(({ id }) => id))));
        incomplete[0].node.scrollIntoView({ block: 'start' });
        return;
      }
      isSaving = true;
      saveButton.disabled = true;
      closeButton.disabled = true;
      try {
        const questions = await saveQuestions(await getProjectFolder(), {
          drafts: chosen.map((item) => item.getValue()),
          formulas: formulaSync.getTyped(),
          onProgress: (done, total) => {
            saveButton.textContent = TEXT.saving(done, total);
          },
        });
        cleanUp();
        onSaved(questions);
        body.replaceChildren(
          el('p', { class: 'notice is-success', role: 'status' }, TEXT.saved(chosen.length)),
        );
      } catch (error) {
        // AbortError: the folder picker was closed, so there is nothing to explain.
        if (error.name !== 'AbortError') message.append(errorNotice(describeSaveError(error)));
        refresh();
      } finally {
        isSaving = false;
        closeButton.disabled = false;
      }
    };

    refresh();
    body.replaceChildren(
      el('p', { class: 'review-count' }, TEXT.found(items.length)),
      ...(failedPages.length > 0 ? [errorNotice(TEXT.failedPages(failedPages))] : []),
      el('div', { class: 'review-list' }, items.map((item) => item.node)),
      el(
        'footer',
        { class: 'dialog-foot' },
        message,
        el('p', { class: 'hint' }, TEXT.folderHint),
        saveButton,
      ),
    );
  };

  return {
    open() {
      showChooser();
      dialog.showModal();
    },
  };
}

const errorNotice = (text) => el('p', { class: 'notice is-error' }, text);

const uniqueById = (drafts) => [...new Map(drafts.map((draft) => [draft.id, draft])).values()];

function describeSaveError(error) {
  if (error instanceof WrongFolderError) return TEXT.wrongFolder;
  if (error instanceof PermissionDeniedError || error.name === 'NotAllowedError') {
    return TEXT.permissionDenied;
  }
  console.error(error);
  return TEXT.saveError(error.message);
}

/** Typing the LaTeX for one formula image fills in every identical image. */
function createFormulaSync(known) {
  const typed = {};
  const listeners = new Map();
  return {
    get: (fingerprint) => typed[fingerprint] ?? known[fingerprint],
    set(fingerprint, tex) {
      typed[fingerprint] = tex;
      listeners.get(fingerprint)?.forEach((listener) => listener(tex));
    },
    subscribe(fingerprint, listener) {
      listeners.set(fingerprint, [...(listeners.get(fingerprint) ?? []), listener]);
    },
    getTyped: () => Object.fromEntries(Object.entries(typed).filter(([, tex]) => isValidFormula(tex))),
  };
}
