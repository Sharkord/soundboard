import {
  usePush,
  useStoreSelector,
  useUserData,
} from "@sharkord/plugin-sdk/client";
import { useEffect, useRef } from "react";
import type { TSharkord } from "../contract";
import { playSound } from "./audio";
import { clearPlaying, setPlaying } from "./player-badge";
import { usePlaybackOptions, useStableCallback } from "./store";
import { MAX_RECENT, NO_IDS } from "./voice-controls";

// plays in a burst save the recent list once, not once per play
const RECENT_SAVE_DELAY_MS = 2000;

// what is playing in the voice channel, as opposed to previews
const channelSources = new Set<AudioBufferSourceNode>();

/**
 * Plays what the channel plays. Mounted for as long as the user is connected,
 * apart from any slot, so hiding the voice controls does not silence sounds.
 * The server pushes plays only to the voice channel, so this hears nothing
 * outside one.
 */
const Background = () => {
  const channelId = useStoreSelector((state) => state.currentVoiceChannelId);
  const deafened = useStoreSelector((state) => state.ownVoiceState.soundMuted);
  const ownUserId = useStoreSelector((state) => state.ownUserId);
  const playbackOptions = usePlaybackOptions();
  const { data, save } = useUserData<TSharkord>();

  // the recent list waiting to be saved, newest first
  const pendingRecent = useRef<string[]>(undefined);
  const recentTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const flushRecent = useStableCallback(() => {
    clearTimeout(recentTimer.current);

    if (!pendingRecent.current) return;

    save({ ...data, recent: pendingRecent.current }).catch(() => {});
    pendingRecent.current = undefined;
  });

  const recordRecent = (soundId: string) => {
    const recent = pendingRecent.current ?? data.recent ?? NO_IDS;

    pendingRecent.current = [
      soundId,
      ...recent.filter((id) => id !== soundId),
    ].slice(0, MAX_RECENT);

    clearTimeout(recentTimer.current);
    recentTimer.current = setTimeout(flushRecent, RECENT_SAVE_DELAY_MS);
  };

  usePush<TSharkord>(async (push) => {
    if (push.type !== "play") return;

    // tracked even while deafened: it says who played, not what you hear
    setPlaying(
      push.userId,
      {
        soundId: push.soundId,
        soundName: push.soundName,
        showBadge: push.showBadge,
      },
      push.durationMs,
    );

    // heard here, so popover, detached window and hotkeys all count
    if (push.userId === ownUserId) recordRecent(push.soundId);

    if (deafened) return;

    const source = await playSound(push.soundId, playbackOptions).catch(
      () => undefined,
    );

    if (!source) return;

    channelSources.add(source);
    source.onended = () => channelSources.delete(source);
  });

  // the channel's sounds stop with it, on leaving voice or moving straight to
  // another channel, and what is waiting is saved, not lost
  useEffect(
    () => () => {
      channelSources.forEach((source) => source.stop());
      channelSources.clear();
      clearPlaying();
      flushRecent();
    },
    [channelId, flushRecent],
  );

  return null;
};

export { Background };
