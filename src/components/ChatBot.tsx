// Floating chat assistant (rule-based, src/lib/chat.ts). Closed on first render so prerendered HTML matches.
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Icon } from './Icon';
import { H } from '../lib/site';
import { useRouter } from '../lib/router';
import { reply, WELCOME, type Reply } from '../lib/chat';

type Msg = { id: number; from: 'bot' | 'user'; text: string; r?: Reply };

export function ChatBot() {
  const { navigate } = useRouter();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState('');
  const [hint, setHint] = useState(false);
  const idRef = useRef(0);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launchRef = useRef<HTMLButtonElement>(null);
  const timer = useRef(0);

  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem('chat-hint') === '1'; } catch { /* ignore */ }
    if (seen) return;
    const t = window.setTimeout(() => setHint(true), 5000);
    return () => window.clearTimeout(t);
  }, []);
  const dismissHint = () => { setHint(false); try { sessionStorage.setItem('chat-hint', '1'); } catch { /* ignore */ } };

  const botSay = (r: Reply) => {
    setTyping(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m, { id: ++idRef.current, from: 'bot', text: r.text, r }]);
    }, 500 + Math.min(r.text.length * 5, 700));
  };
  const openChat = () => { dismissHint(); setOpen(true); if (!msgs.length) botSay(WELCOME); };
  const closeChat = () => { setOpen(false); launchRef.current?.focus(); };
  const send = (q: string) => {
    const t = q.trim();
    if (!t || typing) return;
    setMsgs((m) => [...m, { id: ++idRef.current, from: 'user', text: t }]);
    setText('');
    botSay(reply(t));
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    if (window.innerWidth >= 1024) inputRef.current?.focus({ preventScroll: true });
    const k = (e: KeyboardEvent) => e.key === 'Escape' && closeChat();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open]);
  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' }); }, [msgs, typing]);

  const last = msgs[msgs.length - 1];
  const tone = { wa: 'bg-wa text-white hover:bg-wa-dark', danger: 'bg-danger text-white hover:brightness-110', primary: 'bg-primary text-white hover:bg-primary-dark' };

  return (
    <>
      {!open && (
        <div className="fixed bottom-[86px] right-3 z-40 flex items-end gap-2 lg:bottom-24 lg:right-6">
          {hint && (
            <div className="pop relative mb-2 max-w-[220px] rounded-2xl rounded-br-sm bg-white px-3.5 py-2.5 text-sm text-ink shadow-xl ring-1 ring-line">
              <button type="button" onClick={dismissHint} aria-label="Dismiss" className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full bg-ink text-white"><Icon name="close" className="size-3.5" /></button>
              <button type="button" onClick={openChat} className="text-left"><b className="block">Need help? 👋</b>Find a department, book or ask about timings.</button>
            </div>
          )}
          <button ref={launchRef} type="button" onClick={openChat} aria-label="Open chat assistant" aria-haspopup="dialog"
                  className="chat-launch relative isolate grid size-14 shrink-0 place-items-center rounded-full bg-primary text-white shadow-lg ring-4 ring-white transition-transform hover:scale-105">
            <Icon name="chat" className="size-7" />
          </button>
        </div>
      )}
      {open && (
        <div role="dialog" aria-label={`${H.shortName} assistant`}
             className="chat-panel fixed inset-x-0 bottom-0 z-[75] flex h-[min(85dvh,640px)] flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl ring-1 ring-line lg:inset-x-auto lg:bottom-6 lg:right-6 lg:h-[min(600px,calc(100dvh-48px))] lg:w-[400px] lg:rounded-3xl">
          <div className="relative flex items-center gap-3 overflow-hidden bg-gradient-to-r from-primary to-accent-ink px-4 py-3.5 text-white">
            <div className="relative grid size-10 shrink-0 place-items-center rounded-full bg-white/15">
              <Icon name="chat" className="size-5" />
              <span className="absolute bottom-0 right-0 size-3 rounded-full bg-emerald-400 ring-2 ring-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold leading-tight">{H.shortName}</p>
              <p className="text-xs text-white/75">Automated assistant · replies instantly</p>
            </div>
            <button type="button" onClick={closeChat} aria-label="Close chat" className="grid size-10 place-items-center rounded-full hover:bg-white/15"><Icon name="close" className="size-5" /></button>
          </div>
          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto overscroll-contain bg-surface px-3.5 py-4" aria-live="polite">
            {msgs.map((m) => (
              <div key={m.id} className={`chat-msg flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`} style={{ transformOrigin: m.from === 'user' ? 'bottom right' : 'bottom left' }}>
                {m.from === 'user' ? (
                  <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2.5 text-white">{m.text}</div>
                ) : (
                  <div className="max-w-[88%] rounded-2xl rounded-bl-md bg-white px-3.5 py-2.5 text-ink shadow-sm ring-1 ring-line/70">
                    <p className="whitespace-pre-line text-[15px] leading-relaxed">{m.text}</p>
                    {m.r?.actions?.length ? (
                      <div className="mt-2.5 flex flex-col gap-1.5">
                        {m.r.actions.map((a) => {
                          const internal = a.href.startsWith('/');
                          return (
                            <a key={a.label} href={a.href} {...(a.href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}
                               onClick={(e) => { if (internal) { e.preventDefault(); setOpen(false); navigate(a.href); } }}
                               className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${a.tone ? tone[a.tone] : 'bg-soft text-primary hover:bg-primary hover:text-white'}`}>
                              <Icon name={a.icon} className="size-4 shrink-0" /><span className="min-w-0 truncate">{a.label}</span>
                            </a>
                          );
                        })}
                      </div>
                    ) : null}
                  </div>
                )}
              </div>
            ))}
            {typing && (
              <div className="chat-msg flex" aria-label="Assistant is typing">
                <div className="flex gap-1 rounded-2xl rounded-bl-md bg-white px-4 py-3.5 shadow-sm ring-1 ring-line/70">
                  <span className="chat-dot size-2 rounded-full bg-primary" /><span className="chat-dot size-2 rounded-full bg-primary" /><span className="chat-dot size-2 rounded-full bg-primary" />
                </div>
              </div>
            )}
          </div>
          {!typing && last?.from === 'bot' && last.r?.chips?.length ? (
            <div className="flex gap-2 overflow-x-auto border-t border-line bg-white px-3 py-2.5 [scrollbar-width:none]">
              {last.r.chips.map((c, i) => (
                <button key={c} type="button" onClick={() => send(c)} style={{ animationDelay: `${i * 0.04}s` }}
                        className="chat-msg shrink-0 rounded-full border border-primary/30 px-3.5 py-1.5 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-white">{c}</button>
              ))}
            </div>
          ) : null}
          <form onSubmit={(e: FormEvent) => { e.preventDefault(); send(text); }} className="flex items-center gap-2 border-t border-line bg-white p-2.5">
            <label htmlFor="chat-input" className="sr-only">Type your question</label>
            <input id="chat-input" ref={inputRef} value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. knee pain, timings, MRI…"
                   autoComplete="off" maxLength={300} className="min-w-0 flex-1 rounded-full border border-line bg-surface px-4 py-2.5 text-[16px] outline-none focus:border-primary" />
            <button type="submit" aria-label="Send" disabled={!text.trim() || typing} className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-white transition-transform enabled:hover:scale-105 disabled:opacity-40">
              <Icon name="send" className="size-5" />
            </button>
          </form>
          <p className="bg-white pb-2 text-center text-[11px] text-muted" style={{ paddingBottom: 'max(.5rem, env(safe-area-inset-bottom))' }}>Automated replies · not medical advice · emergency: call 108</p>
        </div>
      )}
    </>
  );
}
