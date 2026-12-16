import { useLocalSearchParams, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { errorMessage } from '@/api/client';
import { CmsForm, emptyContent } from '@/components/cms/CmsForm';
import { goBack } from '@/components/nav/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { ErrorState, LoadingView } from '@/components/ui/States';
import { useAuth } from '@/context/AuthContext';
import { useRemote } from '@/hooks/useRemote';
import { useUnsavedGuard } from '@/hooks/useUnsavedGuard';
import { showAlert } from '@/lib/alert';
import { openPage } from '@/lib/openPage';
import * as cms from '@/services/cms.service';
import type { Content, Entry, KindDef } from '@/types/cms';

export default function EditEntry() {
  const params = useLocalSearchParams<{ kind: string; id: string }>();
  const kind = String(params.kind);
  const id = String(params.id);
  const isNew = id === 'new';
  const remote = useRemote(async (s) => ({ overview: await cms.overview(s), entry: isNew ? undefined : await cms.getEntry(kind, id, s) }), [kind, id]);
  const def = remote.data?.overview.kinds[kind];
  if (remote.loading) return <LoadingView />;
  if (!remote.data || !def) return <ErrorState message={remote.error ?? 'Entry not found.'} onRetry={remote.reload} />;
  return <Editor key={id} kind={kind} def={def} entry={remote.data.entry} />;
}

function startValues(def: KindDef, name: string): Content {
  const now = new Date();
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
  return {
    ...emptyContent(def.fields),
    ...Object.fromEntries(def.fields.filter((f) => f.type === 'select' && f.required).map((f) => [f.key, f.options?.[0]?.value ?? ''])),
    ...(def.fields.some((f) => f.key === 'date') ? { date: today, author: name } : {}),
  };
}

function Editor({ kind, def, entry }: { kind: string; def: KindDef; entry?: Entry }) {
  const { user } = useAuth();
  const [values, setValues] = useState(() => entry?.data ?? startValues(def, user?.name ?? ''));
  const [dirty, setDirty] = useState(false);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useUnsavedGuard(dirty && !done);

  // Leave only after the guard above has been switched off.
  useEffect(() => {
    if (done) goBack(`/admin/cms/items/${kind}` as Href);
  }, [done, kind]);

  const run = async (work: () => Promise<unknown>) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await work();
      setDone(true);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };
  const save = (published: boolean) => void run(() => (entry ? cms.updateEntry(kind, entry.id, { data: values, published }) : cms.createEntry(kind, values, published)));
  const remove = () =>
    entry &&
    showAlert(`Delete this ${def.one}?`, 'It disappears from the website and cannot be brought back.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void run(() => cms.deleteEntry(kind, entry.id)) },
    ]);
  const path = entry?.published && entry.slug ? (kind === 'post' ? `/blog/${entry.slug}` : `/careers/${entry.slug}`) : null;

  return (
    <Screen scroll width="narrow" edges={['left', 'right', 'bottom']}>
      <AppText variant="title">{entry ? `Edit ${def.one}` : `New ${def.one}`}</AppText>
      <Card>
        <CmsForm
          fields={def.fields}
          values={values}
          onChange={(v) => {
            setValues(v);
            setDirty(true);
          }}
        />
      </Card>
      {error ? <Banner tone="error" message={error} /> : null}
      <Button title={entry?.published ? 'Save changes' : 'Save and publish'} onPress={() => save(true)} loading={busy} disabled={!!entry?.published && !dirty} />
      <Button title={entry?.published ? 'Save and hide from the website' : 'Save as draft'} variant="secondary" onPress={() => save(false)} disabled={busy} />
      {path ? <Button title="View on the website" variant="secondary" onPress={() => openPage(path)} /> : null}
      {entry ? <Button title="Delete" variant="danger" onPress={remove} disabled={busy} /> : null}
    </Screen>
  );
}
