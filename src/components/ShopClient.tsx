'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { startPayment } from '@/lib/pay-client';

interface CatalogProduct {
  id: string;
  name: string;
  price: number;
  sizes: string[];
  desc: string;
  image: string;
  back: string;
  images: string[];
  inStock: boolean;
  low: boolean;
}

interface CartItem {
  id: string;
  size: string;
  q: number;
  name: string;
  price: number;
}

const KEY = 'probeCart';
const MAX_Q = 10;
const COLORS: Record<string, string> = {
  olive: '#2b3a14',
  maroon: '#4f1a22',
  black: '#111111',
  white: '#f2f2f2',
  navy: '#14204f',
  grey: '#8a8f9c',
  gray: '#8a8f9c',
  green: '#1f5a34',
  red: '#a8232b',
  blue: '#2f4fd0',
  beige: '#d8c7a3',
  cream: '#efe4c8',
  charcoal: '#36393f',
  burgundy: '#5a1428',
  wine: '#5a1a2e',
  brown: '#5b3a29',
  purple: '#5b3a8f',
  pink: '#e58bb0',
  yellow: '#e8c230',
  orange: '#e0752b',
  teal: '#1f7a7a',
  silver: '#c5c8d0',
};
const COLOR_RE = new RegExp(`\\b(${Object.keys(COLORS).join('|')})\\b`, 'i');
const money = (n: number) => '₹' + Number(n).toLocaleString('en-IN');

function viewsOf(p: CatalogProduct) {
  if (Array.isArray(p.images) && p.images.length) {
    const names = ['Front', 'Back', 'Side', 'Detail'];
    return p.images.map((src, i) => ({ label: names[i] || `View ${i + 1}`, src }));
  }
  return [
    { label: 'Front', src: p.image || '' },
    { label: 'Back', src: p.back || '' },
  ];
}

