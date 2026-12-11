import Constants from 'expo-constants';
import { Download, Share } from 'lucide-react-native';
import { useState } from 'react';

import { ChoiceDialog, Field, ListItem, Screen, SectionLabel } from '@/components/app';
import { useDialogs } from '@/components/dialogs';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { pickTextFile, shareTextFile } from '@/lib/files';
import { exportJson, importJson } from '@/lib/serialize';
import { useStore } from '@/lib/store';
import { DATE_FORMATS, formatDate } from '@/lib/time';
import type { SortOrder, ThemePref } from '@/lib/types';

const SORT_OPTIONS: { label: string; value: SortOrder }[] = [
  { label: 'Oldest first', value: 'asc' },
  { label: 'Newest first', value: 'desc' },
  { label: 'As added', value: 'none' },
];
const SORT_MILESTONE_OPTIONS: { label: string; value: SortOrder }[] = [
  { label: 'Shortest first', value: 'asc' },
  { label: 'Longest first', value: 'desc' },
  { label: 'As added', value: 'none' },
];
const THEMES: { label: string; value: ThemePref }[] = [
  { label: 'System', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

const SAMPLE_DATE = new Date(2023, 0, 1);

type Picker = 'dateFormat' | 'sortNotes' | 'sortMilestones' | 'average' | null;

export default function SettingsScreen() {
  const { settings, setSettings, addictions, importMany } = useStore();
  const { toast, confirm } = useDialogs();
  const [picker, setPicker] = useState<Picker>(null);
  const [avgDraft, setAvgDraft] = useState('');

  const onExport = async () => {
    if (addictions.length === 0) return toast('Nothing to export yet');
    try {
      await shareTextFile('sobriety_data.json', exportJson(addictions));
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Export failed');
    }
  };

  const onImport = async () => {
    try {
      const text = await pickTextFile();
      if (text == null) return;
      const list = importJson(text);
      const ok = await confirm({
        title: `Import ${list.length} tracker${list.length === 1 ? '' : 's'}?`,
        message: 'They are added next to your current trackers. Nothing is overwritten.',
        confirmLabel: 'Import',
      });
      if (!ok) return;
      importMany(list);
      toast(`Imported ${list.length} tracker${list.length === 1 ? '' : 's'}`);
    } catch (e) {
      toast(e instanceof Error ? `Couldn't import: ${e.message}` : "Couldn't import that file");
    }
  };

  const saveAverage = () => {
    const n = parseInt(avgDraft, 10);
    setSettings({ averageWindow: Number.isFinite(n) && n >= 0 ? n : 3 });
    setPicker(null);
  };

  const toggleRow = (title: string, checked: boolean, onChange: (v: boolean) => void, description?: string) => (
    <ListItem title={title} description={description} right={<Switch checked={checked} onCheckedChange={onChange} />} />
  );

  return (
    <Screen>
      <SectionLabel>Appearance</SectionLabel>
      <Card className="py-4">
        <CardContent className="px-4">
          <ToggleGroup type="single" variant="outline" className="w-full" value={settings.theme} onValueChange={(v) => v && setSettings({ theme: v as ThemePref })}>
            {THEMES.map((o, i) => (
              <ToggleGroupItem key={o.value} value={o.value} isFirst={i === 0} isLast={i === THEMES.length - 1} className="flex-1" aria-label={o.label}>
                <Text>{o.label}</Text>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </CardContent>
      </Card>

      <SectionLabel className="mt-2">General</SectionLabel>
      <Card className="gap-0 py-2">
        <ListItem title="Date format" description={formatDate(SAMPLE_DATE, settings.dateFormat)} onPress={() => setPicker('dateFormat')} />
        <Separator />
        {toggleRow('Add note after relapse', settings.addNoteAfterRelapse, (v) => setSettings({ addNoteAfterRelapse: v }), 'Offer to write a note when you log a relapse')}
        <Separator />
        <ListItem
          title="Recent average"
          description={settings.averageWindow === 0 ? 'Hidden' : `Last ${settings.averageWindow} attempts`}
          onPress={() => { setAvgDraft(String(settings.averageWindow)); setPicker('average'); }}
        />
      </Card>

      <SectionLabel className="mt-2">Notes and milestones</SectionLabel>
      <Card className="gap-0 py-2">
        <ListItem title="Sort notes" description={SORT_OPTIONS.find((o) => o.value === settings.sortNotes)?.label} onPress={() => setPicker('sortNotes')} />
        <Separator />
        <ListItem title="Sort milestones" description={SORT_MILESTONE_OPTIONS.find((o) => o.value === settings.sortMilestones)?.label} onPress={() => setPicker('sortMilestones')} />
        <Separator />
        {toggleRow('Hide completed milestones', settings.hideCompletedMilestones, (v) => setSettings({ hideCompletedMilestones: v }))}
      </Card>

      <SectionLabel className="mt-2">Data</SectionLabel>
      <Card className="gap-0 py-2">
        <ListItem icon={Share} title="Export data" description="Save a JSON backup" onPress={onExport} />
        <Separator />
        <ListItem icon={Download} title="Import data" description="From a SoberMax or Sobriety backup" onPress={onImport} />
      </Card>

      <SectionLabel className="mt-2">About</SectionLabel>
      <Card className="gap-0 py-2">
        <ListItem title="Version" right={<Text variant="muted">{Constants.expoConfig?.version ?? '1.0.0'}</Text>} />
        <Separator />
        <ListItem title="Privacy" description="No accounts, no tracking. Your data never leaves this device unless you export it." />
      </Card>

      <ChoiceDialog
        open={picker === 'dateFormat'}
        onOpenChange={(o) => !o && setPicker(null)}
        title="Date format"
        options={DATE_FORMATS.map((f) => ({ label: formatDate(SAMPLE_DATE, f), value: f }))}
        value={settings.dateFormat}
        onChange={(dateFormat) => setSettings({ dateFormat })}
      />
      <ChoiceDialog
        open={picker === 'sortNotes'}
        onOpenChange={(o) => !o && setPicker(null)}
        title="Sort notes"
        options={SORT_OPTIONS}
        value={settings.sortNotes}
        onChange={(sortNotes) => setSettings({ sortNotes })}
      />
      <ChoiceDialog
        open={picker === 'sortMilestones'}
        onOpenChange={(o) => !o && setPicker(null)}
        title="Sort milestones"
        options={SORT_MILESTONE_OPTIONS}
        value={settings.sortMilestones}
        onChange={(sortMilestones) => setSettings({ sortMilestones })}
      />
      <Dialog open={picker === 'average'} onOpenChange={(o) => !o && setPicker(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Recent average</DialogTitle>
            <DialogDescription>How many of your most recent finished attempts to average. Use 0 to hide it.</DialogDescription>
          </DialogHeader>
          <Field nativeID="avg" keyboardType="number-pad" value={avgDraft} onChangeText={(v) => setAvgDraft(v.replace(/[^0-9]/g, ''))} />
          <DialogFooter>
            <Button variant="outline" onPress={() => setPicker(null)}><Text>Cancel</Text></Button>
            <Button onPress={saveAverage}><Text>Save</Text></Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Screen>
  );
}
