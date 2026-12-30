import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  DEFAULT_PRINT_OPTIONS,
  PRINT,
  PRINT_BORDER,
  PRINT_CHOICES,
  PRINT_OPTION,
  PRINT_PAGE_BREAK,
} from '../../config/constants.js';
import { ICONS } from '../../config/icons.js';
import { usePageState } from '../../hooks/usePageState.jsx';
import { Modal } from '../Modal.jsx';

const OPTIONS_KEY = 'download-options';
const SCOPE_NAME = 'download-scope';

/**
 * The download button and its modal, where students choose how the PDF looks. `onDownload` gets
 * the choice of each option, true for a checked one without choices, and null for the others.
 * `description` tells which filters are used, or is empty. Banks without filters have a `scope`
 * instead: which questions to print, as { label, value, choices: [{ value, label }], onChange }.
 */
export function DownloadModal({ questionCount, description, scope, isPreparing, onDownload }) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = usePageState(OPTIONS_KEY, DEFAULT_PRINT_OPTIONS);

  const change = (id, changes) =>
    setOptions({ ...options, [id]: { ...options[id], ...changes } });
  // There is nothing to separate when each question has its own page.
  const isChoiceDisabled = (choice) =>
    choice === PRINT_BORDER.LINE && options.pageBreaks.choice === PRINT_PAGE_BREAK.SEPARATE;

  const submit = () =>
    onDownload(
      Object.fromEntries(
        Object.entries(options).map(([id, { isChecked, choice = true }]) => [
          id,
          isChecked ? choice : null,
        ]),
      ),
    );

  return (
    <>
      <button
        type="button"
        className="button is-primary download"
        disabled={isPreparing || questionCount === 0}
        aria-haspopup="dialog"
        aria-label={t('filters.download')}
        onClick={() => setIsOpen(true)}
      >
        <FontAwesomeIcon icon={ICONS.DOWNLOAD} />
        {isPreparing ? (
          t('filters.downloadBusy')
        ) : (
          <span className="long-text">{t('filters.download')}</span>
        )}
      </button>
      {isOpen && (
        <Modal
          title={t('filters.download')}
          submitText={t('filters.downloadStart')}
          onSubmit={submit}
          onClose={() => setIsOpen(false)}
        >
          {scope ? (
            <DownloadScope {...scope} />
          ) : (
            description && <p className="download-note">{description}</p>
          )}
          {Object.values(PRINT_OPTION).map((id) => (
            <DownloadOption
              key={id}
              id={id}
              {...options[id]}
              isChoiceDisabled={isChoiceDisabled}
              onChange={(changes) => change(id, changes)}
            />
          ))}
          {questionCount > PRINT.LARGE_ABOVE && (
            <p className="download-note">{t('print.large', { count: questionCount })}</p>
          )}
        </Modal>
      )}
    </>
  );
}

/** Which questions will be in the PDF */
function DownloadScope({ label, value: chosen, choices, onChange }) {
  return (
    <div className="download-option">
      <p className="download-title">{label}</p>
      <div role="radiogroup" aria-label={label} className="download-choices">
        {choices.map(({ value, label: text }) => (
          <label key={value} className="check-row">
            <input
              type="radio"
              name={SCOPE_NAME}
              checked={value === chosen}
              onChange={() => onChange(value)}
            />
            {text}
          </label>
        ))}
      </div>
    </div>
  );
}

/** A checkbox (only a title if the option is required) and its choices, disabled until checked. */
function DownloadOption({ id, isRequired, isChecked, choice, isChoiceDisabled, onChange }) {
  const { t } = useTranslation();
  const label = t(`filters.printOption.${id}`);
  const choices = PRINT_CHOICES[id];
  return (
    <div className="download-option">
      {isRequired ? (
        <p className="download-title">{label}</p>
      ) : (
        <label className="check-row is-domain">
          <input
            type="checkbox"
            checked={isChecked}
            onChange={() => onChange({ isChecked: !isChecked })}
          />
          {label}
        </label>
      )}
      {choices && (
        <div role="radiogroup" aria-label={label} className="download-choices">
          {choices.map((value) => (
            <label key={value} className="check-row">
              <input
                type="radio"
                name={id}
                checked={choice === value}
                disabled={!isChecked || isChoiceDisabled(value)}
                onChange={() => onChange({ choice: value })}
              />
              {t(`filters.printChoice.${value}`)}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
