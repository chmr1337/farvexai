import { useState } from 'react';
import type { FormEvent } from 'react';
import { useT } from '../context/AppContext';
import { DemoApiError, demoLogin } from './api';
import type { DemoLogin } from './api';
import { BarBrand, LangSwitch } from './DemoFrame';
import { errorText } from './format';

interface Props {
  /** shown above the form, for example "Your demo session ended" */
  ended?: boolean;
  onSignedIn: (login: DemoLogin, name: string) => void;
}

export function SignIn({ ended, onSignedIn }: Props) {
  const { t } = useT();
  const [name, setName] = useState('');
  const [passcode, setPasscode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const explain = (err: unknown): string => {
    if (!(err instanceof DemoApiError)) return t('Something went wrong. Try again.', 'Er ging iets mis. Probeer het opnieuw.');
    if (err.code === 'invalid_passcode') {
      const left = err.attemptsLeft;
      const base = t('That passcode is not right.', 'Die toegangscode klopt niet.');
      return left === undefined ? base : `${base} ${t(`${left} ${left === 1 ? 'attempt' : 'attempts'} left.`, `Nog ${left} ${left === 1 ? 'poging' : 'pogingen'}.`)}`;
    }
    if (err.code === 'signins_exhausted') return errorText(err.code, t, err.message);
    if (err.status === 429 && err.retryAfter !== undefined) {
      const minutes = Math.max(1, Math.ceil(err.retryAfter / 60));
      return t(
        `Too many wrong attempts. Try again in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}.`,
        `Te veel foute pogingen. Probeer het over ${minutes} ${minutes === 1 ? 'minuut' : 'minuten'} opnieuw.`
      );
    }
    if (err.code === 'network') return err.message;
    if (err.status === 503) return errorText(err.code, t, err.message);
    return err.message || t('Something went wrong. Try again.', 'Er ging iets mis. Probeer het opnieuw.');
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const login = await demoLogin(passcode, name.trim());
      onSignedIn(login, login.workspace.userName);
    } catch (err) {
      setError(explain(err));
      setBusy(false);
    }
  };

  return (
    <div className="dm-page">
      <div className="ui ui-panel dm dm--auth">
        <header className="ui-win__bar dm-bar">
          <span className="ui-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <BarBrand />
          <span className="ui-spacer" />
          <LangSwitch />
        </header>
        <div className="dm-auth">
          <form className="dm-auth__card" onSubmit={submit}>
            <h1 className="dm-auth__title">{t('Sign in to the demo', 'Log in op de demo')}</h1>
            <p className="dm-auth__lead">
              {t(
                'A working Farvex workspace for a sample logistics company. Nothing here is a real company or real money.',
                'Een werkende Farvex-werkomgeving voor een voorbeeld-logistiekbedrijf. Niets hier is een echt bedrijf of echt geld.'
              )}
            </p>
            {ended && (
              <p className="dm-auth__ended" role="status">
                {t('Your demo session ended. Sign in to start a fresh one.', 'Uw demosessie is afgelopen. Log in om een nieuwe te starten.')}
              </p>
            )}
            <label className="field">
              {t('Your name', 'Uw naam')}
              <input type="text" name="name" value={name} maxLength={40} autoComplete="given-name" placeholder={t('Guest', 'Gast')} onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="field">
              {t('Demo passcode', 'Democode')}
              <input type="password" name="passcode" value={passcode} required autoComplete="off" onChange={(e) => setPasscode(e.target.value)} />
            </label>
            {error && (
              <p className="dm-auth__error" role="alert">
                {error}
              </p>
            )}
            <button type="submit" className="ui-btn dm-auth__go" disabled={busy || passcode === ''}>
              {busy ? t('Signing in…', 'Inloggen…') : t('Open the demo', 'Open de demo')}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
