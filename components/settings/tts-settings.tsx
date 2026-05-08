'use client';

import type { TTSProviderId } from '@/lib/audio/types';
import { TTSSettings as BaseTTSSettings } from './tts-settings-original';
import { BuiltInTTSVoiceSelector } from './tts-voice-selector';

interface TTSSettingsProps {
  selectedProviderId: TTSProviderId;
}

export function TTSSettings({ selectedProviderId }: TTSSettingsProps) {
  return (
    <div className="space-y-6">
      <BaseTTSSettings selectedProviderId={selectedProviderId} />
      <BuiltInTTSVoiceSelector selectedProviderId={selectedProviderId} />
    </div>
  );
}
