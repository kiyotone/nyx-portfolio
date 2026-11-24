'use client';

import { useEffect, useRef, useState } from 'react';

/* The Reference desk: a small LLM that answers as Kirtan, running entirely in
   the visitor's browser on WebGPU through WebLLM. Nothing loads until the
   visitor asks for it; WebLLM itself comes from a CDN at that moment, so it
   adds nothing to the page's bundle. */

type Msg = { role: 'user' | 'assistant'; content: string };
type Phase = 'idle' | 'unsupported' | 'loading' | 'ready' | 'error';

type Engine = {
  chat: {
    completions: {
      create: (req: Record<string, unknown>) => Promise<AsyncIterable<{ choices: { delta?: { content?: string } }[] }>>;
    };
  };
  interruptGenerate: () => void;
};

type WebLLM = {
  CreateMLCEngine: (id: string, opts: Record<string, unknown>) => Promise<Engine>;
  prebuiltAppConfig: { model_list: { model_id: string; model_lib: string }[] };
};

const SUGGESTIONS = ['What are you building right now?', 'What did you do on the paper?', 'What was your role at Medisha?'];

type Props = {
  system: string;
  modelUrl: string;
  baseModelId: string;
  webllm: string;
  downloadLabel: string;
  email: string;
};

export default function ReferenceDesk({ system, modelUrl, baseModelId, webllm, downloadLabel, email }: Props) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [progress, setProgress] = useState(0);
  const [progressText, setProgressText] = useState('');
  const [error, setError] = useState('');
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const engine = useRef<Engine | null>(null);
  const log = useRef<HTMLOListElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [msgs]);

  async function start() {
    setError('');
    const gpu = (navigator as Navigator & { gpu?: { requestAdapter: () => Promise<unknown> } }).gpu;
    const adapter = gpu ? await gpu.requestAdapter().catch(() => null) : null;
    if (!adapter) {
      setPhase('unsupported');
      return;
    }
    setPhase('loading');
    setProgress(0);
    setProgressText('Fetching the runtime');
    try {
      const lib = (await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ webllm)) as WebLLM;
      let id = baseModelId;
      let appConfig: Record<string, unknown> | undefined;
      if (modelUrl) {
        const base = lib.prebuiltAppConfig.model_list.find((m) => m.model_id === baseModelId);
        if (!base) throw new Error(`Base model ${baseModelId} is not in this WebLLM build.`);
        id = 'kirtan-desk';
        appConfig = { model_list: [{ model: modelUrl, model_id: id, model_lib: base.model_lib }] };
      }
      engine.current = await lib.CreateMLCEngine(id, {
        appConfig,
        initProgressCallback: (p: { progress: number; text: string }) => {
          setProgress(p.progress);
          setProgressText(p.text);
        },
      });
      setPhase('ready');
      setMsgs([{ role: 'assistant', content: "Hi, I'm the AI version of Kirtan. Ask me about my projects, the paper, or my work." }]);
      requestAnimationFrame(() => input.current?.focus());
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setPhase('error');
    }
  }

  async function ask(text: string) {
    const q = text.trim();
    if (!q || !engine.current || busy) return;
    setDraft('');
    setBusy(true);
    const history: Msg[] = [...msgs, { role: 'user', content: q }];
    setMsgs([...history, { role: 'assistant', content: '' }]);
    try {
      const stream = await engine.current.chat.completions.create({
        /* system prompt plus the last six exchanges keeps a 1.5B model inside its context */
        messages: [{ role: 'system', content: system }, ...history.slice(-12)],
        stream: true,
        temperature: 0.5,
        max_tokens: 320,
      });
      let reply = '';
      for await (const chunk of stream) {
        reply += chunk.choices[0]?.delta?.content ?? '';
        setMsgs([...history, { role: 'assistant', content: reply }]);
      }
      if (!reply.trim()) setMsgs([...history, { role: 'assistant', content: "I don't have an answer for that. Email me instead." }]);
    } catch (e) {
      setMsgs([...history, { role: 'assistant', content: `Something went wrong: ${e instanceof Error ? e.message : String(e)}` }]);
    } finally {
      setBusy(false);
      input.current?.focus();
    }
  }

  return (
    <div className="desk">
      <h3>Ask an AI version of me</h3>

      {phase === 'idle' && (
        <>
          <p>
            A small language model, taught to answer the way I would, using only what is on this page. It runs on your own graphics card in
            this tab, so nothing you type leaves your device. The first start downloads {downloadLabel}; after that your browser keeps it.
          </p>
          <div className="desk-actions">
            <button type="button" className="btn" onClick={start}>
              Start the chat
            </button>
            <span className="quiet">Needs a recent Chrome, Edge or Safari on a laptop or newer phone.</span>
          </div>
        </>
      )}

      {phase === 'unsupported' && (
        <p role="status">
          This browser can’t run the model: it needs WebGPU, which your browser or device doesn’t offer. The records above cover the same ground, and
          you can always <a href={`mailto:${email}`}>email me</a>.
        </p>
      )}

      {phase === 'loading' && (
        <div className="desk-loading" role="status" aria-live="polite">
          <div className="meter" aria-hidden="true">
            <span style={{ transform: `scaleX(${Math.max(0.02, progress)})` }} />
          </div>
          <p className="quiet">
            {Math.round(progress * 100)}% · {progressText}
          </p>
        </div>
      )}

      {phase === 'error' && (
        <div role="alert">
          <p>
            The model didn’t load. Usually that means the device ran out of graphics memory or the download was interrupted. Try again, or{' '}
            <a href={`mailto:${email}`}>email me</a>.
          </p>
          <details className="detail">
            <summary>Technical detail</summary>
            <p className="quiet small">{error}</p>
          </details>
          <div className="desk-actions">
            <button type="button" className="btn" onClick={start}>
              Try again
            </button>
          </div>
        </div>
      )}

      {phase === 'ready' && (
        <>
          <ol className="log" ref={log} aria-live="polite">
            {msgs.map((m, i) => (
              <li key={i} className={`msg msg-${m.role}`}>
                <span className="who">{m.role === 'user' ? 'You' : 'Kirtan (AI)'}</span>
                {m.content ? (
                  <p>{m.content}</p>
                ) : busy ? (
                  <p className="dots" aria-label="Thinking">
                    <i />
                    <i />
                    <i />
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
          {msgs.length <= 1 && (
            <div className="suggest" aria-label="Suggested questions">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" className="chip" onClick={() => ask(s)} disabled={busy}>
                  {s}
                </button>
              ))}
            </div>
          )}
          <form
            className="ask"
            onSubmit={(e) => {
              e.preventDefault();
              ask(draft);
            }}
          >
            <label htmlFor="desk-q" className="sr-only">
              Your question
            </label>
            <textarea
              id="desk-q"
              ref={input}
              rows={2}
              value={draft}
              placeholder="Ask about my projects, the paper, or my work"
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  ask(draft);
                }
              }}
            />
            {busy ? (
              <button type="button" className="btn btn-quiet" onClick={() => engine.current?.interruptGenerate()}>
                Stop
              </button>
            ) : (
              <button type="submit" className="btn" disabled={!draft.trim()}>
                Ask
              </button>
            )}
          </form>
          <p className="quiet small">It’s a small model and can get things wrong. The records above are the source of truth.</p>
        </>
      )}
    </div>
  );
}
