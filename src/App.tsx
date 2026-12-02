import { useEffect, useMemo, useState } from 'react'
import { ArrowDown, ArrowRight, Check, Clock3, Crosshair, Heart, MapPin, Minus, Moon, Plus, Search, Settings2, ShoppingBag, Sun, Trash2, X } from 'lucide-react'
import { categories, getCatalog, money, type Product } from './catalog'

type ShopSettings = { name: string; phone: string; subtitle: string }
type Cart = Record<string, number>
const settingsKey = 'menu-demo-settings-v1'
const defaultSettings: ShopSettings = { name: 'La Esquina', phone: '', subtitle: 'ANTOJITOS MEXICANOS · HECHO CON CARIÑO' }
const delivery = { radiusKm: 5, nearbyFee: 25, outsideFee: 55, eta: '30–45 min' }
const storeLocation = { latitude: 19.419, longitude: -99.16 }

export default function App() {
  const [products, setProducts] = useState<Product[]>([])
  const [category, setCategory] = useState('Todo')
  const [cart, setCart] = useState<Cart>({})
  const [settings, setSettings] = useState<ShopSettings>(() => {
    try { return { ...defaultSettings, ...JSON.parse(localStorage.getItem(settingsKey) || '{}') } } catch { return defaultSettings }
  })
  const [modal, setModal] = useState<'checkout' | 'settings' | null>(null)
  const [query, setQuery] = useState('')
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('menu-demo-dark') === 'true')
  const [name, setName] = useState('')
  const [fulfillment, setFulfillment] = useState<'pickup' | 'delivery' | 'table'>('delivery')
  const [address, setAddress] = useState('')
  const [deliveryZone, setDeliveryZone] = useState<'inside' | 'outside' | 'unknown'>('unknown')
  const [tableNumber, setTableNumber] = useState('1')
  const [payment, setPayment] = useState<'cash' | 'transfer'>('cash')
  const [cashType, setCashType] = useState<'exact' | 'change'>('exact')
  const [note, setNote] = useState('')
  const [cashChange, setCashChange] = useState('')

  useEffect(() => { getCatalog().then(setProducts) }, [])
  useEffect(() => { localStorage.setItem(settingsKey, JSON.stringify(settings)); document.title = `${settings.name} — Menú` }, [settings])
  useEffect(() => { localStorage.setItem('menu-demo-dark', String(darkMode)) }, [darkMode])

  const filtered = useMemo(() => products.filter(p => (category === 'Todo' || (category === 'Favoritos' ? p.tag === 'Favorito' : p.category === category)) && `${p.name} ${p.description}`.toLowerCase().includes(query.toLowerCase())), [products, category, query])
  const count = Object.values(cart).reduce((sum, amount) => sum + amount, 0)
  const subtotal = products.reduce((sum, p) => sum + p.price * (cart[p.id] || 0), 0)
  const deliveryFee = fulfillment === 'delivery' ? deliveryZone === 'outside' ? delivery.outsideFee : deliveryZone === 'inside' ? delivery.nearbyFee : 0 : 0
  const total = subtotal + deliveryFee
  const updateQty = (id: string, delta: number) => setCart(current => {
    const next = { ...current, [id]: Math.max(0, (current[id] || 0) + delta) }
    if (!next[id]) delete next[id]
    return next
  })
  const saveSettings = (next: ShopSettings) => { setSettings(next); setModal(null) }
  const distanceKm = (lat: number, lng: number) => {
    const radians = (degrees: number) => degrees * Math.PI / 180
    const dLat = radians(lat - storeLocation.latitude)
    const dLng = radians(lng - storeLocation.longitude)
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(radians(storeLocation.latitude)) * Math.cos(radians(lat)) * Math.sin(dLng / 2) ** 2
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  }
  const useLocation = () => {
    if (!navigator.geolocation) { alert('Este navegador no puede compartir la ubicación. Escribe la dirección.'); return }
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      const distance = distanceKm(coords.latitude, coords.longitude)
      setAddress(`https://maps.google.com/?q=${coords.latitude},${coords.longitude}`)
      setDeliveryZone(distance <= delivery.radiusKm ? 'inside' : 'outside')
    }, () => alert('No se pudo obtener tu ubicación. Puedes escribir la dirección.'), { enableHighAccuracy: true, timeout: 10000 })
  }
  const sendOrder = () => {
    if (!settings.phone.replace(/\D/g, '')) { setModal('settings'); return }
    if (!name.trim() || (fulfillment === 'delivery' && !address.trim())) return
    const lines = products.filter(p => cart[p.id]).map(p => `• ${cart[p.id]} × ${p.name} — ${money(p.price * cart[p.id])}`)
    const fulfillmentText = fulfillment === 'delivery' ? `Envío a domicilio${address ? `\nDirección/ubicación: ${address}` : ''}\nCobertura: ${deliveryZone === 'outside' ? `fuera de ${delivery.radiusKm} km (envío ${money(delivery.outsideFee)})` : deliveryZone === 'inside' ? `dentro de ${delivery.radiusKm} km (envío ${money(delivery.nearbyFee)})` : `dirección por confirmar (radio ${delivery.radiusKm} km)`}\nTiempo estimado: ${delivery.eta}` : fulfillment === 'table' ? `En mesa: ${tableNumber}` : 'Paso a recoger'
    const paymentText = payment === 'cash' ? cashType === 'change' ? `Efectivo, necesito cambio de ${cashChange || 'indicar cantidad'}` : 'Efectivo, llevo pago exacto' : 'Transferencia (favor de compartir los datos para pagar)'
    const message = [`¡Hola! Quisiera hacer este pedido:`, `Mi nombre: ${name.trim()}`, '', ...lines, '', `Subtotal: ${money(subtotal)}`, ...(fulfillment === 'delivery' ? [`Envío: ${deliveryZone === 'unknown' ? 'por confirmar' : money(deliveryFee)}`] : []), `Total estimado: ${money(total)}`, fulfillmentText, `Pago: ${paymentText}`, note.trim() ? `Nota: ${note.trim()}` : ''].filter(Boolean).join('\n')
    window.open(`https://wa.me/${settings.phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer')
  }

  return <main className={`page-shell ${darkMode ? 'theme-dark' : ''}`}>
    <header className="topbar">
      <a className="brand" href="#top" aria-label="Inicio"><span className="brand-mark">e.</span><span className="brand-name">menú<span className="brand-dot">.</span></span></a>
      <div className="top-actions">
        <button className="icon-button theme-toggle" onClick={() => setDarkMode(v => !v)} aria-label={darkMode ? 'Activar modo claro' : 'Activar modo oscuro'}>{darkMode ? <Sun size={18}/> : <Moon size={18}/>}</button>
        <button className="config-button" onClick={() => setModal('settings')}><Settings2 size={16}/><span>Configurar demo</span></button>
        <button className="cart-top" onClick={() => count && setModal('checkout')}><ShoppingBag size={17}/><span>Mi pedido</span><b>{count}</b></button>
      </div>
    </header>

    <section className="hero" id="top">
      <div className="hero-photo" />
      <div className="hero-shade" />
      <div className="hero-copy">
        <div className="eyebrow"><span className="live-dot"/> ABIERTO HOY <span className="eyebrow-sep">·</span> 1:00 PM — 10:00 PM</div>
        <h1>{settings.name}<span className="hero-period">.</span></h1>
        <p>Antojitos que saben a casa.<br/>Hechos al momento, para compartir.</p>
        <div className="hero-meta"><span><MapPin size={15}/> Colonia Roma, CDMX</span><i/><span><Clock3 size={15}/> {delivery.eta}</span></div>
      </div>
      <div className="hero-tag">{settings.subtitle}</div>
      <a className="scroll-cue" href="#menu">DESCUBRE EL MENÚ <ArrowDown size={14}/></a>
    </section>

    <section className="menu-section" id="menu">
      <div className="section-heading"><div><span className="kicker">LO BUENO EMPIEZA AQUÍ</span><h2>Menú <em>de hoy</em></h2></div><div className="order-note"><span className="order-note-dot"/> Todo se prepara al momento</div></div>
      <div className="search-field"><Search size={17}/><input placeholder="Buscar en el menú" value={query} onChange={e => setQuery(e.target.value)}/>{query && <button onClick={() => setQuery('')} aria-label="Limpiar búsqueda"><X size={16}/></button>}</div>
      <div className="category-row">{categories.map((c, i) => <button key={c} className={`category-pill ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>{c === 'Favoritos' && <Heart size={14} fill={category === c ? 'currentColor' : 'none'}/>} {c}{i === 0 && <span className="category-count">0{products.length}</span>}</button>)}</div>
      <div className="product-grid">{filtered.map((product, index) => <article className="product-card" key={product.id} style={{ animationDelay: `${index * 55}ms` }}>
        <div className="product-image-wrap"><img src={product.image} alt={product.name} loading="lazy"/><button className={`favorite-button ${product.tag === 'Favorito' ? 'is-favorite' : ''}`} aria-label="Favorito"><Heart size={16} fill={product.tag === 'Favorito' ? 'currentColor' : 'none'}/></button>{product.tag && product.tag !== 'Favorito' && <span className="product-tag">{product.tag}</span>}{cart[product.id] > 0 && <span className="in-cart">{cart[product.id]} en tu pedido</span>}</div>
        <div className="product-info"><div className="product-title-line"><h3>{product.name}</h3><span className="product-price">{money(product.price)}</span></div><p>{product.description}</p><button className={`add-button ${cart[product.id] ? 'added' : ''}`} onClick={() => updateQty(product.id, 1)}>{cart[product.id] ? <><Check size={15}/> Agregado <span className="add-qty">{cart[product.id]}</span></> : <><Plus size={16}/> Agregar al pedido</>}</button></div>
      </article>)}</div>
      {!filtered.length && <div className="empty-state">No encontramos eso. Prueba con otro antojo.</div>}
      <div className="menu-footer"><span>BUEN PROVECHO</span><span className="footer-spark">✳</span><span>HECHO CON CARIÑO, EN LA ESQUINA</span></div>
    </section>

    <footer className="site-footer"><span>Un buen antojo siempre encuentra su camino.</span><span>{settings.name} © 2026</span></footer>

    {count > 0 && <button className="floating-cart" onClick={() => setModal('checkout')}><span className="floating-count">{count}</span><span>Ver mi pedido</span><span className="floating-total">{money(total)} <ArrowRight size={16}/></span></button>}

    {modal === 'checkout' && <div className="overlay" onMouseDown={e => e.target === e.currentTarget && setModal(null)}><section className="sheet checkout-sheet" aria-label="Finalizar pedido"><div className="sheet-handle"/><div className="sheet-head"><div><span className="kicker">CASI LO TENEMOS</span><h2>Tu pedido<span className="hero-period">.</span></h2></div><button className="close-button" onClick={() => setModal(null)}><X size={19}/></button></div>
      <div className="order-items">{products.filter(p => cart[p.id]).map(p => <div className="order-line" key={p.id}><div className="order-item-name"><span className="order-qty">{cart[p.id]}×</span><div><b>{p.name}</b><small>{money(p.price)} c/u</small></div></div><div className="line-controls"><button onClick={() => updateQty(p.id, -1)}><Minus size={13}/></button><span>{cart[p.id]}</span><button onClick={() => updateQty(p.id, 1)}><Plus size={13}/></button><b>{money(p.price * cart[p.id])}</b><button className="remove-button" onClick={() => setCart(c => {const n={...c};delete n[p.id];return n})}><Trash2 size={14}/></button></div></div>)}</div>
      <div className="total-breakdown"><div><span>Subtotal</span><b>{money(subtotal)}</b></div>{fulfillment === 'delivery' && <div><span>Envío {deliveryZone === 'inside' ? `(radio ${delivery.radiusKm} km)` : deliveryZone === 'outside' ? `(fuera del radio +$${delivery.outsideFee - delivery.nearbyFee})` : '(por confirmar)'}</span><b>{deliveryZone === 'unknown' ? 'Por confirmar' : money(deliveryFee)}</b></div>}<div className="total-row"><span>Total estimado</span><b>{money(total)}</b></div></div>
      <div className="form-grid"><label className="form-label">¿Cómo te llamas?<input value={name} onChange={e => setName(e.target.value)} placeholder="Tu nombre" autoComplete="name"/></label>
        <fieldset className="choice-field"><legend>¿Cómo lo recibes?</legend><div className="choice-row">{([['delivery','A domicilio'],['pickup','Recojo'],['table','En mesa']] as const).map(([v,l])=><button type="button" className={fulfillment===v?'selected':''} onClick={()=>setFulfillment(v)} key={v}>{l}</button>)}</div></fieldset>
        {fulfillment === 'delivery' && <><label className="form-label">¿A dónde lo llevamos?<div className="address-input"><input value={address} onChange={e => {setAddress(e.target.value);setDeliveryZone('unknown')}} placeholder="Calle, número, colonia" autoComplete="street-address"/><button type="button" title="Usar mi ubicación" onClick={useLocation}><Crosshair size={17}/></button></div><small className="field-hint">Radio incluido: {delivery.radiusKm} km · Envío {money(delivery.nearbyFee)} · Fuera del radio: {money(delivery.outsideFee)}. Tiempo estimado: {delivery.eta}.</small></label><label className="form-label zone-select-label">¿Tu dirección está dentro del radio de {delivery.radiusKm} km?<select value={deliveryZone} onChange={e=>setDeliveryZone(e.target.value as typeof deliveryZone)}><option value="unknown">No estoy seguro; confirmar con el negocio</option><option value="inside">Sí, dentro del radio ({money(delivery.nearbyFee)} de envío)</option><option value="outside">No, fuera del radio ({money(delivery.outsideFee)} de envío)</option></select></label></>}
        {fulfillment === 'table' && <label className="form-label">¿En qué mesa estás?<select value={tableNumber} onChange={e=>setTableNumber(e.target.value)}>{Array.from({length:12},(_,i)=><option key={i+1} value={String(i+1)}>Mesa {i+1}</option>)}<option value="barra">Barra</option></select></label>}
        <fieldset className="choice-field"><legend>¿Cómo vas a pagar?</legend><div className="choice-row payment-row"><button type="button" className={payment==='cash'?'selected':''} onClick={()=>setPayment('cash')}>Efectivo</button><button type="button" className={payment==='transfer'?'selected':''} onClick={()=>setPayment('transfer')}>Transferencia</button></div></fieldset>
        {payment === 'cash' && <fieldset className="choice-field"><legend>¿Necesitas cambio?</legend><div className="choice-row"><button type="button" className={cashType==='exact'?'selected':''} onClick={()=>setCashType('exact')}>Llevo pago exacto</button><button type="button" className={cashType==='change'?'selected':''} onClick={()=>setCashType('change')}>Sí, necesito cambio</button></div>{cashType==='change' && <input className="change-input" value={cashChange} onChange={e=>setCashChange(e.target.value)} placeholder="¿Cambio de cuánto? Ej. $500" inputMode="text"/>}</fieldset>}
        {payment === 'transfer' && <div className="bank-details"><b>Datos de transferencia de muestra</b><span>Banco: Demo Bank</span><span>Titular: La Esquina Demo</span><span>CLABE: 000 000 000 000 000 000</span><small>Datos ficticios. Confirma los datos reales directamente con el negocio.</small></div>}
        <label className="form-label">¿Alguna nota? <span className="optional">(opcional)</span><textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Salsa aparte, sin cebolla…" rows={2}/></label>
      </div>
      <button className="send-order" onClick={sendOrder} disabled={!name.trim() || (fulfillment === 'delivery' && !address.trim()) || (payment === 'cash' && cashType === 'change' && !cashChange.trim())}>Enviar pedido por WhatsApp <ArrowRight size={17}/></button><p className="whatsapp-hint">Se abrirá WhatsApp con el resumen listo para enviar.</p>
    </section></div>}

    {modal === 'settings' && <div className="overlay" onMouseDown={e => e.target === e.currentTarget && setModal(null)}><section className="sheet settings-sheet"><div className="sheet-handle"/><div className="sheet-head"><div><span className="kicker">PERSONALIZA LA PRUEBA</span><h2>Tu negocio<span className="hero-period">.</span></h2></div><button className="close-button" onClick={() => setModal(null)}><X size={19}/></button></div><p className="settings-copy">Estos datos se guardan solo en este navegador. En la versión completa, cada negocio tendrá su cuenta y configuración.</p>
      <label className="form-label">Nombre del negocio<input id="shop-name" defaultValue={settings.name} placeholder="Ej. La Esquina"/></label><label className="form-label">WhatsApp del negocio<input id="shop-phone" defaultValue={settings.phone} placeholder="5215512345678" inputMode="tel"/><small className="field-hint">Incluye código de país, sin + ni espacios. México: 52 + número.</small></label><label className="form-label">Descripción corta<input id="shop-subtitle" defaultValue={settings.subtitle} placeholder="ANTOJITOS · HECHO CON CARIÑO"/></label>
      <button className="send-order" onClick={() => {const n=document.getElementById('shop-name') as HTMLInputElement;const p=document.getElementById('shop-phone') as HTMLInputElement;const s=document.getElementById('shop-subtitle') as HTMLInputElement;saveSettings({name:n.value.trim()||defaultSettings.name,phone:p.value,subtitle:s.value.trim()||defaultSettings.subtitle})}}>Guardar configuración <Check size={17}/></button>
    </section></div>}
  </main>
}
