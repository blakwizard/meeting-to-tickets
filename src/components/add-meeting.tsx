"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { clients } from "@/data/workspace";
import { Button, IconButton, RoundIcon } from "./ui";
import { Icon, MeetLogo, ZoomLogo } from "./icons";

const EASE = [0.23, 1, 0.32, 1] as const;
type Source = "link" | "paste" | "upload";
type ClientKey = keyof typeof clients | "internal";

function detect(url: string) {
  const u = url.toLowerCase();
  if (!/\w+\.\w+/.test(u)) return null;
  if (u.includes("loom")) return { tool: "Loom video", detail: "38 min · transcript ready" };
  if (u.includes("zoom")) return { tool: "Zoom recording", detail: "transcript ready" };
  if (u.includes("meet.google") || u.includes("meet")) return { tool: "Google Meet recording", detail: "Gemini notes found" };
  return { tool: "Link", detail: "we’ll try to find a recording here" };
}

function guessClient(text: string): ClientKey | null {
  const t = text.toLowerCase();
  if (t.includes("harvest")) return "harvest";
  if (t.includes("paylane") || t.includes("kyc")) return "paylane";
  if (t.includes("oriki") || t.includes("museum")) return "oriki";
  if (t.includes("planning") || t.includes("internal") || t.includes("standup")) return "internal";
  return null;
}

