"use client";

/**
 * WhatsApp Business — customer metadata + catalogue variants.
 *
 * Clickable mock-up. Business type is the top-level switch: every screen
 * below reads from BUSINESSES[bizId] and none of them branch on it.
 * Navigation is a useState screen stack. Nothing is persisted.
 */

import { useMemo, useRef, useState } from "react";
import {
  BIZ_IDS,
  BUSINESSES,
  C,
  DEFAULT_LABELS,
  LABEL_COLOURS,
  PAYMENTS,
  SHOTS_PER_VARIANT,
  heroProduct,
  hitsFor,
  inr,
  orderTotals,
  photoCount,
  preview,
  type BizId,
  type Business,
  type Customer,
  type FieldDef,
  type Label,
  type Msg,
  type Product,
  type Variant,
} from "./data";
import {
  Avatar,
  Chip,
  Highlight,
  Icon,
  LabelChip,
  ProductShot,
  SectionLabel,
  StatusBar,
  Tail,
  Ticks,
  Toast,
} from "./ui";

type Screen =
  | "list"
  | "chat"
  | "field"
  | "newfield"
  | "labels"
  | "profile"
  | "order"
  | "cataloguelist"
  | "catalogue"
  | "newproduct"
  | "search";

/** Sheets render on top of whatever screen is underneath. */
const OVERLAYS = new Set<Screen>(["field", "newfield", "labels"]);

const SCREENS: { id: Screen; label: string; hint: string }[] = [
  { id: "list", label: "Chat list", hint: "Every conversation opens. Tap any of them." },
  {
    id: "chat",
    label: "Chat",
    hint: "Tap any message for the menu, or the header for the profile.",
  },
  {
    id: "field",
    label: "Field picker",
    hint: "The fields belong to the business — they change with the business type.",
  },
  {
    id: "profile",
    label: "Contact profile",
    hint: "Metadata and orders on the contact he already has.",
  },
  { id: "order", label: "Add order", hint: "Product → variant → option. Price fills in from the catalogue." },
  {
    id: "cataloguelist",
    label: "Catalogue",
    hint: "Every product is one entry, however many variants it holds.",
  },
  {
    id: "catalogue",
    label: "Product detail",
    hint: "One product, many variants. Switching one swaps photos and options.",
  },
  {
    id: "newproduct",
    label: "New product",
    hint: "Add variants one at a time and watch them collect inside a single product.",
  },
  { id: "search", label: "Search", hint: "Type anything — it filters across all six customers." },
];

/* ══ Root ═══════════════════════════════════════════════════════════ */

export default function Page() {
  const [bizId, setBizId] = useState<BizId>("boutique");
  const B = BUSINESSES[bizId];

  const [stack, setStack] = useState<Screen[]>(["list"]);
  const [cid, setCid] = useState(B.customers[0].id);

  // Session state. Still useState, still nothing persisted — but it means
  // the reviewer's own edits actually land where they expect.
  const [saved, setSaved] = useState<Record<string, Record<string, string>>>({});
  const [extraFields, setExtraFields] = useState<FieldDef[]>([]);
  const [labelsOn, setLabelsOn] = useState<Record<string, string[]>>({});
  const [customLabels, setCustomLabels] = useState<Label[]>([]);
  const [newProducts, setNewProducts] = useState<Product[]>([]);
  const [pid, setPid] = useState(B.catalogue[0].id);
  const [tagging, setTagging] = useState("");
  const [query, setQuery] = useState("unpaid");

  const [toast, setToast] = useState<string | null>(null);
  const [navOpen, setNavOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const top = stack[stack.length - 1];
  const overlay = OVERLAYS.has(top) ? top : null;
  const base = [...stack].reverse().find((s) => !OVERLAYS.has(s)) ?? "list";

  const go = (s: Screen) => setStack((st) => [...st, s]);
  const back = () => setStack((st) => (st.length > 1 ? st.slice(0, -1) : st));
  const jump = (s: Screen) => {
    const under: Partial<Record<Screen, Screen[]>> = {
      field: ["chat", "field"],
      catalogue: ["cataloguelist", "catalogue"],
      newproduct: ["cataloguelist", "newproduct"],
    };
    setStack(under[s] ?? [s]);
    setNavOpen(false);
  };

  const say = (t: string) => {
    setToast(t);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2400);
  };

  const switchBiz = (id: BizId) => {
    setBizId(id);
    setStack(["list"]);
    setCid(BUSINESSES[id].customers[0].id);
    setSaved({});
    setExtraFields([]);
    setLabelsOn({});
    setCustomLabels([]);
    setNewProducts([]);
    setPid(BUSINESSES[id].catalogue[0].id);
    setQuery("unpaid");
  };

  const fields = useMemo(() => [...B.fields, ...extraFields], [B, extraFields]);
  const customer = B.customers.find((c) => c.id === cid) ?? B.customers[0];
  const detailsOf = (c: Customer) => ({ ...c.details, ...(saved[c.id] ?? {}) });
  const details = detailsOf(customer);
  const tagged = new Set([
    ...(customer.fromChat ?? []),
    ...Object.keys(saved[cid] ?? {}),
  ]);

  const openChat = (id: string) => {
    setCid(id);
    go("chat");
  };

  const saveToField = (f: FieldDef) => {
    setSaved((s) => ({ ...s, [cid]: { ...(s[cid] ?? {}), [f.key]: tagging } }));
    back();
    say(`Saved to ${f.label} · ${customer.name}`);
  };

  const addField = (label: string) => {
    const key = `x_${label.toLowerCase().replace(/\W+/g, "_")}`;
    setExtraFields((f) => [...f, { key, label, icon: "notes" }]);
    back();
    say(`"${label}" added to every customer profile`);
  };

  // Labels: the five WhatsApp defaults, plus whatever this business made.
  const allLabels = useMemo(
    () => [...DEFAULT_LABELS, ...B.labels, ...customLabels],
    [B, customLabels]
  );
  const labelIds = labelsOn[cid] ?? customer.labels;
  const appliedLabels = labelIds
    .map((id) => allLabels.find((l) => l.id === id))
    .filter((l): l is Label => l !== undefined);

  const toggleLabel = (id: string) =>
    setLabelsOn((s) => {
      const cur = s[cid] ?? customer.labels;
      return {
        ...s,
        [cid]: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id],
      };
    });

  const allProducts = useMemo(
    () => [...B.catalogue, ...newProducts],
    [B, newProducts]
  );
  const product = allProducts.find((p) => p.id === pid) ?? allProducts[0];
  const labelsOf = (c: Customer) =>
    (labelsOn[c.id] ?? c.labels)
      .map((id) => allLabels.find((l) => l.id === id))
      .filter((l): l is Label => l !== undefined);

  const openProduct = (id: string) => {
    setPid(id);
    go("catalogue");
  };

  const saveProduct = (p: Product) => {
    setNewProducts((s) => [...s, p]);
    setPid(p.id);
    back();
    say(`“${p.name}” added — one product, ${p.variants.length} ${B.variantPlural}`);
  };

  const createLabel = (text: string, colour: string) => {
    const id = `l${customLabels.length}_${text.toLowerCase().replace(/\W+/g, "_")}`;
    setCustomLabels((l) => [...l, { id, text, colour }]);
    setLabelsOn((s) => ({ ...s, [cid]: [...(s[cid] ?? customer.labels), id] }));
    say(`Label “${text}” created and applied`);
  };

  const meta = SCREENS.find((s) => s.id === base)!;
  const index = SCREENS.findIndex((s) => s.id === base) + 1;

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4 py-8">
      {/* business switcher — demo chrome, deliberately outside the phone */}
      <div className="flex flex-col items-center gap-[10px]">
        <div className="flex gap-1 rounded-full bg-white p-[5px] shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
          {BIZ_IDS.map((id) => {
            const on = id === bizId;
            return (
              <button
                key={id}
                onClick={() => switchBiz(id)}
                className="px-[18px] h-[36px] rounded-full text-[13.5px] transition-colors"
                style={{
                  background: on ? C.header : "transparent",
                  color: on ? "#fff" : "#5c6560",
                  fontWeight: on ? 500 : 400,
                }}
              >
                {BUSINESSES[id].label}
              </button>
            );
          })}
        </div>
        <p className="text-[13.5px] text-[#4d554f]">
          Same feature, different business. Only the fields change.
        </p>
      </div>

      {/* phone */}
      <div className="rounded-[40px] bg-[#0c0c0d] p-[7px] shadow-[0_30px_70px_-20px_rgba(0,0,0,0.55)]">
        <div className="relative w-[390px] h-[844px] rounded-[33px] overflow-hidden bg-white flex flex-col">
          <StatusBar />

          {base === "list" && (
            <ChatList
              biz={B}
              labelsOf={labelsOf}
              onOpenChat={openChat}
              onSearch={() => go("search")}
              onCatalogue={() => go("cataloguelist")}
            />
          )}

          {base === "chat" && (
            <ChatScreen
              customer={customer}
              onBack={back}
              onProfile={() => go("profile")}
              onCatalogue={() => go("cataloguelist")}
              onLabels={() => go("labels")}
              onTag={(text) => {
                setTagging(text);
                go("field");
              }}
              dimmed={overlay !== null}
            />
          )}

          {base === "profile" && (
            <Profile
              customer={customer}
              fields={fields}
              details={details}
              tagged={tagged}
              labels={appliedLabels}
              onBack={back}
              onAddOrder={() => go("order")}
              onAddField={() => go("newfield")}
              onLabels={() => go("labels")}
              dimmed={overlay !== null}
            />
          )}

          {base === "order" && (
            <AddOrder
              biz={B}
              products={allProducts}
              customer={customer}
              onBack={back}
              onCatalogue={openProduct}
              onSave={() => {
                back();
                say(`Order added to ${customer.name}`);
              }}
            />
          )}

          {base === "cataloguelist" && (
            <CatalogueList
              biz={B}
              products={allProducts}
              onBack={back}
              onOpen={openProduct}
              onAdd={() => go("newproduct")}
            />
          )}

          {base === "catalogue" && (
            <Catalogue
              biz={B}
              product={product}
              onBack={back}
              onSend={() => say(`Sent to ${customer.name}`)}
            />
          )}

          {base === "newproduct" && (
            <NewProduct biz={B} onBack={back} onSave={saveProduct} />
          )}

          {base === "search" && (
            <Search
              biz={B}
              fields={fields}
              detailsOf={detailsOf}
              query={query}
              setQuery={setQuery}
              onBack={back}
              onOpen={(id) => {
                setCid(id);
                go("profile");
              }}
            />
          )}

          {overlay === "field" && (
            <FieldSheet
              fields={fields}
              details={details}
              customer={customer}
              message={tagging}
              onClose={back}
              onPick={saveToField}
              onNew={() => go("newfield")}
            />
          )}

          {overlay === "newfield" && (
            <NewFieldSheet biz={B} onClose={back} onAdd={addField} />
          )}

          {overlay === "labels" && (
            <LabelSheet
              all={allLabels}
              applied={labelIds}
              customer={customer}
              onToggle={toggleLabel}
              onCreate={createLabel}
              onClose={back}
            />
          )}

          {toast && <Toast text={toast} />}
        </div>
      </div>

      <p className="w-[390px] text-center text-[13px] leading-[19px] text-[#5c6560]">
        <span className="font-medium text-[#3a423d]">
          {index}. {meta.label}
        </span>{" "}
        — {meta.hint}
      </p>

      <ScreenNav current={base} open={navOpen} setOpen={setNavOpen} jump={jump} />
    </main>
  );
}

