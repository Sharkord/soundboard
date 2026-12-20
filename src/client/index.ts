import { PluginSlot } from "@sharkord/plugin-sdk";
import type { TPluginComponentsMapBySlotId } from "@sharkord/plugin-sdk/client";
import { VoiceUserCardBadge, VoiceUserRowBadge } from "./player-badge";
import { UserSettings } from "./user-settings";
import { VoiceControls } from "./voice-controls";

const components: TPluginComponentsMapBySlotId = {
  [PluginSlot.VOICE_CONTROLS]: [VoiceControls],
  [PluginSlot.USER_SETTINGS]: [UserSettings],
  [PluginSlot.VOICE_USER_CARD]: [VoiceUserCardBadge],
  [PluginSlot.VOICE_USER_ROW]: [VoiceUserRowBadge],
};

export { Background } from "./background";
export { components };
