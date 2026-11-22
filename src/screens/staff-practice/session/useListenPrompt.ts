import { useTranslation } from '@/shared/i18n';

/**
 * The "listen" card's copy before the preview: what's about to play, and —
 * when a ladder moves to a new key — which way it moved.
 */
export function useListenPrompt(keyLabel: string, keyChange: string | null) {
  const { t } = useTranslation();
  return keyChange
    ? { title: t('staff.prompt.nowIn', { key: keyLabel }), body: t('staff.prompt.listenFirst', { change: keyChange }) }
    : { title: t('staff.prompt.listen'), body: t('staff.prompt.follow') };
}
