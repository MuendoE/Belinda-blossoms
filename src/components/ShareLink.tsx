"use client";

import { useEffect, useState } from "react";
import { Icon } from "./Icon";

export function ShareLink({ url, recipientName, senderFirstName }: { url: string; recipientName: string; senderFirstName: string }) {
  const [copied, setCopied] = useState(false);
  const text = `Hi ${recipientName}! I'd love to send you flowers. Choose the ones you like here, no prices, I promise. ${senderFirstName}`;
  const full = `${text}\n${url}`;
  const [canShare, setCanShare] = useState(false);
  useEffect(() => setCanShare(typeof navigator.share === "function"), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div>
      <label htmlFor="gift-url" className="label">Their private link</label>
      <div className="flex gap-2">
        <input id="gift-url" readOnly value={url} className="field min-w-0 flex-1 bg-mist font-mono text-sm" onFocus={(e) => e.currentTarget.select()} />
        <button type="button" onClick={copy} className="btn btn-ink shrink-0">
          <Icon name={copied ? "check" : "copy"} className="size-4" />
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <p className="sr-only" aria-live="polite">{copied ? "Link copied" : ""}</p>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <a className="btn btn-ghost" href={`https://wa.me/?text=${encodeURIComponent(full)}`} target="_blank" rel="noopener noreferrer">
          <Icon name="chat" className="size-4" />
          WhatsApp
        </a>
        <a className="btn btn-ghost" href={`sms:?&body=${encodeURIComponent(full)}`}>
          <Icon name="chat" className="size-4" />
          SMS
        </a>
        <a className="btn btn-ghost" href={`mailto:?subject=${encodeURIComponent("Choose your flowers")}&body=${encodeURIComponent(full)}`}>
          <Icon name="mail" className="size-4" />
          Email
        </a>
        {canShare ? (
          <button type="button" className="btn btn-ghost" onClick={() => navigator.share({ title: "Choose your flowers", text, url }).catch(() => {})}>
            <Icon name="share" className="size-4" />
            More
          </button>
        ) : null}
      </div>
    </div>
  );
}
