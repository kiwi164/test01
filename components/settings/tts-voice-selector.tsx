'use client';

import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useI18n } from '@/lib/hooks/use-i18n';
import { useSettingsStore } from '@/lib/store/settings';
import { DEFAULT_TTS_VOICES, TTS_PROVIDERS } from '@/lib/audio/constants';
import type { TTSProviderId } from '@/lib/audio/types';
import { isCustomTTSProvider } from '@/lib/audio/types';

interface BuiltInTTSVoiceSelectorProps {
  selectedProviderId: TTSProviderId;
}

export function BuiltInTTSVoiceSelector({ selectedProviderId }: BuiltInTTSVoiceSelectorProps) {
  const { t } = useI18n();
  const ttsVoice = useSettingsStore((state) => state.ttsVoice);
  const ttsProvidersConfig = useSettingsStore((state) => state.ttsProvidersConfig);
  const activeProviderId = useSettingsStore((state) => state.ttsProviderId);
  const setTTSProviderConfig = useSettingsStore((state) => state.setTTSProviderConfig);
  const setTTSProvider = useSettingsStore((state) => state.setTTSProvider);
  const setTTSVoice = useSettingsStore((state) => state.setTTSVoice);

  const ttsProvider = TTS_PROVIDERS[selectedProviderId as keyof typeof TTS_PROVIDERS];
  const isCustom = isCustomTTSProvider(selectedProviderId);
  const isVoxCPM = selectedProviderId === 'voxcpm-tts';

  if (isCustom || isVoxCPM || !ttsProvider?.voices?.length) {
    return null;
  }

  const effectiveVoice =
    selectedProviderId === activeProviderId
      ? ttsVoice
      : DEFAULT_TTS_VOICES[selectedProviderId as keyof typeof DEFAULT_TTS_VOICES] || 'default';

  return (
    <div className="max-w-3xl space-y-2">
      <Label className="text-sm">{t('settings.ttsVoice')}</Label>
      <Select
        value={effectiveVoice}
        onValueChange={(voice) => {
          const voiceInfo = ttsProvider.voices.find((item) => item.id === voice);
          const compatibleModel = voiceInfo?.compatibleModels?.[0];
          const currentModel = ttsProvidersConfig[selectedProviderId]?.modelId;

          if (selectedProviderId !== activeProviderId) {
            setTTSProvider(selectedProviderId);
          }
          if (
            compatibleModel &&
            (!currentModel || !voiceInfo?.compatibleModels?.includes(currentModel))
          ) {
            setTTSProviderConfig(selectedProviderId, { modelId: compatibleModel });
          }
          setTTSVoice(voice);
        }}
      >
        <SelectTrigger className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {ttsProvider.voices.map((voice) => (
            <SelectItem key={voice.id} value={voice.id}>
              <div className="flex min-w-0 flex-col">
                <span>{voice.name}</span>
                {voice.description && (
                  <span className="truncate text-xs text-muted-foreground">
                    {t(`settings.${voice.description}`)}
                  </span>
                )}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
