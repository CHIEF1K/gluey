"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { chatUpdate, insertChatEmoji, playChatTone } from "@/lib/chat-controls";
import { CHAT_MESSAGE_MAX, CHAT_NAME_MAX } from "@/lib/match-chat";
import type { ChatMessage } from "@/lib/match-chat";
import { Icon } from "./icons";

const NAME_KEY = "gluey-chat-name";
const CHAT_POLL_MS = 4000;
const emojis = [
  ["👏", "Clap"], ["🔥", "Fire"], ["🎉", "Celebrate"], ["🙌", "Hands up"],
  ["😂", "Laugh"], ["😮", "Surprised"], ["❤️", "Heart"], ["💪", "Strong"],
  ["⚽", "Football"], ["🏀", "Basketball"], ["🏈", "American football"], ["🏒", "Hockey"],
] as const;

export function MatchChat({ slug }: { slug: string }) {
  const endpoint = `/api/match/${encodeURIComponent(slug)}/chat`;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [connection, setConnection] = useState<"connecting" | "ready" | "offline" | "closed">("connecting");
  const [guest, setGuest] = useState("");
  const [draftName, setDraftName] = useState("");
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sound, setSound] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const feed = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLInputElement>(null);
  const emojiButton = useRef<HTMLButtonElement>(null);
  const follow = useRef(true);
  const focusComposer = useRef(false);
  const sentVersion = useRef(0);
  const lastMessage = useRef<number | null>(null);
  const audio = useRef<AudioContext | null>(null);
  const soundOn = useRef(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(NAME_KEY) ?? "";
      if (saved.trim() && saved.length <= CHAT_NAME_MAX) setGuest(saved);
    } catch {}
  }, []);

  useEffect(() => {
    let active = true;
    let fetching = false;
    let closed = false;
    const controller = new AbortController();

    async function loadChat() {
      if (!active || fetching || closed || document.visibilityState === "hidden") return;
      fetching = true;
      const version = sentVersion.current;
      try {
        const response = await fetch(endpoint, { signal: controller.signal });
        if (!active) return;
        if (response.status === 404) {
          closed = true;
          setConnection("closed");
          return;
        }
        if (!response.ok) throw new Error("Chat unavailable");
        const data: { messages: ChatMessage[] } = await response.json();
        if (!active) return;
        if (version === sentVersion.current) {
          const update = chatUpdate(lastMessage.current, data.messages);
          lastMessage.current = update.cursor;
          setMessages(data.messages);
          if (update.incoming && soundOn.current && audio.current) playChatTone(audio.current);
        }
        setConnection("ready");
      } catch {
        if (active) setConnection("offline");
      } finally {
        fetching = false;
      }
    }

    void loadChat();
    const timer = window.setInterval(loadChat, CHAT_POLL_MS);
    document.addEventListener("visibilitychange", loadChat);
    return () => {
      active = false;
      controller.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", loadChat);
    };
  }, [endpoint]);

  useEffect(() => {
    const element = feed.current;
    if (element && follow.current) element.scrollTop = element.scrollHeight;
  }, [messages]);

  useEffect(() => {
    if (guest && focusComposer.current) {
      focusComposer.current = false;
      composer.current?.focus();
    }
  }, [guest]);

  useEffect(() => () => {
    const context = audio.current;
    audio.current = null;
    if (context && context.state !== "closed") void context.close().catch(() => {});
  }, []);

  function toggleSound() {
    if (soundOn.current) {
      soundOn.current = false;
      setSound(false);
      return;
    }
    try {
      const context = audio.current ?? new AudioContext();
      audio.current = context;
      soundOn.current = true;
      setSound(true);
      void context.resume().catch(() => {
        if (audio.current === context) {
          soundOn.current = false;
          setSound(false);
        }
      });
    } catch {
      setSound(false);
    }
  }

  function addEmoji(emoji: string) {
    const field = composer.current;
    if (!field || sending) return;
    const update = insertChatEmoji(draft, emoji, field.selectionStart ?? draft.length, field.selectionEnd ?? draft.length);
    if (!update) {
      setError(`Messages can have up to ${CHAT_MESSAGE_MAX} characters.`);
      return;
    }
    setError("");
    setDraft(update.text);
    setPickerOpen(false);
    window.requestAnimationFrame(() => {
      field.focus();
      field.setSelectionRange(update.cursor, update.cursor);
    });
  }

  function join(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = draftName.trim();
    if (!name) return;
    focusComposer.current = true;
    setGuest(name);
    try { localStorage.setItem(NAME_KEY, name); } catch {}
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!guest || !draft.trim() || connection !== "ready" || sending) return;
    setSending(true);
    setError("");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: guest, text: draft }),
      });
      const result: { message?: ChatMessage; error?: string } = await response.json();
      if (!response.ok || !result.message) throw new Error(result.error ?? "Could not send your message.");
      const message = result.message;
      sentVersion.current += 1;
      follow.current = true;
      setMessages((current) => current.some((item) => item.id === message.id) ? current : [...current, message].slice(-50));
      setDraft("");
      setPickerOpen(false);
      composer.current?.focus();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not send your message.");
    } finally {
      setSending(false);
    }
  }

  const empty = connection === "connecting" ? "Connecting to chat…"
    : connection === "offline" ? "Chat is reconnecting…"
    : connection === "closed" ? "This match chat has closed."
    : "No messages yet.";

  return <section className="match-chat" aria-labelledby="match-chat-title">
    <header className="chat-header">
      <h2 id="match-chat-title"><Icon name="chat" width="18" height="18" /> Live chat</h2>
      <button type="button" className="icon-button chat-tool" aria-label="Chat sound" aria-pressed={sound}
        title={sound ? "Mute chat sounds" : "Enable chat sounds"} onClick={toggleSound}>
        <Icon name={sound ? "sound" : "muted"} width="18" height="18" />
      </button>
    </header>
    <div className="chat-feed" ref={feed} role="log" aria-label="Match messages" tabIndex={0}
      onScroll={(event) => {
        const list = event.currentTarget;
        follow.current = list.scrollHeight - list.scrollTop - list.clientHeight < 36;
      }}>
      {messages.length > 0 ? <ol className="chat-messages">
        {messages.map((message) => <li key={message.id}>
          <strong>{message.name}</strong>
          <p>{message.text}</p>
        </li>)}
      </ol> : <p className="chat-empty">{empty}</p>}
    </div>
    {connection !== "closed" && <div className="chat-controls">
      {guest ? <form className="chat-form" onSubmit={send} onKeyDown={(event) => {
        if (event.key === "Escape" && pickerOpen) {
          setPickerOpen(false);
          emojiButton.current?.focus();
        }
      }}>
        <label htmlFor="chat-message">Message <span className="chat-guest">· {guest}</span></label>
        <div className="chat-input-row">
          <input id="chat-message" ref={composer} placeholder="Write a message" value={draft} maxLength={CHAT_MESSAGE_MAX}
            autoComplete="off" onChange={(event) => setDraft(event.target.value)} required readOnly={sending} />
          <button type="button" className="icon-button chat-tool" ref={emojiButton} aria-label="Add emoji"
            aria-expanded={pickerOpen} aria-controls={pickerOpen ? "chat-emojis" : undefined}
            disabled={sending} onClick={() => setPickerOpen((open) => !open)}>
            <Icon name="smile" width="18" height="18" />
          </button>
          <button className="button" type="submit" disabled={connection !== "ready" || sending || !draft.trim()}>{sending ? "Sending…" : "Send"}</button>
        </div>
        {pickerOpen && <div className="chat-emojis" id="chat-emojis" role="group" aria-label="Emoji picker">
          {emojis.map(([emoji, label]) => <button key={emoji} type="button" aria-label={`Add ${label} emoji`}
            title={label} onClick={() => addEmoji(emoji)}>{emoji}</button>)}
        </div>}
        {(error || (connection === "offline" && messages.length > 0)) && <p className="chat-feedback" role="status">{error || "Chat is reconnecting…"}</p>}
      </form> : <form className="chat-form" onSubmit={join}>
        <label htmlFor="chat-name">Join as a guest</label>
        <div className="chat-input-row">
          <input id="chat-name" placeholder="Display name" value={draftName} maxLength={CHAT_NAME_MAX}
            onChange={(event) => setDraftName(event.target.value)} autoComplete="nickname" required />
          <button className="button" type="submit" disabled={!draftName.trim()}>Join</button>
        </div>
      </form>}
    </div>}
  </section>;
}
