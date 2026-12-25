import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  DEFAULT_PRINT_OPTIONS,
  PRINT_BORDER,
  PRINT_CHOICES,
  PRINT_OPTION,
  PRINT_PAGE_BREAK,
} from '../../config/constants.js';
import { ICONS } from '../../config/icons.js';
import { usePageState } from '../../hooks/usePageState.jsx';
import { ScreenText } from '../ScreenText.jsx';

const MENU_ID = 'download-menu';
const OPTIONS_KEY = 'download-options';

/**
 * The download button and its popover, where students choose how the PDF looks. `onDownload` gets
 * the choice of each option, true for a checked one without choices, and null for the others.
 */
export function DownloadMenu({ isPreparing, isDisabled, onDownload }) {
  const { t } = useTranslation();
  const menuRef = useRef(null);
  const [options, setOptions] = usePageState(OPTIONS_KEY, DEFAULT_PRINT_OPTIONS);

  const change = (id, changes) =>
    setOptions({ ...options, [id]: { ...options[id], ...changes } });
  // There is nothing to separate when each question has its own page.
  const isChoiceDisabled = (choice) =>
    choice === PRINT_BORDER.LINE && options.pageBreaks.choice === PRINT_PAGE_BREAK.SEPARATE;

  const submit = (event) => {
    event.preventDefault();
    menuRef.current.hidePopover();
    onDownload(
      Object.fromEntries(
        Object.entries(options).map(([id, { isChecked, choice = true }]) => [
          id,
          isChecked ? choice : null,
        ]),
      ),
    );
  };

  return (
    <>
      <button
        type="button"
        className="button is-primary download"
        disabled={isPreparing || isDisabled}
        popoverTarget={MENU_ID}
      >
        <FontAwesomeIcon icon={ICONS.DOWNLOAD} />
        {isPreparing ? (
          t('filters.downloadBusy')
        ) : (
          <ScreenText text={t('filters.download')} shortText={t('filters.downloadShort')} />
        )}
        <FontAwesomeIcon icon={ICONS.OPEN} />
      </button>
      <form ref={menuRef} id={MENU_ID} popover="auto" className="download-menu" onSubmit={submit}>
        {Object.values(PRINT_OPTION).map((id) => (
          <DownloadOption
            key={id}
            id={id}
            {...options[id]}
            isChoiceDisabled={isChoiceDisabled}
            onChange={(changes) => change(id, changes)}
          />
        ))}
        <button type="submit" className="button is-primary">
          {t('filters.downloadStart')}
        </button>
      </form>
    </>
  );
}

/** A checkbox (only a title if the option is required) and its choices, disabled until checked. */
function DownloadOption({ id, isRequired, isChecked, choice, isChoiceDisabled, onChange }) {
  const { t } = useTranslation();
  const label = t(`filters.printOption.${id}`);
  const choices = PRINT_CHOICES[id];
  return (
    <div>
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
                name={`${MENU_ID}-${id}`}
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
