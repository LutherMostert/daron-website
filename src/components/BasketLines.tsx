"use client";

import { useRef, useState } from "react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import { getModel, MAX_LINES, MAX_NOTE, modelUnits, models, parseModelLines, type ModelLine } from "@/lib/product-index";
import { isTemporaryBasket, updateBasket, useRfqBasket } from "@/lib/rfq-basket";
import { trackEvent } from "@/lib/analytics";
import { productCopy } from "./product-copy";
import "./products.css";

export function ModelToggle({ id, chip = false }: { id: string; chip?: boolean }) {
  const c = productCopy(useLocale());
  const rows = useRfqBasket();
  const chosen = rows.some(r => r.id === id);
  const product = getModel(id);
  if (!product) return null;
  const label = chosen ? c.remove : c.add;
  return <button type="button" className={chip ? "model-chip" : "model-action"}
    aria-label={label + " · " + product.brand + " " + product.name} aria-pressed={chosen}
    disabled={!chosen && rows.length >= MAX_LINES} data-model={id}
    onClick={() => {
      updateBasket(list => {
        if (chosen) return list.filter(row => row.id !== id);
        if (list.length >= MAX_LINES || list.some(row => row.id === id)) return list;
        return [...list, { id, quantity:"1", unit:"pc", note:"" }];
      });
      trackEvent(chosen ? "Product_Removed" : "Product_Selected", { model: id });
    }}>
    {chip ? product.name : label} <span aria-hidden="true">{chosen ? (chip ? "✓" : "−") : "+"}</span>
  </button>;
}

export function BrandModels({ slug }: { slug: string }) {
  const c = productCopy(useLocale());
  const rows = useRfqBasket();
  return <div className="brand-models">
    <p>{c.start}</p>
    <ul>{models.filter(model => model.slug === slug).map(model => <li key={model.id} id={model.id}>
      <ModelToggle id={model.id} chip/>
      {model.pdf && <a href={model.pdf} target="_blank" rel="noopener noreferrer" aria-label={model.name + " · " + c.document}>PDF ↗</a>}
    </li>)}</ul>
    <div role="status">
      {rows.length >= MAX_LINES && <p>{c.limit}</p>}
      {rows.length > 0 && <Link href="/contact#rfq" prefetch={false} className="model-review" data-rfq-start>
        {c.ready} ({rows.length}) →
      </Link>}
    </div>
  </div>;
}

// Only IDs, quantities and units can be imported. Free text stays out of the repeat list.
export function RepeatList() {
  const c = productCopy(useLocale());
  const rows = useRfqBasket();
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");

  function download() {
    const checked = parseModelLines(rows);
    if (checked.error) { setMessage(c.invalid); return; }
    const list = checked.items.map(({ id, quantity, unit }) => ({ id, quantity, unit }));
    const url = URL.createObjectURL(new Blob([JSON.stringify({ version: 1, list }, null, 2)], { type:"application/json" }));
    const a = document.createElement("a");
    a.download = "Daron-RFQ.json";
    a.href = url;
    a.click();
    setMessage("");
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  async function load(file: File) {
    try {
      if (!file.size || file.size > 24000) throw Error();
      const data = JSON.parse(await file.text());
      if (data?.version !== 1 || !Array.isArray(data.list) || !data.list.length || data.list.length > MAX_LINES) throw Error();
      const parsed = parseModelLines(data.list.map(({ id, quantity, unit }: ModelLine) => ({ id, quantity, unit, note:"" })));
      if (parsed.error) throw Error();
      updateBasket(current => {
        const combined = [...current, ...parsed.items.filter(item => !current.some(r => r.id === item.id))];
        if (combined.length > MAX_LINES) throw Error();
        return combined;
      });
      setMessage(c.loaded);
    } catch { setMessage(c.failed); }
  }
  return <details className="repeat-models" onToggle={e => setOpen(e.currentTarget.open)}>
    <summary>{c.tools}</summary>
    {open && <>
      <p>{c.saveHelp}</p>
      <div>
        {rows.length > 0 && <button type="button" onClick={download}>{c.export}</button>}
        <button type="button" onClick={() => input.current?.click()}>{c.load}</button>
        <input hidden ref={input} type="file" accept=".json,application/json" aria-label={c.load} onChange={e => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void load(file);
        }}/>
      </div>
      <span role="status">{message}</span>
    </>}
  </details>;
}

export function BasketLines() {
  const rows = useRfqBasket();
  const c = productCopy(useLocale());
  if (!rows.length) return null;
  return <div className="model-basket">
    <h3>{c.heading} <span>({rows.length})</span></h3>
    <p>{isTemporaryBasket() ? c.temporary : c.saved}</p>
    {rows.length >= MAX_LINES && <p role="status">{c.limit}</p>}
    {rows.map(line => {
      const model = getModel(line.id);
      const name = model ? model.brand + " · " + model.name : c.missing;
      const invalid = !!parseModelLines([line]).error;
      const patch = (change: Partial<ModelLine>) => updateBasket(list =>
        list.map(row => row.id === line.id ? { ...row, ...change } : row));
      return <div key={line.id} data-line={line.id} className="model-line" role="group" aria-label={name}>
        <div className="model-line-head"><strong>{name}</strong>
          <button type="button" aria-label={c.remove + " · " + name}
            onClick={() => updateBasket(list => list.filter(row => row.id !== line.id))}>{c.remove}</button>
        </div>
        {model && <>
          <div className="model-amount">
            <label>{c.quantity}
              <input inputMode="decimal" autoComplete="off" value={line.quantity} maxLength={12} required
                pattern="(?!0+([.,]0+)?$)[0-9]{1,8}([.,][0-9]{1,3})?" title={c.invalid}
                aria-invalid={invalid} onChange={e => patch({ quantity: e.target.value })}/>
            </label>
            <label>{c.unit}<select value={line.unit} onChange={e => patch({ unit:e.target.value })}>
              {modelUnits.map((unit,i) => <option key={unit} value={unit}>{c.unitLabels[i]}</option>)}
            </select></label>
          </div>
          {invalid && <span role="alert">{c.invalid}</span>}
          <label>{c.note}
            <input value={line.note} type="text" maxLength={MAX_NOTE} placeholder={c.placeholder}
              autoComplete="off" onChange={e => patch({ note:e.target.value })}/>
          </label>
        </>}
      </div>;
    })}
    <RepeatList/>
  </div>;
}
