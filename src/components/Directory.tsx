"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import { field, products } from "@/lib/field";
import { trackEvent } from "@/lib/analytics";
import { foldSearch, models, parseModelLines, searchModels } from "@/lib/product-index";
import { useRfqBasket } from "@/lib/rfq-basket";
import { Icon } from "./FieldTools";
import { BasketLines, ModelToggle, RepeatList } from "./BasketLines";
import { productCopy } from "./product-copy";

export function Directory({close}:{close?:()=>void}) {
  const input = useRef<HTMLInputElement>(null);
  const locale = useLocale();
  const c = field(locale), labels = productCopy(locale);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [expanded, setExpanded] = useState(false);
  const rows = useRfqBasket();
  useEffect(() => {
    const el = input.current;
    if (el?.closest("dialog[open]") && !el.closest("[hidden]")) el.focus({ preventScroll:true });
  }, []);

  const key = foldSearch(query), terms = key.split(" ");
  const results = products.map(([slug,brand,href,keywords],i) => ({slug,brand,href,keywords,title:c.categories[i],i}))
    .filter(p => terms.every(term => foldSearch([p.title,p.brand,p.keywords,p.slug,
      field("en").categories[p.i],field("fr").categories[p.i],field("pt").categories[p.i]].join(" ")).includes(term)));
  const matches = key ? searchModels(query) : expanded ? models : [];
  const showCategories = !expanded || key.length > 0;
  const total = (showCategories ? results.length : 0) + matches.length;
  const target = picked.length ? "/contact?items="+picked.join(",")+"#rfq" : "/contact#rfq";
  const size = picked.length + rows.length;
  const invalid = parseModelLines(rows).error;

  return <div className="productSearch model-directory">
    <label>{labels.hint}<span className="searchbox"><Icon name="search"/>
      <input type="search" value={query} ref={input} placeholder="IMPROVED 8, Globic, BW Flex" maxLength={120}
        onChange={event => { setQuery(event.target.value); setExpanded(false); }}/>
    </span></label>
    <div className="model-bar">
      <span role="status">{c.products} · {total}</span>
      {(!key || size > 0) && <div>
        {size > 0 && rows.length > 0 && <button type="button" onClick={() => {
          const basket = input.current?.closest(".model-directory")?.querySelector<HTMLElement>(".model-basket input");
          basket?.focus();
        }}>{labels.heading} ({rows.length}) ↓</button>}
        {!key && <button type="button" onClick={() => setExpanded(!expanded)}>{expanded ? labels.hide : labels.browse}</button>}
      </div>}
    </div>
    {total === 0 && <div className="model-empty"><p>{labels.none}</p></div>}
    {showCategories && results.length > 0 && <div className="matches">
      {results.map(({title,slug,brand,href}) => {
        const chosen = picked.includes(slug);
        return <div key={slug}>
          <Link href={href} onClick={close} prefetch={false}>{title}{brand && <small>{brand}</small>}</Link>
          <button type="button" aria-pressed={chosen} aria-label={(chosen ? c.remove : c.add)+" · "+title} onClick={() => {
            setPicked(old => chosen ? old.filter(k => k !== slug) : [...old,slug]);
            if (!chosen) trackEvent("Category_Selected",{category:slug});
          }}>{chosen ? c.remove : c.add+" +"}</button>
        </div>;
      })}
    </div>}
    {matches.length > 0 && <>
      <h3>{labels.models} · {matches.length}</h3>
      <div className={"model-matches" + ((!showCategories || !results.length) ? " matches" : "")}>
        {matches.map(model => <div key={model.id}>
          <div>
            <Link href={"/brands/"+model.slug+"#"+model.id} prefetch={false} onClick={close}>
              {model.name}<small>{model.brand}</small>
            </Link>
            {model.pdf && <a className="model-pdf" href={model.pdf} target="_blank"
              rel="noopener noreferrer" aria-label={model.name+" · "+labels.document}>{labels.document} ↗</a>}
          </div>
          <ModelToggle id={model.id}/>
        </div>)}
      </div>
    </>}
    <BasketLines/>
    {!rows.length && <RepeatList/>}
    {invalid ? <p role="alert">{labels.invalid}</p> :
      <Link data-rfq-start className="button navy selection" href={target} prefetch={false}
        onClick={() => { setPicked([]); close?.(); }}>
        {size ? c.select+" ("+size+")" : total ? c.quote : labels.help}<Icon/>
      </Link>}
  </div>;
}
