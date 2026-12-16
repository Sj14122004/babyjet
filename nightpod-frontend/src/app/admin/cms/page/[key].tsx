import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { errorMessage } from '@/api/client';
import { CmsForm } from '@/components/cms/CmsForm';
import { AppText } from '@/components/ui/AppText';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { ErrorState, LoadingView } from '@/components/ui/States';
import { useRemote } from '@/hooks/useRemote';
import { useUnsavedGuard } from '@/hooks/useUnsavedGuard';
import { formatDateTime } from '@/lib/format';
import { openPage } from '@/lib/openPage';
import * as cms from '@/services/cms.service';
import type { PageContent, PageDef } from '@/types/cms';

export default function EditPage() {
  const { key } = useLocalSearchParams<{ key: string }>();
  const remote = useRemote(async (s) => ({ overview: await cms.overview(s), page: await cms.getPage(String(key), s) }), [key]);
  const def = remote.data?.overview.pages[String(key)];
  if (remote.loading) return <LoadingView label="Loading page…" />;
  if (!remote.data || !def) return <ErrorState message={remote.error ?? 'Page not found.'} onRetry={remote.reload} />;
  return <Editor key={String(key)} def={def} page={remote.data.page} />;
}

function Editor({ def, page }: { def: PageDef; page: PageContent }) {
  const [values, setValues] = useState(page.data);
  const [info, setInfo] = useState({ by: page.updatedBy, at: page.updatedAt });
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  useUnsavedGuard(dirty);

  const save = async () => {
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      const next = await cms.savePage(page.key, values);
      setValues(next.data);
      setInfo({ by: next.updatedBy, at: next.updatedAt });
      setDirty(false);
      setSaved(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll width="narrow" edges={['left', 'right', 'bottom']}>
      <AppText variant="title">{def.label}</AppText>
      <AppText muted>
        {def.description}
        {info.at ? ` Last saved by ${info.by || 'an admin'}, ${formatDateTime(info.at)}.` : ''}
      </AppText>
      <Card>
        <CmsForm
          fields={def.fields}
          values={values}
          onChange={(v) => {
            setValues(v);
            setDirty(true);
            setSaved(false);
          }}
        />
      </Card>
      {error ? <Banner tone="error" message={error} /> : null}
      {saved ? <Banner tone="success" message="Saved. The website shows it within a minute." /> : null}
      <Button title="Save and publish" onPress={() => void save()} loading={busy} disabled={!dirty} />
      <Button title="View page" variant="secondary" onPress={() => openPage(def.path)} />
    </Screen>
  );
}
