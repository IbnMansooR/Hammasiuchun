"use client";
import { useActionState, useState } from "react";
import SubmitButton from "@/components/SubmitButton";
import CopyField from "@/components/admin/CopyField";
import Notice from "@/components/admin/Notice";
import { createMagicLinkAction, type MagicState } from "@/app/admin/magicActions";

export default function MagicLinkForm({ days, mailOn }: { days: readonly number[]; mailOn: boolean }) {
  const [state, action] = useActionState<MagicState, FormData>(createMagicLinkAction, null);
  const [role, setRole] = useState("user");
  return (
    <>
      {state?.error && <Notice tone="error">{state.error}</Notice>}
      {state?.ok && state.url && (
        <>
          {state.mail === "sent" && <Notice>Email <strong>{state.email}</strong> manziliga yuborildi.</Notice>}
          {state.mail === "failed" && <Notice tone="error">Email yuborilmadi (xizmat javob bermadi). Havolani pastdan nusxalab, oʻzingiz yuboring.</Notice>}
          {state.mail === "off" && <Notice tone="warn">Saytda email yuborish sozlanmagan: havolani pastdan nusxalab, oʻzingiz yuboring.</Notice>}
          <Notice>
            <strong>{state.email}</strong> uchun {state.role === "reporter" ? (state.trusted ? "ishonchli muxbir " : "muxbir ") : ""}havolasi tayyor ({state.days} kun amal qiladi, bir marta ishlaydi). Uni hozir nusxalang: keyin koʻrsatilmaydi.
            <div style={{ marginTop: 8 }}><CopyField value={state.url} label="Kirish havolasi" /></div>
          </Notice>
        </>
      )}
      <form action={action} className="adm-compose">
        <div className="field">
          <label htmlFor="m-email">Email</label>
          <input id="m-email" type="email" name="email" required maxLength={254} autoComplete="off" placeholder="foydalanuvchi@gmail.com" />
        </div>
        <div className="field">
          <label htmlFor="m-name">Ism (ixtiyoriy)</label>
          <input id="m-name" type="text" name="name" maxLength={80} autoComplete="off" />
        </div>
        <div className="field">
          <label htmlFor="m-role">Rol</label>
          <select id="m-role" name="role" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="user">Oddiy foydalanuvchi</option>
            <option value="reporter">Muxbir (maqola yozadi)</option>
          </select>
        </div>
        {role === "reporter" && (
          <label className="check" style={{ margin: "0 0 14px" }}>
            <input type="checkbox" name="trusted" /> Ishonchli muxbir: maqolasini admin tasdiqlamasdan oʻzi chop eta oladi
          </label>
        )}
        <div className="field">
          <label htmlFor="m-days">Havola necha kun amal qiladi</label>
          <select id="m-days" name="days" defaultValue="7">
            {days.map((d) => <option key={d} value={d}>{d} kun</option>)}
          </select>
        </div>
        <label className="check" style={{ margin: "0 0 14px", opacity: mailOn ? 1 : 0.6 }}>
          <input type="checkbox" name="sendMail" disabled={!mailOn} /> Havolani emailga ham yuborish{!mailOn && " (saytda email xizmati sozlanmagan)"}
        </label>
        <SubmitButton pendingLabel="Yaratilmoqda…">Havola yaratish</SubmitButton>
      </form>
    </>
  );
}
