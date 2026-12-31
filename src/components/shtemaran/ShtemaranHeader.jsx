import { Trans, useTranslation } from 'react-i18next';
import { useProgress } from '../../hooks/useProgress.jsx';
import { canDownload } from '../../storage/access.js';
import { BlackboardButton } from '../blackboard/BlackboardButton.jsx';
import { Calculator } from '../Calculator.jsx';
import { DownloadModal } from '../filters/DownloadModal.jsx';
import { ExamHeader } from './ExamHeader.jsx';

/** The header with the tools of the question bank. Without `download` it has no PDF, and students never see it. */
export function ShtemaranHeader({ questions, board, download }) {
  return (
    <ExamHeader>
      <AnsweredCount questions={questions} />
      <div className="shtemaran-tools">
        <BlackboardButton board={board} />
        <Calculator />
        {canDownload() && download && (
          <DownloadModal
            questionCount={download.questionCount}
            description={download.description}
            scope={download.scope}
            isPreparing={download.isPreparing}
            onDownload={download.start}
          />
        )}
      </div>
    </ExamHeader>
  );
}

function AnsweredCount({ questions }) {
  const { t } = useTranslation();
  const { progress } = useProgress();
  const answered = questions.filter(({ id }) => progress[id]).length;
  return (
    <p className="shtemaran-answered">
      {questions.length > 0 && (
        <Trans
          t={t}
          i18nKey="shtemaran.answered"
          values={{ answered, total: questions.length }}
          components={{ b: <b /> }}
        />
      )}
    </p>
  );
}
