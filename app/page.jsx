'use client';

import { useRef, useState } from 'react';
import demo from '../demo.json';
import { activateCredit, calculateInstallment, creditsForRole, isBusinessDay, nextPaymentDate } from './demo.mjs';
import TextInput from './components/TextInput';

const today = '2026-12-11';
const currency = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });
const shortDate = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const sampleCredits = [
  ['MC-1048', 'Mariana Torres', 'Ana Ruiz', 'Semanal', 4000, 620, 3720, today],
  ['MC-1047', 'Jorge Méndez', 'Luis Vega', 'Diario', 2500, 125, 1875, today],
  ['MC-1046', 'Elena Navarro', 'Ana Ruiz', 'Bisemanal', 5000, 775, 4650, '2026-12-10'],
  ['MC-1045', 'Daniela Castro', 'Luis Vega', 'Semanal', 3000, 402, 2814, '2026-12-14'],
  ['MC-1044', 'Ricardo Salas', 'Ana Ruiz', 'Diario', 2000, 100, 1400, '2026-12-14'],
].map(([id, name, promoter, product, principal, installment, balance, dueDate]) =>
  ({ id, name, promoter, bank: promoter === 'Ana Ruiz' ? 'Choapas' : 'Agua Dulce', product, principal, installment, balance, dueDate }));

const iconPaths = {
  logo: 'M3 19V5m6 14v-6m6 6V9m6 10V3',
  portfolio: 'M3 6h18v13H3z M3 10h18 M7 15h4',
  newClient: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21v-2a4 4 0 0 1 4-4h6m5-2v8m-4-4h8',
  promoters: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M19 8v6m3-3h-6',
  payments: 'M4 4h16v16H4z M8 9h8m-8 5h8',
  requests: 'M5 3h14v18H5z M8 8h8m-8 4h8m-8 4h4',
  banks: 'm3 8 9-5 9 5H3zm2 3v6m7-6v6m7-6v6M3 21h18',
  settings: 'M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4M9 16v4',
  search: 'M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm5-2 6 6',
  arrow: 'M5 12h14m-5-5 5 5-5 5',
  plus: 'M12 5v14M5 12h14',
  menu: 'M4 6h16M4 12h16M4 18h16',
  close: 'm6 6 12 12M18 6 6 18',
};

function Icon({ name }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={iconPaths[name]} /></svg>;
}

function getStatus(credit) {
  if (!credit.balance) return 'settled';
  if (credit.dueDate < today) return 'overdue';
  return credit.dueDate === today ? 'due' : 'scheduled';
}

const statusLabels = { settled: 'Liquidado', overdue: 'Vencido', due: 'Por cobrar', scheduled: 'Programado' };
const statusOptions = ['due', 'overdue', 'scheduled', 'settled'];

function getPendingAmount(credit) {
  return Math.min(credit.remainingInstallment ?? credit.installment, credit.balance);
}