/* ══ 1 · Chat list ══════════════════════════════════════════════════ */

function ChatList({
  biz,
  labelsOf,
  onOpenChat,
  onSearch,
  onCatalogue,
}: {
  biz: Business;
  labelsOf: (c: Customer) => Label[];
  onOpenChat: (id: string) => void;
  onSearch: () => void;
  onCatalogue: () => void;
}) {
  const [menu, setMenu] = useState(false);
  const unreadChats = biz.customers.filter((c) => c.unread).length;

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-white relative">
      <div style={{ background: C.header }} className="text-white shrink-0">
        <div className="h-[56px] flex items-center pl-4 pr-1 gap-1">
          <span className="flex-1 text-[19.5px] font-medium tracking-[0.15px]">
            WhatsApp Business
          </span>
          <button onClick={onSearch} className="p-2.5 active:opacity-70">
            <Icon n="search" size={23} />
          </button>
          <button onClick={() => setMenu(true)} className="p-2.5 active:opacity-70">
            <Icon n="more" size={23} />
          </button>
        </div>
        <div className="flex h-[46px] items-stretch text-[13.5px] font-medium tracking-[0.8px]">
          <div className="w-[54px] flex items-center justify-center text-white/70">
            <Icon n="camera" size={21} />
          </div>
          {["CHATS", "STATUS", "CALLS"].map((t, i) => (
            <div
              key={t}
              className="flex-1 flex items-center justify-center gap-1.5 relative"
              style={{ color: i === 0 ? "#fff" : "rgba(255,255,255,0.68)" }}
            >
              {t}
              {i === 0 && (
                <>
                  <span
                    className="rounded-full text-[11px] font-bold w-[18px] h-[18px] flex items-center justify-center"
                    style={{ background: "#fff", color: C.header }}
                  >
                    {unreadChats}
                  </span>
                  <span className="absolute bottom-0 inset-x-0 h-[3px] bg-white rounded-t" />
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto wa-scroll">
        {biz.customers.map((c, i) => {
          const labels = labelsOf(c);
          return (
            <button
              key={c.id}
              onClick={() => onOpenChat(c.id)}
              className="w-full flex items-start pl-4 text-left active:bg-[#F5F6F6]"
            >
              <div className="pt-[11px]">
                <Avatar name={c.name} tint={c.tint} size={49} />
              </div>
              <div
                className="flex-1 min-w-0 ml-[13px] pr-4 py-[10px]"
                style={{
                  borderBottom:
                    i === biz.customers.length - 1 ? "none" : `1px solid ${C.divider}`,
                }}
              >
                <div className="flex items-baseline gap-2">
                  <span className="flex-1 truncate text-[16.5px] text-[#111B21]">
                    {c.name}
                  </span>
                  <span
                    className="text-[12px] shrink-0"
                    style={{ color: c.unread ? C.accent : C.sub }}
                  >
                    {c.time}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-[2px]">
                  <span className="flex-1 truncate text-[14px]" style={{ color: C.sub }}>
                    {preview(c)}
                  </span>
                  {c.unread && (
                    <span
                      className="shrink-0 min-w-[20px] h-[20px] px-[6px] rounded-full text-[12px] font-medium text-white flex items-center justify-center"
                      style={{ background: C.accent }}
                    >
                      {c.unread}
                    </span>
                  )}
                </div>
                {labels.length > 0 && (
                  <div className="flex items-center gap-[4px] mt-[4px] overflow-hidden">
                    {labels.slice(0, 2).map((l) => (
                      <LabelChip key={l.id} label={l} mini />
                    ))}
                    {labels.length > 2 && (
                      <span className="text-[10.5px]" style={{ color: C.muted }}>
                        +{labels.length - 2}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </button>
          );
        })}
        <div className="h-24" />
      </div>

      <button
        className="absolute right-4 bottom-4 w-14 h-14 rounded-full flex items-center justify-center text-white shadow-[0_4px_10px_rgba(0,0,0,0.28)]"
        style={{ background: C.accent }}
      >
        <Icon n="newchat" size={25} />
      </button>

      {menu && (
        <>
          <div className="absolute inset-0 z-20" onClick={() => setMenu(false)} />
          <div className="absolute z-30 top-[8px] right-[6px] w-[210px] bg-white rounded-[6px] py-[6px] shadow-[0_6px_20px_rgba(0,0,0,0.28)]">
            {["New group", "Catalogue", "Labels", "Business tools", "Settings"].map(
              (item) => (
                <button
                  key={item}
                  onClick={() => {
                    setMenu(false);
                    if (item === "Catalogue") onCatalogue();
                  }}
                  className="w-full text-left px-4 h-[45px] text-[15.5px] text-[#111B21] active:bg-[#F0F2F5]"
                >
                  {item}
                </button>
              )
            )}
          </div>
        </>
      )}
    </div>
  );
}

/* ══ 2 · Chat ═══════════════════════════════════════════════════════ */

function ChatScreen({
  customer,
  onBack,
  onProfile,
  onTag,
  onCatalogue,
  onLabels,
  dimmed,
}: {
  customer: Customer;
  onBack: () => void;
  onProfile: () => void;
  onTag: (text: string) => void;
  onCatalogue: () => void;
  onLabels: () => void;
  dimmed: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState<{ top: number; left: number; text: string } | null>(
    null
  );

  const openMenu = (e: React.MouseEvent<HTMLDivElement>, text: string) => {
    const b = e.currentTarget.getBoundingClientRect();
    const p = root.current?.getBoundingClientRect();
    if (!p) return;
    const below = b.bottom - p.top + 6;
    setMenu({
      // flip above the bubble if there is no room underneath
      top: below + 235 > 700 ? Math.max(b.top - p.top - 241, 8) : below,
      left: Math.min(Math.max(b.left - p.left, 12), 390 - 216 - 12),
      text,
    });
  };

  return (
    <div ref={root} className="flex-1 flex flex-col min-h-0 relative">
      <div
        className="h-[56px] shrink-0 flex items-center text-white pl-1 pr-1"
        style={{ background: C.header }}
      >
        <button onClick={onBack} className="p-2 active:opacity-70">
          <Icon n="back" size={23} />
        </button>
        <button
          onClick={onProfile}
          className="flex-1 min-w-0 h-full flex items-center gap-[11px] text-left pr-1 active:opacity-80"
        >
          <Avatar name={customer.name} tint={customer.tint} size={40} />
          <span className="min-w-0">
            <span className="block truncate text-[16.5px] font-medium leading-[19px]">
              {customer.name}
            </span>
            <span className="block truncate text-[12.5px] text-white/80 leading-[15px]">
              {customer.status}
            </span>
          </span>
        </button>
        <button className="p-[7px] active:opacity-70">
          <Icon n="video" size={22} />
        </button>
        <button className="p-[7px] active:opacity-70">
          <Icon n="call" size={20} />
        </button>
        <button onClick={onLabels} className="p-[7px] active:opacity-70">
          <Icon n="tag" size={21} />
        </button>
        <button className="p-[6px] active:opacity-70">
          <Icon n="more" size={22} />
        </button>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto wa-scroll wa-doodle px-3 py-2">
        <div className="flex justify-center mb-2">
          <span
            className="max-w-[300px] text-center rounded-[7px] px-3 py-[6px] text-[12.2px] leading-[16px]"
            style={{ background: "#FFF6D4", color: "#5A6067" }}
          >
            Messages are end-to-end encrypted. No one outside of this chat can
            read them.
          </span>
        </div>
        <div className="flex justify-center mb-3">
          <span
            className="rounded-[7px] px-[10px] py-[5px] text-[12px] font-medium tracking-[0.4px] shadow-[0_1px_0.5px_rgba(11,20,26,0.13)]"
            style={{ background: "#FFFFFF", color: C.sub }}
          >
            TODAY
          </span>
        </div>

        {customer.thread.map((m) => (
          <Bubble
            key={m.id}
            m={m}
            selected={menu?.text === m.text}
            onClick={(e) => openMenu(e, m.text)}
          />
        ))}
        <div className="h-1" />
      </div>

      <div
        className="shrink-0 flex items-end gap-2 px-2 pb-[7px] pt-[6px]"
        style={{ background: C.chatBg }}
      >
        <div className="flex-1 h-[46px] bg-white rounded-[23px] flex items-center px-3 gap-3 shadow-[0_1px_0.5px_rgba(11,20,26,0.13)]">
          <Icon n="emoji" size={23} style={{ color: "#8696A0" }} />
          <span className="flex-1 text-[15.5px]" style={{ color: "#8696A0" }}>
            Message
          </span>
          <button onClick={onCatalogue} className="active:opacity-60">
            <Icon n="store" size={21} style={{ color: "#8696A0" }} />
          </button>
          <Icon
            n="clip"
            size={22}
            style={{ color: "#8696A0", transform: "rotate(-45deg)" }}
          />
          <Icon n="camera" size={21} style={{ color: "#8696A0" }} />
        </div>
        <button
          className="w-[46px] h-[46px] rounded-full flex items-center justify-center text-white shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.2)]"
          style={{ background: C.accent }}
        >
          <Icon n="mic" size={23} />
        </button>
      </div>

      {menu && (
        <>
          <div
            className="absolute inset-0 z-20"
            onClick={() => setMenu(null)}
            style={{ background: "rgba(0,0,0,0.06)" }}
          />
          <div
            className="absolute z-30 w-[216px] bg-white rounded-[6px] py-[6px] shadow-[0_6px_20px_rgba(0,0,0,0.28)]"
            style={{ top: menu.top, left: menu.left }}
          >
            {["Reply", "Forward", "Copy", "Add to metadata", "Delete"].map((item) => (
              <button
                key={item}
                onClick={() => {
                  const t = menu.text;
                  setMenu(null);
                  if (item === "Add to metadata") onTag(t);
                }}
                className="w-full text-left px-4 h-[45px] text-[15.5px] text-[#111B21] active:bg-[#F0F2F5]"
              >
                {item}
              </button>
            ))}
          </div>
        </>
      )}

      {dimmed && <div className="absolute inset-0 z-20 bg-black/40" />}
    </div>
  );
}

function Bubble({
  m,
  selected,
  onClick,
}: {
  m: Msg;
  selected: boolean;
  onClick: (e: React.MouseEvent<HTMLDivElement>) => void;
}) {
  const out = m.from === "me";
  return (
    <div
      className={`flex mb-[6px] -mx-3 px-3 ${out ? "justify-end" : "justify-start"}`}
      style={selected ? { background: "rgba(37,211,102,0.24)" } : undefined}
    >
      <div
        onClick={onClick}
        className={`relative max-w-[78%] px-[9px] pt-[6px] pb-[7px] text-[15px] leading-[19.5px] text-[#111B21] cursor-pointer shadow-[0_1px_0.5px_rgba(11,20,26,0.13)] ${
          out ? "rounded-[7.5px] rounded-tr-none" : "rounded-[7.5px] rounded-tl-none"
        }`}
        style={{ background: out ? C.bubbleOut : C.bubbleIn }}
      >
        <Tail out={out} />
        {m.text}
        <span className="inline-block" style={{ width: out ? 52 : 34 }} />
        <span
          className="absolute right-[9px] bottom-[6px] flex items-center gap-[3px] text-[11px]"
          style={{ color: C.sub }}
        >
          {m.time}
          {out && <Ticks size={16} />}
        </span>
      </div>
    </div>
  );
}

/* ══ 3 · Field picker ═══════════════════════════════════════════════ */

function FieldSheet({
  fields,
  details,
  customer,
  message,
  onClose,
  onPick,
  onNew,
}: {
  fields: FieldDef[];
  details: Record<string, string>;
  customer: Customer;
  message: string;
  onClose: () => void;
  onPick: (f: FieldDef) => void;
  onNew: () => void;
}) {
  return (
    <div className="absolute inset-0 z-30">
      <div className="absolute inset-0" onClick={onClose} />
      <div className="wa-sheet absolute inset-x-0 bottom-0 bg-white rounded-t-[16px] pb-4 shadow-[0_-4px_24px_rgba(0,0,0,0.2)] max-h-[92%] overflow-y-auto wa-scroll">
        <div className="mx-auto mt-[10px] h-[4px] w-[36px] rounded-full bg-[#D9DDE1]" />
        <div className="px-5 pt-3 pb-1 text-[17.5px] font-medium text-[#111B21]">
          Save to which field?
        </div>
        <div className="px-5 pt-2 pb-3">
          <div
            className="rounded-[6px] pl-3 pr-3 py-[7px]"
            style={{ background: "#F5F6F6", borderLeft: `3px solid ${C.accent}` }}
          >
            <div className="text-[12.5px] font-medium" style={{ color: C.teal }}>
              {customer.name}
            </div>
            <div className="text-[14px] text-[#111B21]">{message}</div>
          </div>
        </div>

        {fields.map((f) => (
          <button
            key={f.key}
            onClick={() => onPick(f)}
            className="w-full flex items-center gap-[14px] px-5 h-[58px] text-left active:bg-[#F5F6F6]"
          >
            <span
              className="w-[38px] h-[38px] rounded-full flex items-center justify-center shrink-0"
              style={{ background: "#E7F7EC", color: C.teal }}
            >
              <Icon n={f.icon} size={20} />
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-[16px] text-[#111B21]">{f.label}</span>
              <span
                className="block text-[13px] truncate"
                style={{ color: details[f.key] ? C.sub : C.muted }}
              >
                {details[f.key] || "Empty"}
              </span>
            </span>
          </button>
        ))}

        <button
          onClick={onNew}
          className="w-full flex items-center gap-[14px] px-5 h-[58px] text-left active:bg-[#F5F6F6]"
        >
          <span
            className="w-[38px] h-[38px] rounded-full flex items-center justify-center shrink-0 border border-dashed"
            style={{ borderColor: "#C6CDD1", color: C.teal }}
          >
            <Icon n="plus" size={20} />
          </span>
          <span className="text-[16px]" style={{ color: C.teal }}>
            New field
          </span>
        </button>
      </div>
    </div>
  );
}

/* ── New field sheet ──────────────────────────────────────────────── */

function NewFieldSheet({
  biz,
  onClose,
  onAdd,
}: {
  biz: Business;
  onClose: () => void;
  onAdd: (label: string) => void;
}) {
  const [name, setName] = useState("");
  const [type, setType] = useState("Text");

  return (
    <div className="absolute inset-0 z-30">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="wa-sheet absolute inset-x-0 bottom-0 bg-white rounded-t-[16px] pb-5 shadow-[0_-4px_24px_rgba(0,0,0,0.2)]">
        <div className="mx-auto mt-[10px] h-[4px] w-[36px] rounded-full bg-[#D9DDE1]" />
        <div className="px-5 pt-3 text-[17.5px] font-medium text-[#111B21]">
          New field
        </div>
        <div className="px-5 pt-1 pb-3 text-[13px]" style={{ color: C.sub }}>
          Fields are set by your business. This one is added to every customer
          profile.
        </div>

        <div className="px-5">
          <div className="text-[12.5px] mb-[6px]" style={{ color: C.sub }}>
            Field name
          </div>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={
              biz.id === "boutique"
                ? "e.g. Blouse stitching"
                : biz.id === "cakes"
                  ? "e.g. Message on cake"
                  : "e.g. Target exam"
            }
            className="w-full h-[46px] px-3 rounded-[8px] border text-[15.5px] text-[#111B21] outline-none"
            style={{ borderColor: "#D1D7DB" }}
          />

          <div className="text-[12.5px] mt-4 mb-[6px]" style={{ color: C.sub }}>
            Type
          </div>
          <div className="flex gap-[8px]">
            {["Text", "Number", "Date", "Yes / No"].map((t) => {
              const on = t === type;
              return (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  className="flex-1 h-[38px] rounded-[8px] border text-[13px]"
                  style={{
                    borderColor: on ? C.accent : "#D1D7DB",
                    borderWidth: on ? 1.5 : 1,
                    background: on ? "#E9F9EF" : "#fff",
                    color: on ? "#1B7F3B" : "#111B21",
                    fontWeight: on ? 500 : 400,
                  }}
                >
                  {t}
                </button>
              );
            })}
          </div>

          <button
            disabled={!name.trim()}
            onClick={() => onAdd(name.trim())}
            className="w-full h-[48px] rounded-[24px] text-white text-[15.5px] font-medium mt-5"
            style={{
              background: name.trim() ? C.accent : "#C9D1D3",
            }}
          >
            Add field
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Labels sheet ─────────────────────────────────────────────────────
   One tap from the profile. Labels are easy — and that is the point:
   they can say "Pending Payment", but not 36 / 30 / 42.                 */

function LabelSheet({
  all,
  applied,
  customer,
  onToggle,
  onCreate,
  onClose,
}: {
  all: Label[];
  applied: string[];
  customer: Customer;
  onToggle: (id: string) => void;
  onCreate: (text: string, colour: string) => void;
  onClose: () => void;
}) {
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [colour, setColour] = useState(LABEL_COLOURS[5]);

  return (
    <div className="absolute inset-0 z-30">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="wa-sheet absolute inset-x-0 bottom-0 bg-white rounded-t-[16px] pb-3 shadow-[0_-4px_24px_rgba(0,0,0,0.2)] max-h-[92%] flex flex-col">
        <div className="mx-auto mt-[10px] h-[4px] w-[36px] rounded-full bg-[#D9DDE1] shrink-0" />
        <div className="px-5 pt-3 pb-1 shrink-0">
          <div className="text-[17.5px] font-medium text-[#111B21]">Labels</div>
          <div className="text-[13px]" style={{ color: C.sub }}>
            Tap to apply to {customer.name}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto wa-scroll mt-1">
          {all.map((l) => {
            const on = applied.includes(l.id);
            return (
              <button
                key={l.id}
                onClick={() => onToggle(l.id)}
                className="w-full flex items-center gap-[14px] px-5 h-[54px] text-left active:bg-[#F5F6F6]"
              >
                <Icon n="tag" size={22} style={{ color: l.colour }} />
                <span className="flex-1 text-[16px] text-[#111B21]">{l.text}</span>
                <span
                  className="w-[22px] h-[22px] rounded-[3px] border-2 flex items-center justify-center shrink-0"
                  style={{
                    borderColor: on ? C.accent : "#C6CDD1",
                    background: on ? C.accent : "transparent",
                    color: "#fff",
                  }}
                >
                  {on && <Icon n="check" size={15} />}
                </span>
              </button>
            );
          })}

          {creating ? (
            <div className="px-5 pt-3 pb-1">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Label name"
                autoFocus
                className="w-full h-[44px] px-3 rounded-[8px] border text-[15.5px] text-[#111B21] outline-none"
                style={{ borderColor: "#D1D7DB" }}
              />
              <div className="flex items-center gap-[10px] mt-3">
                {LABEL_COLOURS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setColour(c)}
                    className="w-[26px] h-[26px] rounded-full"
                    style={{
                      background: c,
                      boxShadow:
                        c === colour
                          ? `0 0 0 2px #fff inset, 0 0 0 2.5px ${C.ink}`
                          : "none",
                    }}
                  />
                ))}
              </div>
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => {
                    setCreating(false);
                    setName("");
                  }}
                  className="flex-1 h-[42px] rounded-[21px] text-[15px] border"
                  style={{ borderColor: "#D1D7DB", color: C.sub }}
                >
                  Cancel
                </button>
                <button
                  disabled={!name.trim()}
                  onClick={() => {
                    onCreate(name.trim(), colour);
                    setCreating(false);
                    setName("");
                  }}
                  className="flex-1 h-[42px] rounded-[21px] text-white text-[15px] font-medium"
                  style={{ background: name.trim() ? C.accent : "#C9D1D3" }}
                >
                  Create
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setCreating(true)}
              className="w-full flex items-center gap-[14px] px-5 h-[54px] text-left active:bg-[#F5F6F6]"
              style={{ borderTop: `1px solid ${C.divider}` }}
            >
              <Icon n="plus" size={22} style={{ color: C.teal }} />
              <span className="text-[16px]" style={{ color: C.teal }}>
                Create new label
              </span>
            </button>
          )}
        </div>

        <div className="px-5 pt-3 shrink-0" style={{ borderTop: `1px solid ${C.divider}` }}>
          <button
            onClick={onClose}
            className="w-full h-[46px] rounded-[23px] text-white text-[15.5px] font-medium"
            style={{ background: C.accent }}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

/* ══ 4 · Contact profile ════════════════════════════════════════════ */

function Profile({
  customer,
  fields,
  details,
  tagged,
  labels,
  onBack,
  onAddOrder,
  onAddField,
  onLabels,
  dimmed,
}: {
  customer: Customer;
  fields: FieldDef[];
  details: Record<string, string>;
  tagged: Set<string>;
  labels: Label[];
  onBack: () => void;
  onAddOrder: () => void;
  onAddField: () => void;
  onLabels: () => void;
  dimmed: boolean;
}) {
  const [sc, setSc] = useState(0);
  const fade = Math.min(1, Math.max(0, (sc - 130) / 90));
  const { count, total, unpaid } = orderTotals(customer.orders);

  return (
    <div className="flex-1 min-h-0 relative">
      <div
        className="absolute inset-x-0 top-0 z-20 h-[56px] flex items-center pl-1 pr-1 text-white"
        style={{ background: `rgba(7,94,84,${fade})` }}
      >
        <button
          onClick={onBack}
          className="p-2 active:opacity-70 drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)]"
        >
          <Icon n="back" size={23} />
        </button>
        <span
          className="flex-1 text-[19px] font-medium pl-2"
          style={{ opacity: fade > 0.75 ? 1 : 0 }}
        >
          {customer.name}
        </span>
        <button className="p-2.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)]">
          <Icon n="share" size={20} />
        </button>
        <button className="p-2 drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)]">
          <Icon n="more" size={23} />
        </button>
      </div>

      <div
        className="h-full overflow-y-auto wa-scroll"
        style={{ background: "#EFEFEF" }}
        onScroll={(e) => setSc(e.currentTarget.scrollTop)}
      >
        <div className="relative h-[290px] overflow-hidden" style={{ background: customer.tint }}>
          <span
            className="absolute inset-0 flex items-center justify-center text-white/25 select-none"
            style={{ fontSize: 150, lineHeight: 1 }}
          >
            {customer.name
              .split(" ")
              .map((w) => w[0])
              .slice(0, 2)
              .join("")}
          </span>
          <div
            className="absolute inset-x-0 bottom-0 h-[130px]"
            style={{
              background: "linear-gradient(to bottom, rgba(0,0,0,0), rgba(0,0,0,0.55))",
            }}
          />
          <div className="absolute left-4 right-4 bottom-[14px] text-white">
            <div className="text-[24px] font-medium leading-[29px] drop-shadow-[0_1px_3px_rgba(0,0,0,0.4)]">
              {customer.name}
            </div>
            <div className="text-[14px] text-white/90 drop-shadow-[0_1px_3px_rgba(0,0,0,0.4)]">
              {customer.phone}
            </div>
          </div>
        </div>

        <div className="bg-white flex">
          {[
            { i: "newchat", t: "Message" },
            { i: "call", t: "Audio" },
            { i: "video", t: "Video" },
          ].map((a) => (
            <button
              key={a.t}
              className="flex-1 py-[13px] flex flex-col items-center gap-[5px] active:bg-[#F5F6F6]"
              style={{ color: C.teal }}
            >
              <Icon n={a.i} size={22} />
              <span className="text-[12.5px]">{a.t}</span>
            </button>
          ))}
        </div>

        <button
          onClick={onLabels}
          className="mt-[9px] w-full bg-white px-4 py-[11px] flex items-center gap-3 text-left active:bg-[#F5F6F6]"
        >
          <Icon n="tag" size={20} style={{ color: labels[0]?.colour ?? "#8696A0" }} />
          <div className="flex-1 flex items-center gap-1.5 flex-wrap">
            {labels.length ? (
              labels.map((l) => <LabelChip key={l.id} label={l} />)
            ) : (
              <span className="text-[13.5px]" style={{ color: C.muted }}>
                No labels
              </span>
            )}
          </div>
          <Icon n="chevron" size={17} style={{ color: "#B4BDC2" }} />
        </button>

        {/* DETAILS */}
        <div className="mt-[9px] bg-white">
          <div className="flex items-center pr-3">
            <div className="flex-1">
              <SectionLabel>Details</SectionLabel>
            </div>
            <span className="text-[12px]" style={{ color: C.sub }}>
              Fields set by your business
            </span>
          </div>

          {fields.map((f, i) => {
            const value = details[f.key] ?? "";
            const chips =
              f.chipLabels && value
                ? value.split("/").map((v, k) => [f.chipLabels![k], v.trim()] as const)
                : null;
            return (
              <div
                key={f.key}
                className="flex gap-4 px-4 py-[11px] items-start"
                style={{ borderTop: i === 0 ? "none" : `1px solid ${C.divider}` }}
              >
                <Icon n={f.icon} size={21} className="mt-[3px]" style={{ color: "#8696A0" }} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[12.5px]" style={{ color: C.sub }}>
                      {f.label}
                    </span>
                    {tagged.has(f.key) && value && (
                      <span
                        className="text-[10.5px] font-medium px-[6px] py-[1px] rounded-[3px]"
                        style={{ background: "#E7F7EC", color: "#1B7F3B" }}
                      >
                        Added from chat
                      </span>
                    )}
                  </div>
                  {chips && chips.length === f.chipLabels!.length ? (
                    <div className="flex gap-[6px] mt-[6px]">
                      {chips.map(([k, v]) => (
                        <span
                          key={k}
                          className="rounded-[6px] px-[9px] py-[5px] text-[13px] leading-[16px]"
                          style={{ background: C.panel }}
                        >
                          <span style={{ color: C.sub }}>{k} </span>
                          <span className="font-medium text-[#111B21]">{v}</span>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div
                      className="text-[15.5px] mt-[1px]"
                      style={{ color: value ? "#111B21" : C.muted }}
                    >
                      {value || "Not set"}
                    </div>
                  )}
                </div>
                <Icon n="edit" size={17} className="mt-[4px]" style={{ color: "#B4BDC2" }} />
              </div>
            );
          })}

          <button
            onClick={onAddField}
            className="w-full flex items-center gap-4 px-4 h-[52px] text-left active:bg-[#F5F6F6]"
            style={{ borderTop: `1px solid ${C.divider}` }}
          >
            <Icon n="plus" size={21} style={{ color: C.teal }} />
            <span className="text-[15.5px]" style={{ color: C.teal }}>
              Add field
            </span>
          </button>
        </div>

        {/* ORDERS */}
        <div className="mt-[9px] bg-white">
          <SectionLabel>Orders</SectionLabel>
          {count === 0 ? (
            <div className="px-4 pb-[14px] text-[14px]" style={{ color: C.muted }}>
              No orders yet.
            </div>
          ) : (
            <div className="flex px-4 pb-[12px] pt-[2px]">
              {[
                { v: String(count), l: "Orders" },
                { v: inr(total), l: "Total value" },
                { v: inr(unpaid), l: "Unpaid", red: unpaid > 0 },
              ].map((s, i) => (
                <div
                  key={s.l}
                  className="flex-1"
                  style={{
                    borderLeft: i === 0 ? "none" : `1px solid ${C.divider}`,
                    paddingLeft: i === 0 ? 0 : 12,
                  }}
                >
                  <div
                    className="text-[16px] font-medium"
                    style={{ color: s.red ? C.unpaid : "#111B21" }}
                  >
                    {s.v}
                  </div>
                  <div className="text-[11.5px]" style={{ color: C.sub }}>
                    {s.l}
                  </div>
                </div>
              ))}
            </div>
          )}

          {customer.orders.map((o) => (
            <div
              key={o.id}
              className="flex gap-3 px-4 py-[11px] items-center"
              style={{ borderTop: `1px solid ${C.divider}` }}
            >
              <ProductShot hex={o.hex} shot={0} className="w-[54px] h-[54px] rounded-[6px] shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="flex-1 truncate text-[15.5px] font-medium text-[#111B21]">
                    {o.product}
                  </span>
                  <span className="text-[15.5px] font-medium text-[#111B21]">
                    {inr(o.price)}
                  </span>
                </div>
                <div className="text-[13px] truncate mt-[1px]" style={{ color: C.sub }}>
                  {o.variant} · {o.date}
                </div>
                <div className="flex gap-[6px] mt-[6px]">
                  <Chip tone={o.stage === "Delivered" || o.stage === "Completed" ? "grey" : "amber"}>
                    {o.stage}
                  </Chip>
                  <Chip tone={o.payment === "Paid" ? "green" : "red"}>{o.payment}</Chip>
                </div>
              </div>
            </div>
          ))}

          <button
            onClick={onAddOrder}
            className="w-full flex items-center gap-4 px-4 h-[52px] text-left active:bg-[#F5F6F6]"
            style={{ borderTop: `1px solid ${C.divider}` }}
          >
            <Icon n="plus" size={21} style={{ color: C.teal }} />
            <span className="text-[15.5px]" style={{ color: C.teal }}>
              Add order
            </span>
          </button>
        </div>

        <div className="mt-[9px] bg-white">
          {[
            { i: "media", t: "Media, links and docs", v: "148" },
            { i: "bell", t: "Mute notifications", v: "" },
            { i: "timer", t: "Disappearing messages", v: "Off" },
          ].map((r, i) => (
            <div
              key={r.t}
              className="flex items-center gap-4 px-4 h-[54px]"
              style={{ borderTop: i === 0 ? "none" : `1px solid ${C.divider}` }}
            >
              <Icon n={r.i} size={21} style={{ color: "#8696A0" }} />
              <span className="flex-1 text-[15.5px] text-[#111B21]">{r.t}</span>
              <span className="text-[13.5px]" style={{ color: C.sub }}>
                {r.v}
              </span>
              <Icon n="chevron" size={17} style={{ color: "#B4BDC2" }} />
            </div>
          ))}
        </div>

        <div className="mt-[9px] bg-white mb-[9px]">
          {[`Block ${customer.name}`, `Report ${customer.name}`].map((t, i) => (
            <div
              key={t}
              className="flex items-center gap-4 px-4 h-[52px] text-[15.5px]"
              style={{
                color: "#C0392B",
                borderTop: i === 0 ? "none" : `1px solid ${C.divider}`,
              }}
            >
              {t}
            </div>
          ))}
        </div>
      </div>

      {dimmed && <div className="absolute inset-0 z-20 bg-black/40" />}
    </div>
  );
}

/* ══ 5 · Add order ══════════════════════════════════════════════════ */

function AddOrder({
  biz,
  products,
  customer,
  onBack,
  onCatalogue,
  onSave,
}: {
  biz: Business;
  products: Product[];
  customer: Customer;
  onBack: () => void;
  onCatalogue: (id: string) => void;
  onSave: () => void;
}) {
  const [pid, setPid] = useState(products[0].id);
  const [vi, setVi] = useState(0);
  const product: Product = products.find((p) => p.id === pid) ?? products[0];
  const variants = product.variants;
  const variant: Variant = variants[Math.min(vi, variants.length - 1)];

  const [option, setOption] = useState(variant.options[0] ?? "");
  const [price, setPrice] = useState(String(product.price));
  const [stage, setStage] = useState(biz.stages[1]);
  const [pay, setPay] = useState<string>("Unpaid");

  const pick = (id: string) => {
    const p = products.find((x) => x.id === id)!;
    setPid(id);
    setVi(0);
    setPrice(String(p.price));
    setOption(p.variants[0].options[0] ?? "");
  };

  const chooseVariant = (i: number) => {
    setVi(i);
    setOption(variants[i].options[0] ?? "");
  };

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <div
        className="h-[56px] shrink-0 flex items-center text-white pl-1 pr-3"
        style={{ background: C.header }}
      >
        <button onClick={onBack} className="p-2 active:opacity-70">
          <Icon n="back" size={23} />
        </button>
        <span className="flex-1 text-[19px] font-medium pl-2">Add order</span>
        <span className="text-[13px] text-white/80">{customer.name}</span>
      </div>

      <div className="flex-1 overflow-y-auto wa-scroll" style={{ background: "#EFEFEF" }}>
        <div className="bg-white pb-3">
          <div className="flex items-center pr-4">
            <div className="flex-1">
              <SectionLabel>Product</SectionLabel>
            </div>
            <button
              onClick={() => onCatalogue(pid)}
              className="text-[13px] font-medium flex items-center gap-[2px]"
              style={{ color: C.teal }}
            >
              View in catalogue
              <Icon n="chevron" size={14} />
            </button>
          </div>
          <div className="flex gap-3 overflow-x-auto wa-scroll px-4 pt-1">
            {products.map((p) => {
              const on = p.id === pid;
              return (
                <button
                  key={p.id}
                  onClick={() => (on ? onCatalogue(p.id) : pick(p.id))}
                  className="w-[86px] shrink-0 text-left"
                >
                  <div className="relative">
                    <ProductShot
                      hex={p.hex}
                      kind={biz.kind}
                      shot={0}
                      className="w-[86px] h-[86px] rounded-[8px]"
                    />
                    <span
                      className="absolute inset-0 rounded-[8px] pointer-events-none"
                      style={{
                        boxShadow: on
                          ? `0 0 0 2.5px ${C.accent}`
                          : "inset 0 0 0 1px rgba(0,0,0,0.07)",
                      }}
                    />
                    {on && (
                      <span
                        className="absolute -top-[5px] -right-[5px] w-[20px] h-[20px] rounded-full flex items-center justify-center text-white border-2 border-white"
                        style={{ background: C.accent }}
                      >
                        <Icon n="check" size={12} />
                      </span>
                    )}
                  </div>
                  <div className="text-[12px] leading-[15px] mt-[6px] h-[30px] text-[#111B21] line-clamp-2">
                    {p.name}
                  </div>
                  <div className="text-[12px]" style={{ color: C.sub }}>
                    {inr(p.price)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* variant */}
        <div className="mt-[9px] bg-white pb-4">
          <div className="flex items-center pr-4">
            <div className="flex-1">
              <SectionLabel>{biz.variantLabel}</SectionLabel>
            </div>
            <span className="text-[13.5px] font-medium text-[#111B21]">
              {variant.name}
            </span>
          </div>
          <div className="flex gap-[16px] px-4 pt-1 overflow-x-auto wa-scroll">
            {variants.map((v, i) => (
              <button
                key={v.name}
                onClick={() => chooseVariant(i)}
                className="flex flex-col items-center gap-[6px] shrink-0"
              >
                <span
                  className="w-[36px] h-[36px] rounded-full block"
                  style={{
                    background: v.hex,
                    boxShadow:
                      i === vi
                        ? `0 0 0 2px #fff inset, 0 0 0 2.5px ${C.accent}`
                        : "0 0 0 1px rgba(0,0,0,0.12) inset",
                  }}
                />
                <span
                  className="text-[11.5px] whitespace-nowrap"
                  style={{
                    color: i === vi ? "#111B21" : C.sub,
                    fontWeight: i === vi ? 500 : 400,
                  }}
                >
                  {v.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* option */}
        <div className="mt-[9px] bg-white pb-4">
          <SectionLabel>{biz.optionLabel}</SectionLabel>
          <div className="flex flex-wrap gap-[10px] px-4 pt-1">
            {product.optionSet.map((o) => {
              const out = !variant.options.includes(o);
              const on = o === option && !out;
              return (
                <button
                  key={o}
                  disabled={out}
                  onClick={() => setOption(o)}
                  className="min-w-[62px] px-[14px] h-[44px] rounded-[8px] flex items-center justify-center border text-[14px] font-medium"
                  style={{
                    borderColor: on ? C.accent : out ? "#E4E7E9" : "#D1D7DB",
                    background: on ? "#E9F9EF" : out ? "#F4F6F7" : "#fff",
                    color: out ? "#B4BDC2" : "#111B21",
                    borderWidth: on ? 1.5 : 1,
                    textDecoration: out ? "line-through" : "none",
                  }}
                >
                  {o}
                </button>
              );
            })}
          </div>
          <div className="px-4 pt-[10px] text-[12.5px]" style={{ color: C.sub }}>
            {biz.optionLabel} options come from the {biz.variantLabel.toLowerCase()} —{" "}
            {variant.name} has {variant.options.length} of {product.optionSet.length}.
          </div>
        </div>

        <div className="mt-[9px] bg-white pb-3">
          <SectionLabel>Price</SectionLabel>
          <div className="px-4">
            <div
              className="flex items-center gap-2 h-[48px] px-3 rounded-[8px] border"
              style={{ borderColor: "#D1D7DB" }}
            >
              <span className="text-[17px]" style={{ color: C.sub }}>
                ₹
              </span>
              <input
                value={price}
                onChange={(e) => setPrice(e.target.value.replace(/[^0-9]/g, ""))}
                inputMode="numeric"
                className="flex-1 min-w-0 text-[17px] font-medium text-[#111B21] outline-none"
              />
              <span
                className="text-[11px] px-[7px] py-[2px] rounded-[4px]"
                style={{ background: "#E7F7EC", color: "#1B7F3B" }}
              >
                from catalogue
              </span>
            </div>
            <div className="flex gap-3 mt-3">
              {["Making cost", "Shipping"].map((t) => (
                <div key={t} className="flex-1">
                  <div className="text-[12px] mb-[5px]" style={{ color: C.sub }}>
                    {t}
                  </div>
                  <div
                    className="h-[42px] px-3 rounded-[8px] border flex items-center text-[15px]"
                    style={{ borderColor: "#E4E7E9", color: "#B4BDC2" }}
                  >
                    Optional
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-[9px] bg-white pb-4">
          <SectionLabel>Stage</SectionLabel>
          <div className="px-4 relative">
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value)}
              className="w-full h-[46px] appearance-none rounded-[8px] border px-3 text-[15.5px] text-[#111B21] outline-none bg-white"
              style={{ borderColor: "#D1D7DB" }}
            >
              {biz.stages.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <Icon
              n="chevdown"
              size={22}
              className="absolute right-7 top-[12px] pointer-events-none"
              style={{ color: C.sub }}
            />
          </div>

          <SectionLabel>Payment</SectionLabel>
          <div className="flex gap-[10px] px-4">
            {PAYMENTS.map((p) => {
              const on = p === pay;
              return (
                <button
                  key={p}
                  onClick={() => setPay(p)}
                  className="flex-1 h-[42px] rounded-[8px] border text-[14px]"
                  style={{
                    borderColor: on ? C.accent : "#D1D7DB",
                    borderWidth: on ? 1.5 : 1,
                    background: on ? "#E9F9EF" : "#fff",
                    color: on ? "#1B7F3B" : "#111B21",
                    fontWeight: on ? 500 : 400,
                  }}
                >
                  {p}
                </button>
              );
            })}
          </div>
        </div>

        <div className="px-4 py-5">
          <button
            onClick={onSave}
            className="w-full h-[48px] rounded-[24px] text-white text-[15.5px] font-medium shadow-[0_2px_6px_rgba(0,0,0,0.15)]"
            style={{ background: C.accent }}
          >
            Save order
          </button>
          <button onClick={onBack} className="w-full h-[44px] text-[15px]" style={{ color: C.sub }}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

/* ══ 6 · Catalogue list ═════════════════════════════════════════════ */

function CatalogueList({
  biz,
  products,
  onBack,
  onOpen,
  onAdd,
}: {
  biz: Business;
  products: Product[];
  onBack: () => void;
  onOpen: (id: string) => void;
  onAdd: () => void;
}) {
  const variants = products.reduce((a, p) => a + p.variants.length, 0);

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <div
        className="h-[56px] shrink-0 flex items-center text-white pl-1 pr-1"
        style={{ background: C.header }}
      >
        <button onClick={onBack} className="p-2 active:opacity-70">
          <Icon n="back" size={23} />
        </button>
        <span className="flex-1 text-[19px] font-medium pl-2">Catalogue</span>
        <button className="p-2.5 active:opacity-70">
          <Icon n="search" size={22} />
        </button>
        <button className="p-2 active:opacity-70">
          <Icon n="more" size={23} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto wa-scroll" style={{ background: "#EFEFEF" }}>
        <div className="px-3 pt-[11px] pb-[8px] text-[12.5px]" style={{ color: C.sub }}>
          {products.length} products · {variants} {biz.variantPlural} in total
        </div>

        <div className="grid grid-cols-2 gap-[9px] px-3 pb-4">
          {products.map((p) => (
            <button
              key={p.id}
              onClick={() => onOpen(p.id)}
              className="bg-white rounded-[8px] overflow-hidden text-left active:opacity-90"
            >
              <ProductShot
                hex={p.variants[0].hex}
                kind={biz.kind}
                shot={0}
                className="w-full aspect-square"
              />
              <div className="px-[10px] py-[9px]">
                <div className="text-[13.5px] leading-[17px] text-[#111B21] line-clamp-2">
                  {p.name}
                </div>
                <div className="text-[14px] font-medium mt-[2px]" style={{ color: C.teal }}>
                  {inr(p.price)}
                </div>
                <div className="text-[11.5px] mt-[3px]" style={{ color: C.sub }}>
                  {p.variants.length} {biz.variantPlural} · {p.optionSet.length}{" "}
                  {biz.optionPlural}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div
        className="shrink-0 bg-white px-4 py-[13px]"
        style={{ borderTop: `1px solid ${C.divider}` }}
      >
        <button
          onClick={onAdd}
          className="w-full h-[46px] rounded-[23px] text-white text-[15.5px] font-medium flex items-center justify-center gap-1 shadow-[0_2px_6px_rgba(0,0,0,0.15)]"
          style={{ background: C.accent }}
        >
          <Icon n="plus" size={20} />
          Add product
        </button>
      </div>
    </div>
  );
}

/* ══ New product ══════════════════════════════════════════════════════
   The flow is the argument: variants pile up *inside* one product.      */

type Draft = { name: string; hex: string; photos: number; options: string[] };

function NewProduct({
  biz,
  onBack,
  onSave,
}: {
  biz: Business;
  onBack: () => void;
  onSave: (p: Product) => void;
}) {
  const hero = heroProduct(biz);
  const presets = hero.variants;
  const optionSet = hero.optionSet;

  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [desc, setDesc] = useState("");
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [vName, setVName] = useState("");
  const [vHex, setVHex] = useState(LABEL_COLOURS[0]);

  const add = (n: string, hex: string) => {
    if (!n.trim() || drafts.some((d) => d.name === n)) return;
    setDrafts((d) => [
      ...d,
      { name: n.trim(), hex, photos: SHOTS_PER_VARIANT, options: [...optionSet] },
    ]);
    setVName("");
  };

  const photos = drafts.reduce((a, d) => a + d.photos, 0);
  const valid =
    step === 0
      ? name.trim().length > 0 && price.length > 0
      : step === 1
        ? drafts.length > 0
        : drafts.every((d) => d.options.length > 0);

  const save = () =>
    onSave({
      id: `np_${name.toLowerCase().replace(/\W+/g, "_")}`,
      name: name.trim(),
      price: Number(price),
      code: `NEW-${price}`,
      hex: drafts[0].hex,
      desc: desc.trim() || `${name.trim()}, added from the catalogue.`,
      optionSet,
      variants: drafts.map((d) => ({
        name: d.name,
        hex: d.hex,
        options: d.options,
        photos: d.photos,
      })),
    });

  const field = (
    label: string,
    value: string,
    set: (v: string) => void,
    placeholder: string,
    numeric = false
  ) => (
    <div className="px-4 pt-1">
      <div className="text-[12.5px] mb-[6px]" style={{ color: C.sub }}>
        {label}
      </div>
      <div
        className="flex items-center gap-2 h-[48px] px-3 rounded-[8px] border bg-white"
        style={{ borderColor: "#D1D7DB" }}
      >
        {numeric && (
          <span className="text-[17px]" style={{ color: C.sub }}>
            ₹
          </span>
        )}
        <input
          value={value}
          onChange={(e) =>
            set(numeric ? e.target.value.replace(/[^0-9]/g, "") : e.target.value)
          }
          placeholder={placeholder}
          inputMode={numeric ? "numeric" : "text"}
          className="flex-1 min-w-0 text-[16px] text-[#111B21] outline-none bg-transparent"
        />
      </div>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <div
        className="h-[56px] shrink-0 flex items-center text-white pl-1 pr-3"
        style={{ background: C.header }}
      >
        <button onClick={onBack} className="p-2 active:opacity-70">
          <Icon n="back" size={23} />
        </button>
        <span className="flex-1 text-[19px] font-medium pl-2">New product</span>
        <span className="text-[13px] text-white/80">Step {step + 1} of 3</span>
      </div>

      <div
        className="shrink-0 bg-white flex gap-[6px] px-4 pt-[10px] pb-[9px]"
        style={{ borderBottom: `1px solid ${C.divider}` }}
      >
        {["Basics", biz.variantPlural, biz.optionPlural].map((s, i) => (
          <div key={s} className="flex-1">
            <div
              className="h-[3px] rounded-full"
              style={{ background: i <= step ? C.accent : "#E4E7E9" }}
            />
            <div
              className="text-[11px] mt-[5px] capitalize"
              style={{ color: i === step ? C.ink : C.sub, fontWeight: i === step ? 500 : 400 }}
            >
              {s}
            </div>
          </div>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto wa-scroll" style={{ background: "#EFEFEF" }}>
        {/* ── Step 1 · basics ── */}
        {step === 0 && (
          <div className="bg-white py-3">
            {field("Product name", name, setName, `e.g. ${hero.name}`)}
            <div className="h-3" />
            {field("Base price", price, setPrice, String(hero.price), true)}
            <div className="h-3" />
            <div className="px-4 pt-1">
              <div className="text-[12.5px] mb-[6px]" style={{ color: C.sub }}>
                Description
              </div>
              <textarea
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder={hero.desc}
                rows={3}
                className="w-full px-3 py-[10px] rounded-[8px] border text-[15.5px] text-[#111B21] outline-none resize-none"
                style={{ borderColor: "#D1D7DB" }}
              />
            </div>
          </div>
        )}

        {/* ── Step 2 · variants ── */}
        {step === 1 && (
          <>
            <div className="bg-white pb-3">
              <div className="flex items-center pr-4">
                <div className="flex-1">
                  <SectionLabel>{biz.variantPlural}</SectionLabel>
                </div>
                <span className="text-[12.5px]" style={{ color: C.sub }}>
                  {drafts.length} added · {photos} photos
                </span>
              </div>

              {drafts.length === 0 && (
                <div className="px-4 pb-1 text-[13.5px]" style={{ color: C.muted }}>
                  None yet. Add the first {biz.variantLabel.toLowerCase()} below.
                </div>
              )}

              {drafts.map((d, i) => (
                <div
                  key={d.name}
                  className="px-4 py-[11px]"
                  style={{ borderTop: `1px solid ${C.divider}` }}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="w-[26px] h-[26px] rounded-full shrink-0"
                      style={{ background: d.hex, boxShadow: "0 0 0 1px rgba(0,0,0,0.12) inset" }}
                    />
                    <span className="flex-1 text-[15.5px] text-[#111B21]">{d.name}</span>
                    <span className="text-[12px]" style={{ color: C.sub }}>
                      {d.photos} photos
                    </span>
                    <button
                      onClick={() => setDrafts((s) => s.filter((_, k) => k !== i))}
                      className="p-1 active:opacity-60"
                    >
                      <Icon n="close" size={17} style={{ color: "#B4BDC2" }} />
                    </button>
                  </div>
                  <div className="flex gap-[6px] mt-[8px] overflow-x-auto wa-scroll">
                    {Array.from({ length: d.photos }, (_, k) => (
                      <ProductShot
                        key={k}
                        hex={d.hex}
                        kind={biz.kind}
                        shot={k % SHOTS_PER_VARIANT}
                        className="w-[38px] h-[38px] rounded-[5px] shrink-0"
                      />
                    ))}
                    {d.photos < 8 && (
                      <button
                        onClick={() =>
                          setDrafts((s) =>
                            s.map((x, k) => (k === i ? { ...x, photos: x.photos + 1 } : x))
                          )
                        }
                        className="w-[38px] h-[38px] rounded-[5px] shrink-0 border border-dashed flex items-center justify-center active:opacity-60"
                        style={{ borderColor: "#C6CDD1", color: C.teal }}
                      >
                        <Icon n="plus" size={18} />
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {drafts.length >= 2 && (
                <div
                  className="mx-4 mt-[11px] rounded-[6px] px-3 py-[9px] flex gap-[9px] items-start"
                  style={{ background: "#FCF2E0" }}
                >
                  <Icon n="info" size={16} style={{ color: "#96690A" }} className="mt-[1px]" />
                  <span className="text-[12.5px] leading-[17px]" style={{ color: "#7A5508" }}>
                    Today this would be {drafts.length} separate products in the
                    catalogue. Here they are one.
                  </span>
                </div>
              )}
            </div>

            <div className="mt-[9px] bg-white pb-4">
              <SectionLabel>Add {biz.variantLabel}</SectionLabel>
              <div className="px-4 flex flex-wrap gap-[8px]">
                {presets.map((p) => {
                  const used = drafts.some((d) => d.name === p.name);
                  return (
                    <button
                      key={p.name}
                      disabled={used}
                      onClick={() => add(p.name, p.hex)}
                      className="flex items-center gap-[7px] pl-[7px] pr-[11px] h-[34px] rounded-[17px] border text-[13.5px]"
                      style={{
                        borderColor: used ? "#E4E7E9" : "#D1D7DB",
                        color: used ? "#B4BDC2" : "#111B21",
                        background: used ? "#F4F6F7" : "#fff",
                      }}
                    >
                      <span
                        className="w-[18px] h-[18px] rounded-full"
                        style={{
                          background: p.hex,
                          opacity: used ? 0.35 : 1,
                          boxShadow: "0 0 0 1px rgba(0,0,0,0.12) inset",
                        }}
                      />
                      {p.name}
                      {used && <Icon n="check" size={13} style={{ color: "#B4BDC2" }} />}
                    </button>
                  );
                })}
              </div>

              <div className="px-4 pt-4 text-[12.5px]" style={{ color: C.sub }}>
                Or add your own
              </div>
              <div className="px-4 pt-[6px] flex gap-2">
                <input
                  value={vName}
                  onChange={(e) => setVName(e.target.value)}
                  placeholder={`${biz.variantLabel} name`}
                  className="flex-1 min-w-0 h-[42px] px-3 rounded-[8px] border text-[15px] text-[#111B21] outline-none"
                  style={{ borderColor: "#D1D7DB" }}
                />
                <button
                  disabled={!vName.trim()}
                  onClick={() => add(vName, vHex)}
                  className="px-4 h-[42px] rounded-[8px] text-white text-[14px] font-medium"
                  style={{ background: vName.trim() ? C.accent : "#C9D1D3" }}
                >
                  Add
                </button>
              </div>
              <div className="px-4 pt-[10px] flex items-center gap-[9px]">
                {LABEL_COLOURS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setVHex(c)}
                    className="w-[24px] h-[24px] rounded-full"
                    style={{
                      background: c,
                      boxShadow:
                        c === vHex ? `0 0 0 2px #fff inset, 0 0 0 2.5px ${C.ink}` : "none",
                    }}
                  />
                ))}
              </div>
            </div>
          </>
        )}

        {/* ── Step 3 · options per variant ── */}
        {step === 2 && (
          <div className="bg-white pb-3">
            <SectionLabel>
              {biz.optionLabel} per {biz.variantLabel.toLowerCase()}
            </SectionLabel>
            <div className="px-4 pb-1 text-[12.5px]" style={{ color: C.sub }}>
              Turn off anything you do not stock in that{" "}
              {biz.variantLabel.toLowerCase()}.
            </div>
            {drafts.map((d, i) => (
              <div
                key={d.name}
                className="px-4 py-[12px]"
                style={{ borderTop: `1px solid ${C.divider}` }}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="w-[22px] h-[22px] rounded-full shrink-0"
                    style={{ background: d.hex, boxShadow: "0 0 0 1px rgba(0,0,0,0.12) inset" }}
                  />
                  <span className="flex-1 text-[15px] text-[#111B21]">{d.name}</span>
                  <span
                    className="text-[12px]"
                    style={{ color: d.options.length ? C.sub : C.unpaid }}
                  >
                    {d.options.length} of {optionSet.length}
                  </span>
                </div>
                <div className="flex flex-wrap gap-[8px] mt-[9px]">
                  {optionSet.map((o) => {
                    const on = d.options.includes(o);
                    return (
                      <button
                        key={o}
                        onClick={() =>
                          setDrafts((s) =>
                            s.map((x, k) =>
                              k === i
                                ? {
                                    ...x,
                                    options: on
                                      ? x.options.filter((y) => y !== o)
                                      : [...x.options, o],
                                  }
                                : x
                            )
                          )
                        }
                        className="min-w-[58px] px-[12px] h-[38px] rounded-[8px] border text-[13.5px] font-medium"
                        style={{
                          borderColor: on ? C.accent : "#D1D7DB",
                          borderWidth: on ? 1.5 : 1,
                          background: on ? "#E9F9EF" : "#fff",
                          color: on ? "#1B7F3B" : "#B4BDC2",
                          textDecoration: on ? "none" : "line-through",
                        }}
                      >
                        {o}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="h-3" />
      </div>

      <div
        className="shrink-0 bg-white px-4 pt-[11px] pb-[13px]"
        style={{ borderTop: `1px solid ${C.divider}` }}
      >
        {step === 2 && (
          <div className="flex items-center justify-center gap-[7px] pb-[10px]">
            <Icon n="layers" size={16} style={{ color: C.teal }} />
            <span className="text-[13.5px] font-medium" style={{ color: C.teal }}>
              {drafts.length} {biz.variantPlural} · {photos} photos · 1 product
            </span>
          </div>
        )}
        <div className="flex gap-3">
          {step > 0 && (
            <button
              onClick={() => setStep(step - 1)}
              className="px-6 h-[46px] rounded-[23px] border text-[15px]"
              style={{ borderColor: "#D1D7DB", color: C.sub }}
            >
              Back
            </button>
          )}
          <button
            disabled={!valid}
            onClick={() => (step < 2 ? setStep(step + 1) : save())}
            className="flex-1 h-[46px] rounded-[23px] text-white text-[15.5px] font-medium"
            style={{ background: valid ? C.accent : "#C9D1D3" }}
          >
            {step < 2 ? "Next" : "Save product"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ══ 7 · Catalogue product ══════════════════════════════════════════ */

function Catalogue({
  biz,
  product,
  onBack,
  onSend,
}: {
  biz: Business;
  product: Product;
  onBack: () => void;
  onSend: () => void;
}) {
  const variants = product.variants;
  const optionSet = product.optionSet;

  const [vi, setVi] = useState(0);
  const [shot, setShot] = useState(0);
  const [option, setOption] = useState(variants[0].options[0]);
  const [sc, setSc] = useState(0);
  const rail = useRef<HTMLDivElement>(null);

  const v = variants[Math.min(vi, variants.length - 1)];
  const shots = v.photos ?? SHOTS_PER_VARIANT;
  const fade = Math.min(1, Math.max(0, (sc - 200) / 90));

  const chooseVariant = (i: number) => {
    setVi(i);
    setShot(0);
    rail.current?.scrollTo({ left: 0 });
    setOption(variants[i].options[0]);
  };

  return (
    <div className="flex-1 min-h-0 relative">
      <div
        className="absolute inset-x-0 top-0 z-20 h-[56px] flex items-center pl-1 pr-1 text-white"
        style={{ background: `rgba(7,94,84,${fade})` }}
      >
        <button
          onClick={onBack}
          className="p-2 active:opacity-70 drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]"
        >
          <Icon n="back" size={23} />
        </button>
        <span
          className="flex-1 text-[19px] font-medium pl-2 truncate"
          style={{ opacity: fade > 0.75 ? 1 : 0 }}
        >
          {product.name}
        </span>
        <button className="p-2.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]">
          <Icon n="share" size={20} />
        </button>
        <button className="p-2 drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]">
          <Icon n="more" size={23} />
        </button>
      </div>

      <div
        className="h-full overflow-y-auto wa-scroll pb-[76px]"
        onScroll={(e) => setSc(e.currentTarget.scrollTop)}
      >
        <div className="relative h-[320px] shrink-0">
          <div
            ref={rail}
            className="flex h-full overflow-x-auto wa-scroll wa-snap"
            onScroll={(e) => {
              const i = Math.round(e.currentTarget.scrollLeft / 390);
              if (i !== shot) setShot(i);
            }}
          >
            {Array.from({ length: shots }, (_, i) => (
              <ProductShot
                key={`${v.name}-${i}`}
                hex={v.hex}
                kind={biz.kind}
                shot={i % SHOTS_PER_VARIANT}
                className="w-[390px] h-full shrink-0"
              />
            ))}
          </div>

          <div
            className="absolute inset-x-0 top-0 h-[86px] pointer-events-none"
            style={{
              background: "linear-gradient(to bottom, rgba(0,0,0,0.32), rgba(0,0,0,0))",
              opacity: 1 - fade,
            }}
          />

          <span
            className="absolute top-[68px] right-3 rounded-full px-[9px] py-[3px] text-[12px] text-white"
            style={{ background: "rgba(0,0,0,0.42)" }}
          >
            {shot + 1}/{shots}
          </span>

          <div className="absolute inset-x-0 bottom-[12px] flex justify-center gap-[6px]">
            {Array.from({ length: shots }, (_, i) => (
              <button
                key={i}
                onClick={() => rail.current?.scrollTo({ left: i * 390, behavior: "smooth" })}
                className="rounded-full"
                style={{
                  width: i === shot ? 8 : 7,
                  height: i === shot ? 8 : 7,
                  background: i === shot ? C.header : "rgba(17,27,33,0.22)",
                }}
              />
            ))}
          </div>
        </div>

        <div className="bg-white px-4 pt-[12px] pb-[12px]">
          <div className="text-[19px] font-medium text-[#111B21] leading-[24px]">
            {product.name}
          </div>
          <div className="text-[17px] font-medium mt-[2px]" style={{ color: C.teal }}>
            {inr(product.price)}
          </div>
          <div className="text-[13.5px] leading-[19px] mt-[6px]" style={{ color: C.sub }}>
            {product.desc}
          </div>
          {/* the whole argument for the feature, in one line */}
          <div className="flex items-center gap-[7px] mt-[9px]">
            <Icon n="layers" size={17} style={{ color: C.teal }} />
            <span className="text-[13.5px] font-medium" style={{ color: C.teal }}>
              {variants.length} {biz.variantPlural} · {photoCount(product)} photos · 1
              product
            </span>
            <span className="text-[12px] ml-auto" style={{ color: "#8696A0" }}>
              {product.code}
            </span>
          </div>
        </div>

        <div className="mt-[9px] bg-white pb-[14px]">
          <div className="flex items-center pr-4">
            <div className="flex-1">
              <SectionLabel>{biz.variantLabel}</SectionLabel>
            </div>
            <span className="text-[13.5px] font-medium text-[#111B21]">{v.name}</span>
          </div>
          <div className="flex gap-[15px] px-4 pt-[2px] overflow-x-auto wa-scroll">
            {variants.map((x, i) => (
              <button
                key={x.name}
                onClick={() => chooseVariant(i)}
                className="flex flex-col items-center gap-[7px] shrink-0"
              >
                <span
                  className="w-[42px] h-[42px] rounded-full block"
                  style={{
                    background: x.hex,
                    boxShadow:
                      i === vi
                        ? `0 0 0 2.5px #fff inset, 0 0 0 2.5px ${C.accent}`
                        : "0 0 0 1px rgba(0,0,0,0.12) inset",
                  }}
                />
                <span
                  className="text-[11.5px] whitespace-nowrap"
                  style={{
                    color: i === vi ? "#111B21" : C.sub,
                    fontWeight: i === vi ? 500 : 400,
                  }}
                >
                  {x.name}
                </span>
              </button>
            ))}
          </div>
          <div className="px-4 pt-[10px] text-[12.5px]" style={{ color: C.sub }}>
            Each {biz.variantLabel.toLowerCase()} keeps its own photos and its own{" "}
            {biz.optionLabel.toLowerCase()} options.
          </div>
        </div>

        <div className="mt-[9px] bg-white pb-[16px]">
          <div className="flex items-center pr-4">
            <div className="flex-1">
              <SectionLabel>{biz.optionLabel}</SectionLabel>
            </div>
            <span className="text-[13px] font-medium" style={{ color: C.teal }}>
              Edit options
            </span>
          </div>
          <div className="flex flex-wrap gap-[10px] px-4 pt-[2px]">
            {optionSet.map((o) => {
              const out = !v.options.includes(o);
              const on = o === option && !out;
              return (
                <button
                  key={o}
                  disabled={out}
                  onClick={() => setOption(o)}
                  className="min-w-[70px] px-[14px] h-[50px] rounded-[8px] flex items-center justify-center border text-[15px] font-medium"
                  style={{
                    borderColor: on ? C.accent : out ? "#E4E7E9" : "#D1D7DB",
                    background: on ? "#E9F9EF" : out ? "#F4F6F7" : "#fff",
                    color: out ? "#B4BDC2" : "#111B21",
                    borderWidth: on ? 1.5 : 1,
                    textDecoration: out ? "line-through" : "none",
                  }}
                >
                  {o}
                </button>
              );
            })}
          </div>
          <div className="px-4 pt-[12px] text-[12.5px]" style={{ color: C.sub }}>
            {v.name} · available in {v.options.join(", ")}
          </div>
        </div>

        <div className="h-[9px]" />
      </div>

      <div
        className="absolute inset-x-0 bottom-0 bg-white px-4 py-[13px] flex items-center gap-3"
        style={{ borderTop: `1px solid ${C.divider}` }}
      >
        <button
          onClick={onSend}
          className="flex-1 h-[46px] rounded-[23px] text-white text-[15.5px] font-medium shadow-[0_2px_6px_rgba(0,0,0,0.15)]"
          style={{ background: C.accent }}
        >
          Send to customer
        </button>
        <button
          className="w-[46px] h-[46px] rounded-full border flex items-center justify-center"
          style={{ borderColor: "#D1D7DB", color: C.teal }}
        >
          <Icon n="edit" size={20} />
        </button>
      </div>
    </div>
  );
}

/* ══ 7 · Search ═════════════════════════════════════════════════════ */

function Search({
  biz,
  fields,
  detailsOf,
  query,
  setQuery,
  onBack,
  onOpen,
}: {
  biz: Business;
  fields: FieldDef[];
  detailsOf: (c: Customer) => Record<string, string>;
  query: string;
  setQuery: (q: string) => void;
  onBack: () => void;
  onOpen: (id: string) => void;
}) {
  const q = query.trim().toLowerCase();

  // Six customers — cheap enough to filter on every keystroke.
  const results = q
    ? biz.customers
        .map((c) => ({
          customer: c,
          hits: hitsFor(c, fields, detailsOf(c)).filter((h) =>
            h.match.toLowerCase().includes(q)
          ),
        }))
        .filter((r) => r.hits.length > 0 || r.customer.name.toLowerCase().includes(q))
    : [];

  const totalHits = results.reduce((a, r) => a + Math.max(r.hits.length, 1), 0);

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-white">
      <div
        className="h-[56px] shrink-0 flex items-center text-white pl-1 pr-2"
        style={{ background: C.header }}
      >
        <button onClick={onBack} className="p-2 active:opacity-70">
          <Icon n="back" size={23} />
        </button>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search…"
          autoComplete="off"
          className="flex-1 min-w-0 ml-2 bg-transparent text-[17.5px] text-white placeholder-white/60 outline-none"
        />
        {query && (
          <button onClick={() => setQuery("")} className="p-2 active:opacity-70">
            <Icon n="close" size={21} />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto wa-scroll">
        {q && (
          <div
            className="px-4 py-[9px] flex items-baseline gap-2"
            style={{ background: C.panel }}
          >
            <span
              className="text-[12.5px] font-medium tracking-[0.6px] uppercase"
              style={{ color: C.teal }}
            >
              Results
            </span>
            <span className="text-[12px]" style={{ color: C.sub }}>
              {results.length} {results.length === 1 ? "customer" : "customers"} ·{" "}
              {totalHits} {totalHits === 1 ? "match" : "matches"}
            </span>
          </div>
        )}

        {q && results.length === 0 && (
          <div className="px-4 py-8 text-center text-[14px]" style={{ color: C.muted }}>
            No customer matches “{query}”.
          </div>
        )}

        {results.map((r, i) => {
          const hit = r.hits[0];
          return (
            <button
              key={r.customer.id}
              onClick={() => onOpen(r.customer.id)}
              className="w-full flex items-center pl-4 text-left active:bg-[#F5F6F6]"
            >
              <Avatar name={r.customer.name} tint={r.customer.tint} size={46} />
              <div
                className="flex-1 min-w-0 ml-[13px] pr-4 py-[11px]"
                style={{
                  borderBottom:
                    i === results.length - 1 ? "none" : `1px solid ${C.divider}`,
                }}
              >
                <div className="flex items-baseline gap-2">
                  <span className="flex-1 truncate text-[16px] text-[#111B21]">
                    <Highlight text={r.customer.name} q={query.trim()} />
                  </span>
                  {r.hits.length > 1 && (
                    <span className="text-[11.5px] shrink-0" style={{ color: C.sub }}>
                      +{r.hits.length - 1} more
                    </span>
                  )}
                </div>
                {hit && (
                  <div className="flex items-baseline gap-2 mt-[3px]">
                    <span className="flex-1 truncate text-[13.5px]" style={{ color: C.sub }}>
                      {/* the price on the right already says "order" */}
                      {hit.price === undefined && (
                        <span style={{ color: C.muted }}>{hit.label}: </span>
                      )}
                      <Highlight text={hit.display} q={query.trim()} />
                    </span>
                    {hit.price !== undefined && (
                      <span className="text-[14px] font-medium text-[#111B21] shrink-0">
                        {inr(hit.price)}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </button>
          );
        })}

        <div
          className="px-4 py-[13px] mt-[9px]"
          style={{ borderTop: `1px solid ${C.divider}` }}
        >
          <div className="text-[13px] mb-[9px]" style={{ color: C.sub }}>
            Also try:
          </div>
          <div className="flex items-center gap-[7px] flex-wrap">
            {biz.searchHints.map((h) => (
              <button
                key={h}
                onClick={() => setQuery(h)}
                className="text-[13px] px-[10px] py-[5px] rounded-[14px] border whitespace-nowrap active:opacity-70"
                style={{ borderColor: "#D1D7DB", color: C.teal, background: "#F7F8F8" }}
              >
                {h}
              </button>
            ))}
          </div>
        </div>

        <div className="px-4 pb-6 text-[12.5px] leading-[18px]" style={{ color: "#8696A0" }}>
          Search reads the metadata on every contact —{" "}
          {biz.fields.map((f) => f.label.toLowerCase()).join(", ")}, order stage and
          payment.
        </div>
      </div>
    </div>
  );
}

/* ══ Reviewer jump nav (not part of the app) ════════════════════════ */

function ScreenNav({
  current,
  open,
  setOpen,
  jump,
}: {
  current: Screen;
  open: boolean;
  setOpen: (v: boolean) => void;
  jump: (s: Screen) => void;
}) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="w-[248px] rounded-[14px] bg-[#1c2126] text-white py-2 shadow-[0_12px_36px_rgba(0,0,0,0.35)]">
          <div className="px-4 pt-2 pb-2 text-[11px] uppercase tracking-[1px] text-white/45">
            Jump to screen
          </div>
          {SCREENS.map((s, i) => {
            const on = s.id === current;
            return (
              <button
                key={s.id}
                onClick={() => jump(s.id)}
                className="w-full flex items-center gap-3 px-4 py-[9px] text-left hover:bg-white/[0.07]"
              >
                <span
                  className="w-[20px] h-[20px] rounded-full text-[11px] flex items-center justify-center shrink-0"
                  style={{
                    background: on ? C.accent : "rgba(255,255,255,0.12)",
                    color: on ? "#08281a" : "rgba(255,255,255,0.65)",
                    fontWeight: on ? 700 : 400,
                  }}
                >
                  {i + 1}
                </span>
                <span
                  className="text-[13.5px]"
                  style={{ color: on ? "#fff" : "rgba(255,255,255,0.78)" }}
                >
                  {s.label}
                </span>
              </button>
            );
          })}
        </div>
      )}
      <button
        onClick={() => setOpen(!open)}
        className="h-12 px-4 rounded-full bg-[#1c2126] text-white text-[13px] font-medium shadow-[0_8px_22px_rgba(0,0,0,0.3)] flex items-center gap-2"
      >
        <Icon n={open ? "close" : "grid"} size={17} />
        Screens
      </button>
    </div>
  );
}
