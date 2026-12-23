import { STRINGS } from '../config/strings.js';
import { canUnlock, unlock, unlockWithSaved } from '../storage/vault.js';
import { el } from './dom.js';

const TEXT = STRINGS.gate;

/** Resolves once the questions are unlocked. Shows the password form only when it is needed. */
export async function passGate(root) {
  if (!canUnlock()) {
    root.replaceChildren(el('p', { class: 'notice is-error gate' }, TEXT.insecure));
    return new Promise(() => {});
  }
  const isUnlocked = await unlockWithSaved().catch((error) => {
    console.error(error);
    return false;
  });
  if (isUnlocked) return undefined;
  return new Promise((resolve) => showForm(root, resolve));
}

function showForm(root, onUnlock) {
  const message = el('p', { class: 'gate-error', role: 'alert' });
  const input = el('input', {
    type: 'password',
    class: 'input',
    required: true,
    autocomplete: 'current-password',
    oninput: () => showError(''),
  });
  const button = el('button', { type: 'submit', class: 'button is-primary' }, TEXT.submit);

  const showError = (text) => {
    message.textContent = text;
    input.classList.toggle('is-invalid', Boolean(text));
  };

  const onsubmit = async (event) => {
    event.preventDefault();
    button.disabled = true;
    button.textContent = TEXT.checking;
    try {
      if (await unlock(input.value.trim())) {
        onUnlock();
        return;
      }
      showError(TEXT.wrong);
    } catch (error) {
      console.error(error);
      showError(TEXT.loadError);
    }
    button.disabled = false;
    button.textContent = TEXT.submit;
    input.select();
  };

  root.replaceChildren(
    el(
      'form',
      { class: 'gate', onsubmit },
      el('h2', {}, TEXT.title),
      el('p', { class: 'hint' }, TEXT.hint),
      el('label', { class: 'field' }, el('span', { class: 'field-label' }, TEXT.label), input),
      message,
      button,
    ),
  );
  input.focus();
}