export default function Page() {
  const [role, setRole] = useState(demo.initialRole);
  const [activeView, setActiveView] = useState('portfolio');
  const [isMenuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const [clients, setClients] = useState(sampleCredits);
  const [payments, setPayments] = useState([]);
  const [promoters, setPromoters] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(demo.products[0].name);
  const [enteredPrincipal, setEnteredPrincipal] = useState('');
  const [notice, setNotice] = useState('');
  const [paymentTarget, setPaymentTarget] = useState(null);

  const profile = demo.roles[role];
  const isPromoter = Boolean(profile.promoterName);
  const { active: portfolio, requests } = creditsForRole(clients, profile.promoterName);
  const visiblePayments = payments.filter(payment => !profile.promoterName || payment.promoter === profile.promoterName);
  const visibleCredits = portfolio.filter(credit => (!statusFilter || getStatus(credit) === statusFilter) &&
    (credit.name + ' ' + credit.id).toLowerCase().includes(searchQuery.trim().toLowerCase()));
  const dueCredits = portfolio.filter(credit => credit.balance && credit.dueDate <= today);
  const selectedPlan = demo.products.find(product => product.name === selectedProduct);

  function navigate(destination) {
    if (isMenuOpen) {
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    }
    setActiveView(destination);
    if (destination === 'clients') setSearchQuery('');
    setNotice('');
    window.scrollTo(0, 0);
  }

  function handleNewClient(event) {
    event.preventDefault();
    if (!isPromoter) return;
    const formData = new FormData(event.currentTarget);
    const name = formData.get('name').trim();
    if (!name) return setNotice('Escribe el nombre del cliente.');
    const principal = Number(formData.get('principal'));
    const term = Number(formData.get('term'));
    const rate = selectedPlan.ratesPerThousand.length === 1 ? selectedPlan.ratesPerThousand[0] : Number(formData.get('rate'));
    const installment = calculateInstallment(principal, rate);
    if (!Number.isFinite(installment) || installment <= 0) return setNotice('Ingresa una cuota mayor a cero.');
    const id = 'MC-' + (1049 + clients.length - sampleCredits.length);
    const startDate = formData.get('startDate');
    // Demo simplification: one installment per credit; if rules change, use a per-credit schedule.
    setClients([...clients, { id, name, phone: formData.get('phone'), promoter: profile.promoterName, bank: profile.bank,
      product: selectedProduct, principal, installment, term, startDate, balance: Math.round(installment * term * 100) / 100,
      pending: true, dueDate: null }]);
    setSearchQuery('');
    setStatusFilter('');
    setSelectedProduct(demo.products[0].name);
    setEnteredPrincipal('');
    navigate('requests');
    setNotice('Cliente registrado. La solicitud está pendiente de activación por el gerente.');
  }

  function handleNewPromoter(event) {
    event.preventDefault();
    if (isPromoter) return;
    const formData = new FormData(event.currentTarget);
    const name = formData.get('name').trim();
    if (!name) return setNotice('Escribe el nombre completo del promotor.');
    const curp = formData.get('curp').trim().toUpperCase();
    if (!/^[A-Z]{4}\d{6}[HM][A-Z]{5}[A-Z0-9]\d$/.test(curp)) return setNotice('Ingresa una CURP válida de 18 caracteres.');
    const phone = formData.get('phone').trim();
    if (!/^\d{10}$/.test(phone)) return setNotice('Ingresa un teléfono de 10 dígitos.');
    const postalCode = formData.get('postalCode').trim();
    if (!/^\d{5}$/.test(postalCode)) return setNotice('Ingresa un código postal de 5 dígitos.');
    setPromoters([...promoters, {
      id: 'PR-' + String(promoters.length + 1).padStart(3, '0'),
      name,
      birthDate: formData.get('birthDate'),
      curp,
      phone,
      street: formData.get('street').trim(),
      neighborhood: formData.get('neighborhood').trim(),
      municipality: formData.get('municipality').trim(),
      postalCode,
    }]);
    event.currentTarget.reset();
    setNotice('Promotor ' + name + ' registrado correctamente.');
  }

  function handleActivate(request) {
    if (isPromoter) return;
    const { intervalDays } = demo.products.find(product => product.name === request.product);
    setClients(currentClients => currentClients.map(credit => credit.id === request.id
      ? activateCredit(credit, profile.promoterName, today, intervalDays, demo.holidays) : credit));
    setNotice('Crédito ' + request.id + ' activado. Ya se puede cobrar desde Cartera.');
  }

  function handleRegisterPayment(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const paymentDate = formData.get('date');
    if (!isBusinessDay(paymentDate, demo.holidays)) return setNotice('Selecciona un día hábil, de lunes a viernes.');
    const amount = Number(formData.get('amount'));
    if (amount <= 0 || amount > getPendingAmount(paymentTarget)) return setNotice('Ingresa un importe de hasta una cuota pendiente.');
    const balance = Math.round((paymentTarget.balance - amount) * 100) / 100;
    const remainingAmount = Math.round((getPendingAmount(paymentTarget) - amount) * 100) / 100;
    const intervalDays = demo.products.find(product => product.name === paymentTarget.product).intervalDays;
    // Demo simplification: capture one installment or partial payment; applying payments to several installments requires a schedule.
    const dueDate = remainingAmount === 0
      ? nextPaymentDate(paymentTarget.dueDate, intervalDays, demo.holidays)
      : paymentTarget.dueDate;
    setClients(clients.map(credit => credit.id === paymentTarget.id ? { ...credit, balance, dueDate, remainingInstallment: remainingAmount || credit.installment } : credit));
    setPayments([{ ...paymentTarget, date: paymentDate, amount, method: formData.get('method') }, ...payments]);
    setPaymentTarget(null);
    event.currentTarget.closest('dialog').close();
    setNotice('Pago registrado en la demo.');
  }

  function openPaymentDialog(credit) {
    setPaymentTarget(credit);
    setNotice('');
    document.getElementById('payment-dialog').showModal();
  }

  const sections = [
    { key: 'portfolio', label: isPromoter ? 'Mi cartera' : 'Cartera general', icon: 'portfolio' },
    { key: isPromoter ? 'new-client' : 'clients', label: isPromoter ? 'Capturar cliente' : 'Todos los clientes', icon: 'newClient' },
    { key: 'requests', label: isPromoter ? 'Mis solicitudes' : 'Activar créditos', icon: 'requests' },
    { key: 'payments', label: isPromoter ? 'Mis cobros' : 'Movimientos', icon: 'payments' },
    ...(!isPromoter ? [{ key: 'promoters', label: 'Alta de promotores', icon: 'promoters' }] : []),
    { key: 'products', label: 'Productos', icon: 'settings' },
    ...(!isPromoter ? [{ key: 'banks', label: 'Bancos', icon: 'banks' }] : []),
  ];

  return <div className={isPromoter ? 'shell promoter' : 'shell'}>
    <aside className="sidebar" onKeyDown={event => {
      if (event.key === 'Escape' && isMenuOpen) {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }}>
      <div className="sidebar-header">
        <div className="brand"><span><Icon name="logo" /></span>micredito<span className="dot">.</span></div>
        {isPromoter && <button ref={menuButtonRef} type="button" className="menu-toggle" aria-controls="operations-menu" aria-expanded={isMenuOpen}
          aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'} onClick={() => setMenuOpen(!isMenuOpen)}>
          <Icon name={isMenuOpen ? 'close' : 'menu'} />
        </button>}
      </div>
      <nav id="operations-menu" className={isMenuOpen ? 'menu-open' : undefined} aria-label="Operación">
        <p>OPERACIÓN</p>
        {sections.map(section => <button key={section.key} aria-current={activeView === section.key ? 'page' : undefined} onClick={() => navigate(section.key)}><Icon name={section.icon} />{section.label}</button>)}
      </nav>
      <div className="session"><span className="avatar">{profile.name[0]}</span><div><b>{profile.name}</b><small>Sesión de demostración</small></div></div>
    </aside>
    <div className="workspace">
      <header className="top"><span>Panel administrativo <i>/</i> <strong>{sections.find(section => section.key === activeView).label}</strong></span>
        <div className="role-control" role="group" aria-label="Rol de prueba">
          <span>Rol de prueba</span>
          {Object.entries(demo.roles).map(([roleId, roleProfile]) => <button key={roleId} type="button" aria-pressed={role === roleId} onClick={() => {
            if (role === roleId) return;
            setMenuOpen(false);
            setRole(roleId);
            window.scrollTo(0, 0);
            if (activeView === 'new-client' || activeView === 'clients') setActiveView(demo.roles[roleId].promoterName ? 'new-client' : 'clients');
            if (activeView === 'banks' || activeView === 'promoters') setActiveView('portfolio');
            setSearchQuery('');
            setStatusFilter('');
            setNotice('');
          }}>{roleProfile.name}</button>)}
        </div>
      </header>
      <main>
        {activeView === 'portfolio' && <>
          <div className="intro"><div aria-live="polite"><p className="eyebrow">COBRANZA · {profile.name.toUpperCase()}</p><h1>{profile.scope}</h1><p>{isPromoter ? profile.promoterName + ' · Banco ' + profile.bank : 'Clientes de todos los bancos y promotores.'}</p></div>
            {isPromoter && <button className="primary" onClick={() => navigate('new-client')}><Icon name="plus" /> Capturar cliente</button>}
          </div>
          <section aria-label="Resumen de cartera" className="metrics">
            <div><span className="tile"><Icon name="portfolio" /></span><small>Saldo de cartera</small><strong>{currency.format(portfolio.reduce((total, credit) => total + credit.balance, 0))}</strong><p>{profile.scope}</p></div>
            <div><span className="tile orange"><Icon name="payments" /></span><small>Cuotas pendientes</small><strong>{currency.format(dueCredits.reduce((total, credit) => total + getPendingAmount(credit), 0))}</strong><p>{dueCredits.length} créditos con vencimiento al 11 dic.</p></div>
            <div><span className="tile green"><Icon name="newClient" /></span><small>Clientes en cartera</small><strong>{portfolio.length}</strong><p>En el alcance de este rol</p></div>
          </section>
          <section className="panel">
            <div className="panelHead"><div><h2>Créditos de clientes</h2><p>Vista de cartera al 11 de diciembre de 2026</p></div></div>
            <div className="filters"><label className="search"><Icon name="search" /><input aria-label="Buscar cliente o folio" placeholder="Buscar cliente o folio" value={searchQuery} onChange={event => setSearchQuery(event.target.value)} /></label>
              <select aria-label="Filtrar por estado" value={statusFilter} onChange={event => setStatusFilter(event.target.value)}><option value="">Todos los estados</option>{statusOptions.map(status => <option key={status} value={status}>{statusLabels[status]}</option>)}</select>
            </div>
            <div className="scroll"><table className="mobile-cards" role="table" aria-label="Créditos de clientes"><thead><tr><th>Cliente</th><th>Producto</th><th>Próximo pago</th><th>Cuota</th><th>Saldo</th><th>Estado</th><th>Acción</th></tr></thead>
              <tbody>{visibleCredits.map(credit => <tr key={credit.id}>
                <td><div className="person"><span className="initials">{credit.name.split(/\s+/).slice(0, 2).map(part => part[0]).join('')}</span><div><b>{credit.name}</b><small>{credit.id} · {isPromoter ? credit.promoter : credit.bank}</small></div></div></td>
                <td data-label="Producto">{credit.product}</td><td data-label="Próximo pago">{credit.balance ? shortDate.format(new Date(credit.dueDate)) : '—'}</td><td data-label="Cuota">{currency.format(getPendingAmount(credit))}</td><td data-label="Saldo"><b>{currency.format(credit.balance)}</b></td>
                <td data-label="Estado"><span className={'badge ' + getStatus(credit)}>{statusLabels[getStatus(credit)]}</span></td>
                <td>{credit.balance > 0 && <button className="action" aria-label={'Cobrar a ' + credit.name} onClick={() => openPaymentDialog(credit)}>Cobrar <Icon name="arrow" /></button>}</td>
              </tr>)}</tbody></table>{!visibleCredits.length && <p className="empty">Sin créditos para esta búsqueda.</p>}</div>
            <footer>{visibleCredits.length} de {portfolio.length} créditos</footer>
          </section>
        </>}
        {activeView === 'clients' && !isPromoter && <>
          <div className="intro"><div><h1>Todos los clientes</h1><p>Directorio de clientes de todos los promotores.</p></div></div>
          <section className="panel" aria-label="Directorio de clientes">
            <div className="panelHead"><h2>{clients.length} clientes registrados</h2></div>
            <div className="filters"><label className="search"><Icon name="search" /><input aria-label="Buscar en el directorio" placeholder="Nombre, folio, promotor o banco" value={searchQuery} onChange={event => setSearchQuery(event.target.value)} /></label></div>
            <div className="scroll"><table><thead><tr><th>Cliente</th><th>Folio</th><th>Teléfono</th><th>Banco</th><th>Promotor</th><th>Producto</th><th>Estado del crédito</th></tr></thead>
              <tbody>{clients.filter(credit => [credit.name, credit.id, credit.promoter, credit.bank].some(value => value.toLowerCase().includes(searchQuery.trim().toLowerCase()))).map(credit =>
                <tr key={credit.id}><td><b>{credit.name}</b></td><td>{credit.id}</td><td>{credit.phone || '—'}</td><td>{credit.bank}</td><td>{credit.promoter}</td><td>{credit.product}</td>
                  <td><span className={'badge ' + (credit.pending ? 'due' : credit.balance ? 'scheduled' : 'settled')}>{credit.pending ? 'Pendiente de activación' : credit.balance ? 'Activo' : 'Liquidado'}</span></td></tr>)}</tbody>
            </table></div>
          </section>
        </>}
        {activeView === 'banks' && !isPromoter && <>
          <div className="intro"><div><h1>Bancos</h1><p>Clientes y solicitudes de crédito por banco.</p></div></div>
          <section className="panel scroll" aria-label="Bancos">
            <table><thead><tr><th>Banco</th><th>Clientes registrados</th><th>Solicitudes pendientes</th><th>Acción</th></tr></thead>
              <tbody>{demo.banks.map(bank => <tr key={bank}>
                <td><b>{bank}</b></td><td>{clients.filter(credit => credit.bank === bank).length}</td>
                <td>{requests.filter(request => request.bank === bank).length}</td>
                <td><button className="action" aria-label={'Ver clientes de ' + bank} onClick={() => { navigate('clients'); setSearchQuery(bank); }}>Ver clientes <Icon name="arrow" /></button></td>
              </tr>)}</tbody>
            </table>
          </section>
        </>}
        {activeView === 'promoters' && !isPromoter && <>
          <div className="intro"><div><p className="eyebrow">PROMOTORES</p><h1>Alta de promotores</h1><p>Registra los datos personales y de contacto del nuevo promotor.</p></div></div>
          <form className="panel form" onSubmit={handleNewPromoter}>
            <h2>Datos personales</h2>
            <div className="fields">
              <TextInput label="Nombre completo" name="name" autoComplete="name" required maxLength={100} />
              <TextInput label="Fecha de nacimiento" name="birthDate" type="date" min="1900-01-01" max={today} required />
              <TextInput label="CURP" name="curp" autoComplete="off" required minLength={18} maxLength={18}
                pattern="[A-Za-z]{4}[0-9]{6}[HMhm][A-Za-z]{5}[A-Za-z0-9][0-9]"
                title="18 caracteres: 4 letras, 6 dígitos de fecha, H/M, 5 letras y 2 caracteres alfanuméricos" />
              <TextInput label="Teléfono" name="phone" type="tel" autoComplete="tel" required pattern="[0-9]{10}" maxLength={10} title="10 dígitos" placeholder="10 dígitos" />
            </div>
            <h2>Dirección</h2>
            <div className="fields">
              <TextInput label="Calle" name="street" autoComplete="address-line1" required maxLength={120} />
              <TextInput label="Colonia" name="neighborhood" autoComplete="address-line2" required maxLength={100} />
              <TextInput label="Municipio" name="municipality" autoComplete="address-level2" required maxLength={100} />
              <TextInput label="C.P." name="postalCode" autoComplete="postal-code" required inputMode="numeric" pattern="[0-9]{5}" maxLength={5} title="5 dígitos" />
            </div>
            <div className="buttons"><button type="button" onClick={() => navigate('portfolio')}>Cancelar</button><button className="primary">Registrar promotor</button></div>
          </form>
          {promoters.length > 0 && <section className="panel scroll" aria-label="Promotores registrados">
            <div className="panelHead"><div><h2>Promotores registrados</h2><p>{promoters.length} {promoters.length === 1 ? 'promotor registrado' : 'promotores registrados'} en esta sesión</p></div></div>
            <table><thead><tr><th>Promotor</th><th>Fecha de nacimiento</th><th>CURP</th><th>Teléfono</th><th>Dirección</th></tr></thead>
              <tbody>{promoters.map(promoter => <tr key={promoter.id}>
                <td><div className="person"><span className="initials">{promoter.name.split(/\s+/).slice(0, 2).map(part => part[0]).join('')}</span><div><b>{promoter.name}</b><small>{promoter.id}</small></div></div></td>
                <td>{shortDate.format(new Date(promoter.birthDate))}</td><td>{promoter.curp}</td><td>{promoter.phone}</td><td>{promoter.street}, {promoter.neighborhood}, {promoter.municipality}, C.P. {promoter.postalCode}</td>
              </tr>)}</tbody></table>
          </section>}
        </>}
        {activeView === 'new-client' && isPromoter && <>
          <div className="intro"><div><p className="eyebrow">GESTIÓN DE CARTERA</p><h1>Capturar cliente y crédito</h1><p>Envía el crédito al gerente para que lo active.</p></div></div>
          <form className="panel form" onSubmit={handleNewClient}>
            <h2>Datos del cliente</h2><div className="fields">
              <TextInput label="Nombre completo" name="name" required maxLength={100} />
              <TextInput label="Teléfono" name="phone" type="tel" pattern="[0-9]{10}" title="10 dígitos" placeholder="10 dígitos" required />
              <TextInput label="Promotor" value={profile.promoterName} readOnly />
              <TextInput label="Banco" value={profile.bank} readOnly />
            </div>
            <h2>Crédito inicial</h2><div className="fields">
              <label>Producto<select value={selectedProduct} onChange={event => setSelectedProduct(event.target.value)}>{demo.products.map(product => <option key={product.name}>{product.name}</option>)}</select></label>
              <label>Plazo<select key={selectedProduct + '-term'} name="term">{selectedPlan.terms.map(term => <option value={term} key={term}>{term} {selectedProduct === 'Diario' ? 'días hábiles' : 'pagos'}</option>)}</select></label>
              <label>Capital (MXN)<input type="number" name="principal" min="1" max="1000000" step=".01" value={enteredPrincipal} onChange={event => setEnteredPrincipal(event.target.value)} required /></label>
              {selectedPlan.ratesPerThousand.length > 1 ? <label>Cuota por cada $1,000<select key={selectedProduct + '-rate'} name="rate">{selectedPlan.ratesPerThousand.map(rate => <option value={rate} key={rate}>${rate}</option>)}</select></label> :
                <label>{selectedProduct === 'Diario' ? 'Cuota diaria calculada' : 'Cuota calculada'}<input readOnly value={Number(enteredPrincipal) >= 1 ? currency.format(calculateInstallment(Number(enteredPrincipal), selectedPlan.ratesPerThousand[0])) : ''} placeholder={currency.format(selectedPlan.ratesPerThousand[0]) + ' por cada $1,000'} /></label>}
              <label>Fecha propuesta de desembolso<input type="date" name="startDate" defaultValue={today} required min="2020-01-01" max="2099-12-31" /></label>
            </div><p className="note">Pagos de lunes a viernes, excepto los festivos configurados.</p>
            <div className="buttons"><button type="button" onClick={() => navigate('portfolio')}>Cancelar</button><button className="primary">Guardar y solicitar activación</button></div>
          </form>
        </>}
        {activeView === 'requests' && <>
          <div className="intro"><div><p className="eyebrow">CRÉDITOS</p><h1>{isPromoter ? 'Mis solicitudes' : 'Activar créditos'}</h1>
            <p>{isPromoter ? 'Créditos enviados al gerente. Una vez activos aparecerán en Mi cartera.' : 'Revisa los créditos capturados por los promotores y activa los que correspondan.'}</p></div></div>
          <section className="panel scroll" aria-label="Solicitudes pendientes">
            <table className="mobile-cards" role="table" aria-label="Solicitudes de crédito"><thead><tr><th>Cliente</th>{!isPromoter && <th>Promotor</th>}<th>Producto</th><th>Capital</th><th>Plazo</th><th>Cuota</th><th>Inicio propuesto</th><th>Estado</th>{!isPromoter && <th>Acción</th>}</tr></thead>
              <tbody>{requests.map(request => <tr key={request.id}><td><b>{request.name}</b><small>{request.id} · {request.phone}</small></td>
                {!isPromoter && <td>{request.promoter}<small>{request.bank}</small></td>}<td data-label="Producto">{request.product}</td><td data-label="Capital">{currency.format(request.principal)}</td><td data-label="Plazo">{request.term} pagos</td>
                <td data-label="Cuota">{currency.format(request.installment)}</td><td data-label="Inicio propuesto">{shortDate.format(new Date(request.startDate))}</td><td data-label="Estado"><span className="badge due">Pendiente</span></td>
                {!isPromoter && <td><button className="action" aria-label={'Activar crédito de ' + request.name} onClick={() => handleActivate(request)}>Activar <Icon name="arrow" /></button></td>}
              </tr>)}</tbody></table>
            {!requests.length && <p className="empty">Sin solicitudes pendientes.</p>}
          </section>
        </>}
        {activeView === 'payments' && <>
          <div className="intro"><div><p className="eyebrow">COBRANZA</p><h1>Movimientos</h1><p>Consulta los abonos registrados durante la demo.</p></div></div>
          <section className="panel scroll"><table className="mobile-cards" role="table" aria-label="Movimientos de cobranza"><thead><tr><th>Cliente</th><th>Fecha</th><th>Importe</th><th>Método</th></tr></thead><tbody>
            {visiblePayments.map((payment, index) => <tr key={index}><td><b>{payment.name}</b><small>{payment.id}</small></td><td data-label="Fecha">{shortDate.format(new Date(payment.date))}</td><td data-label="Importe">{currency.format(payment.amount)}</td><td data-label="Método">{payment.method}</td></tr>)}</tbody></table>
            {!visiblePayments.length && <p className="empty">Aún no hay pagos registrados en esta sesión.</p>}
          </section>
        </>}
        {activeView === 'products' && <>
          <div className="intro"><div><p className="eyebrow">CATÁLOGO</p><h1>Productos</h1><p>Plazos y cuotas disponibles para el alta de prueba.</p></div></div>
          <section className="panel scroll"><table className="mobile-cards" role="table" aria-label="Productos de crédito"><thead><tr><th>Producto</th><th>Plazo</th><th>Cuota por cada $1,000</th></tr></thead><tbody>
            {demo.products.map(product => <tr key={product.name}><td><b>{product.name}</b></td><td data-label="Plazo">{product.terms.join(' o ')} {product.name === 'Diario' ? 'días hábiles' : 'pagos'}</td><td data-label="Cuota por cada $1,000">{product.ratesPerThousand.map(rate => currency.format(rate)).join(' o ')}</td></tr>)}</tbody></table>
            <footer>Pagos de lunes a viernes · Festivos de ejemplo: {demo.holidays.map(holiday => shortDate.format(new Date(holiday))).join(', ')}</footer>
          </section>
        </>}
        <p className={notice ? 'status' : 'visually-hidden'} role="status">{notice}</p>
      </main>
    </div>
    <dialog id="payment-dialog" onClose={() => { setPaymentTarget(null); }}>
      {paymentTarget && <form className="form" onSubmit={handleRegisterPayment} key={paymentTarget.id}>
        <h2>Registrar pago</h2><p>{paymentTarget.name} · {paymentTarget.id}</p>
        <dl><div><dt>Cuota pendiente</dt><dd>{currency.format(getPendingAmount(paymentTarget))}</dd></div><div><dt>Saldo actual</dt><dd>{currency.format(paymentTarget.balance)}</dd></div></dl>
        <div className="fields">
          <label>Importe (MXN)<input name="amount" type="number" step=".01" min=".01" max={getPendingAmount(paymentTarget)} defaultValue={getPendingAmount(paymentTarget)} required /></label>
          <label>Fecha de pago<input name="date" type="date" defaultValue={today} required /></label>
          <label>Método<select name="method"><option>Efectivo</option><option>Transferencia</option></select></label>
        </div>
        {notice && <p role="alert" className="error">{notice}</p>}
        <div className="buttons"><button type="button" onClick={() => { setNotice(''); document.getElementById('payment-dialog').close(); }}>Cancelar</button><button className="primary">Registrar pago</button></div>
      </form>}
    </dialog>
  </div>;
}
