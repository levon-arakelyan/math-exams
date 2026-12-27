import { useTranslation } from 'react-i18next';
import { DIFFICULTIES } from '../../config/taxonomy.js';
import { ADMIN_NAMESPACE } from '../../i18n/admin.js';
import { Field } from '../Field.jsx';
import { PartList } from './PartList.jsx';
import { PictureList } from './PictureList.jsx';
import { LineField, TextField } from './TextFields.jsx';

const createExample = () => ({ difficulty: DIFFICULTIES[0].id, question: '', solution: '' });
const createType = () => ({ title: '', steps: [''], examples: [createExample()] });

/**
 * All fields of a lesson in one language. `examIds` are the exams that use it. For `copies`,
 * `onCopyPicture` and `onRenamePicture`, see PictureList.
 */
export function LessonForm({
  topicId,
  lesson,
  language,
  examIds,
  copies,
  onChange,
  onCopyPicture,
  onRenamePicture,
}) {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  const change = (changes) => onChange({ ...lesson, ...changes });
  return (
    <>
      <p className="hint">{t('lesson.markup')}</p>
      <Section title={t('lesson.idea')}>
        <TextField
          label={t('lesson.text')}
          value={lesson.idea}
          language={language}
          onChange={(idea) => change({ idea })}
        />
      </Section>
      <Section title={t('lesson.rules')}>
        <PartList
          parts={lesson.rules}
          examIds={examIds}
          create={() => ({ title: '', text: '' })}
          addText={t('lesson.addRules')}
          onChange={(rules) => change({ rules })}
        >
          {(rule, changeRule) => (
            <>
              <LineField
                label={t('lesson.title')}
                value={rule.title}
                language={language}
                onChange={(title) => changeRule({ title })}
              />
              <TextField
                label={t('lesson.text')}
                value={rule.text}
                language={language}
                onChange={(text) => changeRule({ text })}
              />
            </>
          )}
        </PartList>
      </Section>
      {lesson.types ? (
        <Section title={t('lesson.types')}>
          <PartList
            parts={lesson.types}
            examIds={examIds}
            create={createType}
            addText={t('lesson.addTypes')}
            onChange={(types) => change({ types })}
          >
            {(type, changeType) => <TypeFields type={type} language={language} onChange={changeType} />}
          </PartList>
        </Section>
      ) : (
        <Section title={t('lesson.examples')}>
          <ExampleList
            examples={lesson.examples}
            examIds={examIds}
            language={language}
            onChange={(examples) => change({ examples })}
          />
        </Section>
      )}
      <Section title={t('lesson.mistakes')}>
        <PartList
          parts={lesson.mistakes}
          examIds={examIds}
          create={() => ({ text: '' })}
          addText={t('lesson.addMistakes')}
          onChange={(mistakes) => change({ mistakes })}
        >
          {({ text }, changeMistake) => (
            <TextField
              label={t('lesson.text')}
              value={text}
              language={language}
              onChange={(value) => changeMistake({ text: value })}
            />
          )}
        </PartList>
      </Section>
      <Section title={t('lesson.pictures')}>
        <PictureList
          topicId={topicId}
          language={language}
          figures={lesson.figures ?? {}}
          copies={copies}
          onChange={(figures) => change({ figures })}
          onCopy={onCopyPicture}
          onRename={onRenamePicture}
        />
      </Section>
    </>
  );
}

export const Section = ({ title, children }) => (
  <section className="admin-section">
    <h3>{title}</h3>
    {children}
  </section>
);

function TypeFields({ type, language, onChange }) {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  const changeText = (text) => onChange({ text: text === '' ? undefined : text });
  return (
    <>
      <LineField
        label={t('lesson.title')}
        value={type.title}
        language={language}
        onChange={(title) => onChange({ title })}
      />
      <TextField label={t('lesson.optionalText')} value={type.text} language={language} onChange={changeText} />
      <h4>{t('lesson.steps')}</h4>
      {/* Steps are plain texts, and a list of parts needs objects. */}
      <PartList
        parts={type.steps.map((text) => ({ text }))}
        create={() => ({ text: '' })}
        addText={t('lesson.addSteps')}
        getTitle={(i) => t('lesson.step', { number: i + 1 })}
        onChange={(steps) => onChange({ steps: steps.map(({ text }) => text) })}
      >
        {({ text }, change, i) => (
          <input
            className="input"
            value={text}
            lang={language}
            aria-label={t('lesson.step', { number: i + 1 })}
            onChange={(event) => change({ text: event.target.value })}
          />
        )}
      </PartList>
      <h4>{t('lesson.examples')}</h4>
      <ExampleList
        examples={type.examples}
        language={language}
        onChange={(examples) => onChange({ examples })}
      />
    </>
  );
}

function ExampleList({ examples, examIds, language, onChange }) {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  const { t: common } = useTranslation();
  return (
    <PartList
      parts={examples}
      examIds={examIds}
      create={createExample}
      addText={t('lesson.addExamples')}
      getTitle={(i) => t('lesson.example', { number: i + 1 })}
      onChange={onChange}
    >
      {({ difficulty, question, solution }, change) => (
        <>
          <Field label={t('lesson.difficulty')}>
            <select
              className="input"
              value={difficulty}
              onChange={(event) => change({ difficulty: event.target.value })}
            >
              {DIFFICULTIES.map(({ id }) => (
                <option key={id} value={id}>
                  {common(`difficulty.${id}`)}
                </option>
              ))}
            </select>
          </Field>
          <TextField
            label={t('lesson.question')}
            value={question}
            language={language}
            onChange={(value) => change({ question: value })}
          />
          <TextField
            label={t('lesson.solution')}
            value={solution}
            language={language}
            onChange={(value) => change({ solution: value })}
          />
        </>
      )}
    </PartList>
  );
}