export function AddMeetingModal({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: (msg: string) => void }) {
  const [source, setSource] = useState<Source>("link");
  const [url, setUrl] = useState("");
  const [text, setText] = useState("");
  const [file, setFile] = useState<string | null>(null);
  const [client, setClient] = useState<ClientKey | null>(null);
  const [picking, setPicking] = useState(false);
  const [gemini, setGemini] = useState(true);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const found = source === "link" ? detect(url) : null;
  const guessed = guessClient(source === "link" ? url : source === "paste" ? text : file ?? "");
  const chosen = client ?? guessed;
  const ready = (source === "link" && !!found) || (source === "paste" && text.trim().length > 20) || (source === "upload" && !!file);

  const reset = () => {
    setSource("link");
    setUrl("");
    setText("");
    setFile(null);
    setClient(null);
    setPicking(false);
    setGemini(true);
    setBusy(false);
  };
  const close = () => {
    reset();
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && !busy && close();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, busy]);

  const submit = () => {
    setBusy(true);
    setTimeout(() => {
      const name = chosen ? (chosen === "internal" ? "Internal" : clients[chosen].name) : "No client";
      reset();
      onClose();
      onDone(`Meeting added to ${name}. In the real product, the agent starts reading it now.`);
    }, 1300);
  };

  const sources: [Source, string, "copy" | "ticket" | "plus"][] = [
    ["link", "Link", "copy"],
    ["paste", "Paste transcript", "ticket"],
    ["upload", "Upload file", "plus"],
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] grid place-items-center bg-black/30 p-4 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onMouseDown={() => !busy && close()}
        >
          <motion.form
            role="dialog"
            aria-label="Add a meeting"
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 4 }}
            transition={{ duration: 0.28, ease: EASE }}
            onMouseDown={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              if (ready && !busy) submit();
            }}
            className="flex max-h-[90vh] w-full max-w-[560px] flex-col overflow-hidden rounded-2xl bg-elevated shadow-[var(--mtt-panel-shadow)]"
          >
            <div className="flex items-start gap-3 px-6 pb-2 pt-6">
              <div className="flex-1">
                <h2 className="text-panel font-semibold text-fg">Add a meeting</h2>
                <p className="mt-1 text-body text-fg-2">Paste a link or a transcript. We’ll read it and draft the review for you.</p>
              </div>
              <IconButton label="Close" onClick={close}>
                <Icon name="close" />
              </IconButton>
            </div>

            <div className="scrollbar-none flex flex-col gap-5 overflow-y-auto px-6 py-4">
              {/* Source switch */}
              <div className="grid grid-cols-3 rounded-lg bg-subtle p-0.5">
                {sources.map(([id, label, icon]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSource(id)}
                    className={`flex h-8 items-center justify-center gap-1.5 rounded-md text-label font-medium transition-colors duration-150 ${source === id ? "bg-surface text-fg shadow-[0_0_0_1px_var(--mtt-border-hairline)]" : "text-fg-2 hover:text-fg"}`}
                  >
                    <Icon name={icon} size={14} className="text-icon" />
                    {label}
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait" initial={false}>
                {source === "link" && (
                  <motion.div key="link" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="flex flex-col gap-2">
                    <label htmlFor="mtt-link" className="text-label font-medium text-fg-2">
                      Meeting link
                    </label>
                    <div className={`flex h-10 items-center gap-2 rounded-lg px-3 transition-shadow ${found ? "shadow-[inset_0_0_0_1px_var(--mtt-accent)]" : "shadow-[inset_0_0_0_1px_var(--mtt-border-strong)] focus-within:shadow-[inset_0_0_0_1px_var(--mtt-accent)]"}`}>
                      <Icon name="copy" size={14} className="text-icon" />
                      <input
                        id="mtt-link"
                        autoFocus
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="loom.com/share/…, zoom.us/rec/… or meet.google.com/…"
                        className="min-w-0 flex-1 bg-transparent text-body text-fg outline-none placeholder:text-fg-3"
                      />
                      {!url && (
                        <button
                          type="button"
                          onClick={() => setUrl("loom.com/share/harvest-checkout-review-4-dec")}
                          className="whitespace-nowrap text-label font-medium text-accent hover:text-accent-hover"
                        >
                          Use an example
                        </button>
                      )}
                    </div>
                    <AnimatePresence>
                      {found && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="flex items-center gap-1.5 overflow-hidden text-label text-success"
                        >
                          <Icon name="decision" size={14} className="text-success-solid" />
                          {found.tool} found · {found.detail}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )}

                {source === "paste" && (
                  <motion.div key="paste" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="flex flex-col gap-2">
                    <label htmlFor="mtt-paste" className="text-label font-medium text-fg-2">
                      Transcript
                    </label>
                    <textarea
                      id="mtt-paste"
                      autoFocus
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      rows={7}
                      placeholder={"[00:01] Tolu: Morning everyone…\n[00:32] Seyi: Sure, sharing now…"}
                      className="resize-none rounded-lg bg-transparent p-3 font-mono text-label text-fg shadow-[inset_0_0_0_1px_var(--mtt-border-strong)] outline-none placeholder:text-fg-3 focus:shadow-[inset_0_0_0_1px_var(--mtt-accent)]"
                    />
                    <p className="text-label text-fg-3">
                      {text.trim() ? `${text.trim().split(/\n+/).length} lines · speakers and timestamps help, but aren’t required` : "Speaker names and timestamps help, but aren’t required."}
                    </p>
                  </motion.div>
                )}

                {source === "upload" && (
                  <motion.div key="upload" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
                    <input
                      ref={fileRef}
                      type="file"
                      accept=".mp4,.mov,.m4a,.mp3,.txt,.vtt,.srt,.docx"
                      className="sr-only"
                      onChange={(e) => setFile(e.target.files?.[0]?.name ?? null)}
                    />
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        setFile(e.dataTransfer.files?.[0]?.name ?? null);
                      }}
                      className="flex w-full flex-col items-center gap-2 rounded-xl border border-dashed border-strong px-4 py-8 text-center transition-colors hover:bg-hover"
                    >
                      {file ? (
                        <>
                          <Icon name="decision" size={20} className="text-success-solid" />
                          <span className="text-body font-medium text-fg">{file}</span>
                          <span className="text-label text-fg-3">Click to choose a different file</span>
                        </>
                      ) : (
                        <>
                          <span className="grid size-9 place-items-center rounded-lg bg-subtle text-icon">
                            <Icon name="plus" size={18} />
                          </span>
                          <span className="text-body font-medium text-fg">Drop a recording or transcript</span>
                          <span className="text-label text-fg-3">MP4, MOV, M4A, MP3, VTT, SRT, TXT or DOCX · up to 2 GB</span>
                        </>
                      )}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Client */}
              <div className="relative flex flex-col gap-2">
                <span className="text-label font-medium text-fg-2">Client</span>
                <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 shadow-[inset_0_0_0_1px_var(--mtt-border-hairline)]">
                  {chosen && chosen !== "internal" ? (
                    <Image src={clients[chosen].logo} alt="" width={24} height={24} className="rounded-md" />
                  ) : (
                    <span className="grid size-6 place-items-center rounded-md bg-subtle text-label text-fg-3">{chosen === "internal" ? "F" : "?"}</span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-body font-medium text-fg">
                      {chosen ? (chosen === "internal" ? "Internal (Foldline)" : clients[chosen].name) : "No client yet"}
                    </p>
                    <p className="truncate text-label text-fg-3">
                      {client
                        ? "Picked by you"
                        : guessed
                          ? "Matched from the link or transcript"
                          : "We’ll match it from attendees and the title, or pick one"}
                    </p>
                  </div>
                  <button type="button" onClick={() => setPicking((p) => !p)} className="text-label font-medium text-accent hover:text-accent-hover">
                    {chosen ? "Change" : "Pick"}
                  </button>
                </div>
                <AnimatePresence>
                  {picking && (
                    <motion.div
                      initial={{ opacity: 0, y: -4, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.15, ease: EASE }}
                      className="absolute right-0 top-full z-10 mt-1 w-56 rounded-xl bg-elevated p-1.5 shadow-[var(--mtt-panel-shadow)]"
                    >
                      {([...(Object.keys(clients) as (keyof typeof clients)[]), "internal"] as ClientKey[]).map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => {
                            setClient(c);
                            setPicking(false);
                          }}
                          className="flex h-9 w-full items-center gap-2 rounded-lg px-2 text-left text-body text-fg hover:bg-hover"
                        >
                          {c === "internal" ? (
                            <span className="grid size-5 place-items-center rounded-md bg-inverse text-[10px] font-medium text-fg-inverse">F</span>
                          ) : (
                            <Image src={clients[c].logo} alt="" width={20} height={20} className="rounded-md" />
                          )}
                          <span className="flex-1">{c === "internal" ? "Internal" : clients[c].name}</span>
                          {chosen === c && <Icon name="tick" size={14} className="text-accent" />}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Notes */}
              <label className="flex cursor-pointer flex-col gap-2 rounded-xl bg-accent-subtle p-4">
                <span className="flex items-center gap-2">
                  <RoundIcon>
                    <Icon name="flash" size={12} />
                  </RoundIcon>
                  <span className="flex-1 text-body font-medium text-accent-on-subtle">Use AI meeting notes as a head start</span>
                  <span className={`relative h-4 w-7 rounded-full transition-colors duration-200 ${gemini ? "bg-accent" : "bg-strong"}`}>
                    <motion.span className="absolute top-0.5 size-3 rounded-full bg-white shadow" animate={{ left: gemini ? 14 : 2 }} transition={{ duration: 0.2, ease: EASE }} />
                  </span>
                  <input type="checkbox" className="sr-only" checked={gemini} onChange={(e) => setGemini(e.target.checked)} />
                </span>
                <span className="flex items-center gap-1.5 pl-8 text-label text-fg-2">
                  <MeetLogo size={12} /> Gemini notes · <ZoomLogo size={12} /> Zoom summaries, when they exist
                </span>
                <span className="pl-8 text-label text-fg-2">We check every point against the transcript and show you where the notes and the call disagree.</span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-hairline px-6 py-4">
              <span className="text-label text-fg-3">About 40 seconds. You can review as items appear.</span>
              <Button variant="tertiary" className="ml-auto" onClick={close} disabled={busy}>
                Cancel
              </Button>
              <Button
                variant="primary"
                type="submit"
                disabled={!ready || busy}
                icon={
                  busy ? (
                    <motion.span
                      className="size-3.5 rounded-full border-[1.5px] border-white border-t-transparent"
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 0.7, ease: "linear" }}
                    />
                  ) : (
                    <Icon name="flash" size={14} />
                  )
                }
              >
                {busy ? "Starting…" : "Start review"}
              </Button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
