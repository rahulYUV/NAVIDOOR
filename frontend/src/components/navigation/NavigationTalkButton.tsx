import React, { useEffect } from 'react';
import { AppState, DeviceEventEmitter, Platform } from 'react-native';
import { useNavidoorStore } from '../../store/useNavidoorStore';
import { unlockWebSpeech } from '../../utils/speechUtils';
import { UnifiedMicButton } from '../common/UnifiedMicButton';

// A single recording, independent of trip controls and continuous conversation.
function talk() {
  const state = useNavidoorStore.getState();
  if (state.activeMode !== 'navigate' || state.isProfileOpen || state.isSosModalOpen ||
      state.voiceState === 'thinking') return;
  unlockWebSpeech();
  if (state.voiceState === 'listening') void state.stopVoiceListening();
  else void state.startVoiceListening();
}

export function NavigationTalkButton({ iconOnly }: { iconOnly: boolean }) {
  const voiceState = useNavidoorStore(state => state.voiceState);
  useEffect(() => {
    // iOS, web and Expo Go have no app-level hardware volume key events. Talk stays available.
    if (Platform.OS !== 'android') return;
    const listener = DeviceEventEmitter.addListener('NavidoorVolumeDown', () => {
      if (AppState.currentState === 'active') talk();
    });
    return () => listener.remove();
  }, []);

  return (
    <UnifiedMicButton
      voiceState={voiceState}
      onPress={talk}
      showLabel={!iconOnly}
      compactLabel
      size={iconOnly ? 52 : 58}
      accessibilityLabel={voiceState === 'listening' ? 'Finish speaking' :
        voiceState === 'thinking' ? 'Processing your request' : 'Talk to NaviDoor'}
      accessibilityHint="Ask a question or give a walking destination. Pause to submit or tap again."
    />
  );
}