export function ShopClient() {
  const { data: session } = useSession();
  const router = useRouter();
  const [catalog, setCatalog] = useState<CatalogProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadErr, setLoadErr] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [sel, setSel] = useState<Record<string, { id: string; size: string; view: number }>>({});
  const [msg, setMsg] = useState<{ text: string; bad: boolean }>({ text: '', bad: false });
  const [addedBtn, setAddedBtn] = useState<string | null>(null);
  const [chkOpen, setChkOpen] = useState(false);
  const [chkForm, setChkForm] = useState({ n: '', p: '', agree: false });
  const [placing, setPlacing] = useState(false);
  const [res, setRes] = useState<{ id: string; total: number; txt: string; showPay: boolean } | null>(null);
  const [paying, setPaying] = useState(false);

  const saveCart = (next: CartItem[]) => {
    setCart(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    window.dispatchEvent(new Event('probecart'));
  };

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (Array.isArray(raw)) {
        setCart(
          raw
            .filter((i) => i && i.id && Number(i.q) > 0)
            .map((i) => ({
              id: String(i.id),
              size: String(i.size || ''),
              q: Math.min(MAX_Q, Math.floor(Number(i.q)) || 1),
              name: String(i.name || ''),
              price: Number(i.price) || 0,
            }))
        );
      }
    } catch {
      setCart([]);
    }
  }, []);

  const loadCatalog = async (quiet = false) => {
    if (!quiet) {
      setLoading(true);
      setLoadErr(false);
    }
    try {
      const r = await fetch('/api/catalog', { cache: 'no-store' });
      const j = await r.json();
      if (!j.ok) throw new Error();
      setCatalog(j.products || []);
      setLoadErr(false);
    } catch {
      if (!quiet) setLoadErr(true);
    } finally {
      if (!quiet) setLoading(false);
    }
  };

  useEffect(() => {
    loadCatalog();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (session?.user?.name && !chkForm.n) {
      setChkForm((f) => ({ ...f, n: session.user.name || '' }));
    }
  }, [session?.user?.name, chkForm.n]);

  // Build colour-variant groups
  const groupMap = new Map<string, { key: string; title: string; v: { p: CatalogProduct; color: string }[] }>();
  catalog.forEach((p) => {
    const m = p.name.match(COLOR_RE);
    const key = m ? 'g:' + p.name.replace(COLOR_RE, '').replace(/\s+/g, ' ').trim().toLowerCase() : 'p:' + p.id;
    const title = m ? p.name.replace(COLOR_RE, '').replace(/\s+/g, ' ').trim() : p.name;
    if (!groupMap.has(key)) groupMap.set(key, { key, title, v: [] });
    groupMap.get(key)!.v.push({ p, color: m ? m[1].toLowerCase() : '' });
  });
  const groups = [...groupMap.values()];

  const addToCart = (p: CatalogProduct, size: string): boolean => {
    const next = [...cart];
    const ex = next.find((i) => i.id === p.id && i.size === size);
    if (ex) {
      if (ex.q >= MAX_Q) {
        setMsg({ text: `You can order up to ${MAX_Q} of the same item.`, bad: true });
        return false;
      }
      ex.q++;
    } else {
      next.push({ id: p.id, size, q: 1, name: p.name, price: p.price });
    }
    saveCart(next);
    setMsg({ text: `${p.name}${size ? ` (${size})` : ''} added to your cart.`, bad: false });
    return true;
  };

  const payOrder = async (id: string, total: number) => {
    setPaying(true);
    try {
      await startPayment('ord', id);
      setRes({
        id,
        total,
        txt: 'Payment received. Collect your order at the PROBE desk and show this order ID.',
        showPay: false,
      });
    } catch (e: unknown) {
      const err = e as Error & { cancelled?: boolean };
      setRes({
        id,
        total,
        txt: err.cancelled
          ? 'Payment not completed. Your order is reserved. Pay when you are ready.'
          : err.message || 'Payment failed. Please try again.',
        showPay: true,
      });
    }
    setPaying(false);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cart.length) return;
    if (!session?.user) {
      router.push('/login?next=%2Fshop');
      return;
    }
    const phone = chkForm.p.replace(/[\s-]/g, '');
    if (!/^\+?[0-9]{10,14}$/.test(phone)) {
      setMsg({ text: 'Please enter a valid phone number.', bad: true });
      return;
    }
    setPlacing(true);
    setMsg({ text: '', bad: false });
    setRes(null);
    try {
      const r = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          n: chkForm.n.replace(/\s+/g, ' ').trim(),
          p: phone,
          items: cart.map((i) => ({ id: i.id, size: i.size, q: i.q })),
        }),
      });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error || 'Could not place your order. Please try again.');
      setRes({
        id: j.id,
        total: j.total,
        txt: 'Your order is reserved. Complete the payment to confirm it.',
        showPay: true,
      });
      setChkOpen(false);
      saveCart([]);
      loadCatalog(true);
      payOrder(j.id, j.total);
    } catch (err: unknown) {
      setMsg({ text: (err as Error).message || 'Network error. Please try again.', bad: true });
      loadCatalog(true);
    }
    setPlacing(false);
  };

  const totalQty = cart.reduce((s, i) => s + i.q, 0);
  const totalPrice = cart.reduce((s, i) => s + i.price * i.q, 0);

  return (
    <>
      <h1 className="sr">Shop</h1>
      <section className="pg shop-pg">
        <div className="wrap">
          <header className="shop-head">
            <h2 className="rv">Shop</h2>
            <p className="sub rv">Official PROBE 2027 merchandise, collected at the PROBE desk during the event.</p>
          </header>

          <ol className="steps rv" aria-label="How it works">
            <li>
              <i>1</i>
              <b>Choose</b>
              <span>Pick your items and sizes</span>
            </li>
            <li>
              <i>2</i>
              <b>Order</b>
              <span>Place your order while signed in</span>
            </li>
            <li>
              <i>3</i>
              <b>Collect</b>
              <span>Pick it up at the PROBE desk</span>
            </li>
          </ol>

          <div className="shop-lay">
            <div id="items" className="shop-grid" aria-live="polite">
              {loading ? (
                <>
                  <div className="sk" aria-hidden="true" />
                  <div className="sk" aria-hidden="true" />
                  <p className="sr">Loading…</p>
                </>
              ) : loadErr ? (
                <div className="shop-err">
                  <p>We couldn’t load the shop right now.</p>
                  <button className="btn ghost sm" type="button" onClick={() => loadCatalog()}>
                    Try again
                  </button>
                </div>
              ) : !groups.length ? (
                <p className="shop-empty">No items are available right now. Please check back soon.</p>
              ) : (
                groups.map((g) => {
                  const st = sel[g.key] || { id: '', size: '', view: 0 };
                  const cur = g.v.find((x) => x.p.id === st.id) || g.v.find((x) => x.p.inStock) || g.v[0];
                  const p = cur.p;
                  const size = p.sizes.includes(st.size) ? st.size : p.sizes[0] || '';
                  const vs = viewsOf(p);
                  const viewIdx = Math.min(st.view || 0, vs.length - 1);
                  const activeView = vs[viewIdx];
                  const multi = g.v.length > 1;

                  return (
                    <article key={g.key} className="az-card" data-g={g.key}>
                      <div className="az-gal">
                        <div className="az-thumbs" role="radiogroup" aria-label="Product views">
                          {vs.map((v, i) => (
                            <button
                              key={i}
                              type="button"
                              role="radio"
                              className={`az-th${v.src ? '' : ' empty'}`}
                              aria-checked={i === viewIdx}
                              aria-label={`${v.label} view`}
                              onClick={() => setSel((s) => ({ ...s, [g.key]: { id: p.id, size, view: i } }))}
                              onMouseEnter={() => setSel((s) => ({ ...s, [g.key]: { id: p.id, size, view: i } }))}
                            >
                              {v.src && <img src={v.src} alt="" loading="lazy" />}
                              <span>{v.label}</span>
                            </button>
                          ))}
                        </div>
                        <div className="az-main">
                          {activeView.src ? (
                            <img src={activeView.src} alt={`${p.name} · ${activeView.label} view`} />
                          ) : (
                            <div className="az-ph">
                              {activeView.label} view
                              <br />
                              coming soon
                            </div>
                          )}
                          {!p.inStock ? (
                            <span className="az-flag out">Sold out</span>
                          ) : p.low ? (
                            <span className="az-flag">Only a few left</span>
                          ) : null}
                        </div>
                      </div>
                      <div className="az-info">
                        <h3 className="az-title">{g.title}</h3>
                        <p className="az-brand">Official PROBE 2027 merchandise</p>
                        <div className="az-price">
                          <sup>₹</sup>
                          <b>{Number(p.price).toLocaleString('en-IN')}</b>
                        </div>
                        <p className="az-tax">Inclusive of all taxes</p>
                        <p className="az-deliv">
                          <b>No delivery fee.</b> Collect at the PROBE desk during the event.
                        </p>
                        <span className={`az-stock${!p.inStock ? ' out' : p.low ? ' low' : ''}`}>
                          {!p.inStock ? 'Currently unavailable' : p.low ? 'Only a few left' : 'In stock'}
                        </span>
                        {p.desc && <p className="az-desc">{p.desc}</p>}
                        {multi && (
                          <>
                            <div className="az-lbl">
                              Colour: <b>{cur.color}</b>
                            </div>
                            <div className="az-sw" role="radiogroup" aria-label="Colour">
                              {g.v.map((x) => (
                                <button
                                  key={x.p.id}
                                  type="button"
                                  role="radio"
                                  aria-checked={x.p.id === p.id}
                                  aria-label={x.color}
                                  title={x.color}
                                  className={x.p.inStock ? '' : 'oos'}
                                  style={{ '--c': COLORS[x.color] || '#667' } as React.CSSProperties}
                                  onClick={() => setSel((s) => ({ ...s, [g.key]: { id: x.p.id, size, view: 0 } }))}
                                />
                              ))}
                            </div>
                          </>
                        )}
                        {p.sizes.length > 0 && (
                          <>
                            <div className="az-lbl">
                              Size: <b>{size}</b>
                            </div>
                            <div className="az-sizes" role="radiogroup" aria-label="Size">
                              {p.sizes.map((s) => (
                                <button
                                  key={s}
                                  type="button"
                                  role="radio"
                                  aria-checked={s === size}
                                  onClick={() => setSel((prev) => ({ ...prev, [g.key]: { id: p.id, size: s, view: viewIdx } }))}
                                >
                                  {s}
                                </button>
                              ))}
                            </div>
                          </>
                        )}
                        <div className="az-btns">
                          <button
                            className="az-add"
                            type="button"
                            disabled={!p.inStock}
                            onClick={() => {
                              if (addToCart(p, size)) {
                                setAddedBtn(g.key);
                                setTimeout(() => setAddedBtn((k) => (k === g.key ? null : k)), 1200);
                              }
                            }}
                          >
                            {!p.inStock ? 'Sold out' : addedBtn === g.key ? 'Added ✓' : 'Add to cart'}
                          </button>
                          <button
                            className="az-buy"
                            type="button"
                            disabled={!p.inStock}
                            onClick={() => {
                              if (!addToCart(p, size)) return;
                              if (!session?.user) {
                                router.push('/login?next=%2Fshop');
                                return;
                              }
                              setChkOpen(true);
                              document.getElementById('cart')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }}
                          >
                            Buy now
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>

            <aside className="cart" id="cart" aria-label="Your cart">
              <div className="cart-h">
                <h3>Your cart</h3>
                <span className="cart-n" id="cartCount" hidden={!totalQty}>
                  {totalQty}
                </span>
              </div>
              <div id="cartList">
                {cart.map((item, k) => (
                  <div key={`${item.id}-${item.size}`} className="cart-r">
                    <div>
                      <b>{item.name}</b>
                      {item.size && <small>Size: {item.size}</small>}
                      <small>
                        {money(item.price)} × {item.q}
                      </small>
                    </div>
                    <div className="cart-q">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => {
                          const next = [...cart];
                          next[k].q -= 1;
                          if (next[k].q < 1) next.splice(k, 1);
                          saveCart(next);
                        }}
                      >
                        −
                      </button>
                      <span>{item.q}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => {
                          const next = [...cart];
                          next[k].q = Math.min(MAX_Q, next[k].q + 1);
                          saveCart(next);
                        }}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => {
                          const next = [...cart];
                          next.splice(k, 1);
                          saveCart(next);
                        }}
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="cart-t">
                <span>Total</span>
                <b id="cartTot">{money(totalPrice)}</b>
              </div>
              <button
                className="btn"
                id="chkBtn"
                type="button"
                disabled={!totalQty}
                onClick={() => {
                  if (!session?.user) {
                    router.push('/login?next=%2Fshop');
                    return;
                  }
                  setChkOpen((o) => !o);
                }}
              >
                {session?.user ? 'Checkout' : 'Sign in to checkout'}
              </button>

              {chkOpen && totalQty > 0 && session?.user && (
                <form id="chk" onSubmit={handleCheckout}>
                  <label>
                    Full name
                    <input
                      name="n"
                      required
                      minLength={2}
                      maxLength={60}
                      value={chkForm.n}
                      onChange={(e) => setChkForm({ ...chkForm, n: e.target.value })}
                    />
                  </label>
                  <label>
                    Phone
                    <input
                      name="p"
                      type="tel"
                      required
                      maxLength={15}
                      pattern="[0-9+ ]{10,15}"
                      value={chkForm.p}
                      onChange={(e) => setChkForm({ ...chkForm, p: e.target.value })}
                    />
                  </label>
                  <label className="chk">
                    <input
                      type="checkbox"
                      required
                      checked={chkForm.agree}
                      onChange={(e) => setChkForm({ ...chkForm, agree: e.target.checked })}
                    />{' '}
                    I will collect this order at the PROBE desk.
                  </label>
                  <button className="btn" type="submit" disabled={placing}>
                    {placing ? 'Placing order…' : 'Place order'}
                  </button>
                </form>
              )}

              {res && (
                <div id="res" className="pay">
                  <strong>
                    Order {res.id} · {money(res.total)}
                  </strong>
                  <p>{res.txt}</p>
                  {res.showPay && (
                    <button
                      className="btn"
                      type="button"
                      disabled={paying}
                      onClick={() => payOrder(res.id, res.total)}
                    >
                      {paying ? 'Processing...' : `Pay ${money(res.total)} now`}
                    </button>
                  )}
                </div>
              )}

              <p id="shopMsg" className={msg.bad ? 'bad' : ''} role="status">
                {msg.text}
              </p>
              <p className="cart-note">You need to be signed in to place an order.</p>
            </aside>
          </div>
        </div>
      </section>

      <a className="cart-bar" id="cartBar" href="#cart" hidden={!totalQty}>
        <span id="barN">
          {totalQty} {totalQty === 1 ? 'item' : 'items'}
        </span>
        <span>
          View cart · <b id="barT">{money(totalPrice)}</b>
        </span>
      </a>
    </>
  );
}
