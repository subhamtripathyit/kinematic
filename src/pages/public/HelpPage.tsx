/** "/help": topic shortcuts, camera setup and common questions. */
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../cloud/AuthGate';
import { PageContainer } from '../../components/layout/PageContainer';
import { PageHeader } from '../../components/layout/PageHeader';
import { AccordionItem } from '../../components/ui/Accordion';
import { usePageMeta } from '../../hooks/usePageMeta';
import { t } from '../../i18n';

const ROW = 'flex min-h-14 items-center justify-between gap-4 rounded-card bg-panel px-4 py-3 font-semibold hover:ring-2 hover:ring-accent';

const QUESTIONS = [
  ['Do I need a gym?', 'No. Choose a bodyweight exercise to train at home.'],
  ['Why was a rep not counted?', 'Check the camera angle, the lighting and that your whole body is in view. A rep that stops short is counted as partial.'],
  ['The camera does not start. What can I do?', 'Allow camera access in your browser, close other apps that are using the camera, and use Chrome, Edge or Safari.'],
  ['Where is my history?', 'Workout and body data stay in this browser. Export a backup from History before you switch devices.'],
  ['Which languages does the coach speak?', 'English and Hindi. The language switch changes both the app and the voice.'],
];

export default function HelpPage() {
  const { status } = useAuth();
  usePageMeta(t('Help centre'), t('Getting started, camera setup and answers to common questions about Kinematic.'));

  const topics = [
    ['/how-it-works', 'Getting started'],
    ['#camera-setup', 'Camera setup'],
    ['/exercises', 'Exercise guides'],
    ['/workouts', 'Routines'],
    ['/privacy', 'Privacy and recordings'],
    ...(status === 'out' ? [['/login', 'Sign in']] : []),
  ];

  return (
    <PageContainer className="max-w-3xl! space-y-12 lg:px-5!">
      <div className="space-y-6">
        <PageHeader title={t('Help centre')} />
        <ul className="grid gap-3">
          {topics.map(([to, label]) => {
            const content = (
              <>
                {t(label)}
                <ChevronRight aria-hidden className="size-4 shrink-0 text-accent" />
              </>
            );
            return (
              <li key={to}>
                {to.startsWith('#') ? (
                  <a href={to} className={ROW}>
                    {content}
                  </a>
                ) : (
                  <Link to={to} className={ROW}>
                    {content}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <section id="camera-setup" className="scroll-mt-6 space-y-3">
        <h2 className="text-heading font-bold tracking-tight">{t('Camera setup')}</h2>
        <p className="text-dim">
          {t('Set your device 2–3 metres away and keep your whole body in view. Most exercises are filmed from the side and some from the front: each exercise guide says which.')}
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-heading font-bold tracking-tight">{t('Common questions')}</h2>
        <div>
          {QUESTIONS.map(([question, answer]) => (
            <AccordionItem key={question} title={t(question)}>
              <p>{t(answer)}</p>
            </AccordionItem>
          ))}
        </div>
      </section>
    </PageContainer>
  );
}
