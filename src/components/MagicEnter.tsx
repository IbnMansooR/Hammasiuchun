"use client";
import { useEffect, useRef } from "react";
import SubmitButton from "@/components/SubmitButton";
import { magicLoginAction } from "@/app/(site)/account/actions";

/** Submits the sign-in form by itself the moment the page opens, so the link signs the person in with one click.
 * The button stays for browsers without JavaScript. The link is used up by this POST, never by merely opening
 * the page, so a chat preview or a mail scanner cannot burn it. */
export default function MagicEnter({ token, pending, enter }: { token: string; pending: string; enter: string }) {
  const form = useRef<HTMLFormElement>(null);
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    form.current?.requestSubmit();
  }, []);
  return (
    <form ref={form} action={magicLoginAction} style={{ marginTop: 18 }}>
      <input type="hidden" name="token" value={token} />
      <SubmitButton pendingLabel={pending} className="btn btn-primary btn-lg btn-block">{enter}</SubmitButton>
    </form>
  );
}
