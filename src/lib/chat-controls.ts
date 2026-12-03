import { CHAT_MESSAGE_MAX } from "./match-chat.ts";
import type { ChatMessage } from "./match-chat.ts";

export function chatUpdate(previous: number | null, messages: ChatMessage[]) {
  return {
    cursor: messages.reduce((latest, message) => Math.max(latest, message.id), previous ?? 0),
    incoming: previous !== null && messages.some((message) => message.id > previous && !message.own),
  };
}

export function insertChatEmoji(text: string, emoji: string, start: number, end: number) {
  const updated = text.slice(0, start) + emoji + text.slice(end);
  return updated.length <= CHAT_MESSAGE_MAX ? { text: updated, cursor: start + emoji.length } : null;
}

export function playChatTone(context: AudioContext) {
  if (context.state !== "running") return;
  const now = context.currentTime;
  const tone = context.createOscillator();
  const volume = context.createGain();
  tone.frequency.setValueAtTime(660, now);
  tone.frequency.setValueAtTime(880, now + 0.08);
  volume.gain.setValueAtTime(0.06, now);
  volume.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
  tone.connect(volume).connect(context.destination);
  tone.start(now);
  tone.stop(now + 0.18);
}
