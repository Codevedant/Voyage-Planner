import { useEffect, useMemo, useState } from 'react';
import { authApi, tripApi } from './api';
import { destinations } from './destinations';

const interestChoices = ['food', 'culture', 'nature', 'gardens', 'architecture', 'coast', 'shopping'];
const blankTrip = { title: '', origin: '', city: '', country: '', startDate: '', endDate: '', adults: 2, children: 0, budget: '', interests: ['food', 'culture'] };
const blankAuth = { name: '', email: '', password: '' };

function dateRange(trip) {
  const format = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' });
  return `${format.format(new Date(`${trip.startDate}T12:00:00`))} – ${format.format(new Date(`${trip.endDate}T12:00:00`))}`;
}

function dayCount(trip) {
  return Math.round((new Date(`${trip.endDate}T12:00:00`) - new Date(`${trip.startDate}T12:00:00`)) / 86400000) + 1;
}

export default function App() {
  const [view, setView] = useState('home');
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [authMode, setAuthMode] = useState(null);
  const [authForm, setAuthForm] = useState(blankAuth);
  const [tripForm, setTripForm] = useState(blankTrip);
  const [trips, setTrips] = useState([]);
  const [loadingTrips, setLoadingTrips] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [insight, setInsight] = useState(null);
  const [insightLoading, setInsightLoading] = useState(null);

  const tripLabel = useMemo(() => `${trips.length} ${trips.length === 1 ? 'journey' : 'journeys'}`, [trips.length]);

  useEffect(() => { authApi.me().then(setUser).catch(() => {}); }, []);

  useEffect(() => {
    if (!user) { setTrips([]); return; }
    setLoadingTrips(true);
    tripApi.list()
      .then(setTrips)
      .catch((error) => setNotice(error.message))
      .finally(() => setLoadingTrips(false));
  }, [user]);

  function navigate(nextView) {
    setView(nextView);
    setMenuOpen(false);
    setNotice('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openAuth(mode) {
    setNotice('');
    setAuthForm(blankAuth);
    setAuthMode(mode);
  }

  async function submitAuth(event) {
    event.preventDefault();
    setSaving(true);
    setNotice('');
    try {
      const authenticated = authMode === 'signup'
        ? await authApi.register(authForm)
        : await authApi.login(authForm);
      setUser(authenticated);
      setAuthMode(null);
      navigate('planner');
    } catch (error) {
      setNotice(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function signOut() {
    try {
      await authApi.logout();
      setUser(null);
      setInsight(null);
      navigate('home');
    } catch (error) { setNotice(error.message); }
  }

  function useDestination(destination) {
    setTripForm((current) => ({ ...current, title: `${destination.city} escape`, city: destination.city, country: destination.country, interests: destination.interests }));
    if (user) navigate('planner'); else openAuth('signup');
  }

  function toggleInterest(interest) {
    setTripForm((current) => ({
      ...current,
      interests: current.interests.includes(interest)
        ? current.interests.filter((item) => item !== interest)
        : [...current.interests, interest],
    }));
  }

  async function saveTrip(event) {
    event.preventDefault();
    if (!tripForm.interests.length) { setNotice('Pick at least one interest so we can shape your itinerary.'); return; }
    setSaving(true);
    setNotice('');
    try {
      const created = await tripApi.create({ ...tripForm, travelers: Number(tripForm.adults) + Number(tripForm.children), adults: Number(tripForm.adults), children: Number(tripForm.children), budget: Number(tripForm.budget) });
      setTrips((current) => [...current, created].sort((a, b) => a.startDate.localeCompare(b.startDate)));
      setTripForm(blankTrip);
      setNotice('Your journey has been saved. Open it for a personalized outline.');
    } catch (error) {
      setNotice(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function openInsight(trip) {
    setInsightLoading(trip.id);
    setNotice('');
    try { setInsight({ trip, data: await tripApi.insights(trip.id) }); }
    catch (error) { setNotice(error.message); }
    finally { setInsightLoading(null); }
  }

  async function removeTrip(id) {
    if (!window.confirm('Remove this trip from your journeys?')) return;
    try {
      await tripApi.remove(id);
      setTrips((current) => current.filter((trip) => trip.id !== id));
      if (insight?.trip.id === id) setInsight(null);
    } catch (error) { setNotice(error.message); }
  }

  return <div className="app-shell">
    <header className="site-header">
      <nav className="container navbar navbar-expand-md navbar-light py-3">
        <button className="brand-button" onClick={() => navigate('home')} aria-label="Voyage home"><span className="brand-icon"><i className="bi bi-compass-fill" /></span><span>voyage</span></button>
        <button className="navbar-toggler" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="siteNavigation" aria-label="Toggle navigation"><span className="navbar-toggler-icon" /></button>
        <div className={`collapse navbar-collapse ${menuOpen ? 'show' : ''}`} id="siteNavigation">
          <div className="navbar-nav mx-auto gap-md-2">
            <button className={`nav-link ${view === 'home' ? 'active' : ''}`} onClick={() => navigate('home')}>Home</button>
            <button className={`nav-link ${view === 'explore' || view === 'destination' ? 'active' : ''}`} onClick={() => navigate('explore')}>Explore</button>
            <button className={`nav-link ${view === 'planner' ? 'active' : ''}`} onClick={() => navigate('planner')}>Plan a trip</button>
          </div>
          <div className="nav-actions">
            {user ? <><span className="welcome d-none d-lg-inline">Hi, {user.name.split(' ')[0]}</span><button className="btn btn-outline-dark btn-sm" onClick={signOut}>Sign out</button></> : <><button className="btn btn-link" onClick={() => openAuth('login')}>Log in</button><button className="btn btn-dark btn-sm px-3" onClick={() => openAuth('signup')}>Create account</button></>}
          </div>
        </div>
      </nav>
    </header>

    {notice && !authMode && <div className="container pt-3"><div className="alert alert-info alert-dismissible fade show mb-0" role="alert">{notice}<button type="button" className="btn-close" onClick={() => setNotice('')} aria-label="Close" /></div></div>}

    {view === 'home' && <Home onExplore={() => navigate('explore')} onPlan={() => user ? navigate('planner') : openAuth('signup')} onLogin={() => openAuth('login')} />}
    {view === 'explore' && <Explore onChoose={(destination) => { setSelectedDestination(destination); navigate('destination'); }} />}
    {view === 'destination' && selectedDestination && <DestinationDetail key={selectedDestination.city} destination={selectedDestination} onBack={() => navigate('explore')} onPlan={() => useDestination(selectedDestination)} />}
    {view === 'planner' && <Planner user={user} trips={trips} loading={loadingTrips} form={tripForm} setForm={setTripForm} toggleInterest={toggleInterest} saveTrip={saveTrip} saving={saving} onAuth={() => openAuth('signup')} onInsight={openInsight} insightLoading={insightLoading} onDelete={removeTrip} />}

    <footer className="site-footer"><div className="container d-flex flex-column flex-sm-row justify-content-between gap-2"><span><i className="bi bi-compass me-2" />voyage</span><span>Made for meaningful miles.</span></div></footer>

    {authMode && <><AuthModal mode={authMode} form={authForm} setForm={setAuthForm} saving={saving} onSubmit={submitAuth} onClose={() => { setAuthMode(null); setNotice(''); }} onSwitch={() => { setNotice(''); setAuthMode(authMode === 'login' ? 'signup' : 'login'); }} />{notice && <div className="auth-error alert alert-danger" role="alert">{notice}</div>}</>}
    {insight && <InsightModal insight={insight} onClose={() => setInsight(null)} />}
  </div>;
}

function Home({ onExplore, onPlan, onLogin }) {
  return <>
    <main>
      <section className="hero"><div className="container"><div className="row align-items-center g-5"><div className="col-lg-7"><p className="eyebrow"><i className="bi bi-stars me-2" />TRAVEL, THOUGHTFULLY</p><h1>Make space for the<br /><em>places that move you.</em></h1><p className="hero-copy">A calmer, more considered way to discover places, shape an itinerary, and keep every journey in one beautiful home.</p><div className="d-flex flex-wrap gap-3 mt-4"><button className="btn btn-primary btn-lg px-4" onClick={onPlan}>Start planning <i className="bi bi-arrow-up-right ms-2" /></button><button className="btn btn-link hero-link" onClick={onExplore}>Explore places</button></div><button className="demo-link mt-4" onClick={onLogin}>Try the demo account <i className="bi bi-arrow-right ms-1" /></button></div><div className="col-lg-5"><div className="postcard"><div className="postcard-photo" /><div className="postcard-label"><span className="eyebrow">A PLACE TO BEGIN</span><strong>Amalfi Coast</strong><span>Italy · where the sea sets the pace</span></div><div className="postcard-stamp"><i className="bi bi-sun-fill" /></div></div></div></div></div></section>
      <section className="intro-section"><div className="container"><div className="row g-4 align-items-end"><div className="col-lg-7"><p className="eyebrow text-primary">THE VOYAGE WAY</p><h2>Travel planning, with a little more feeling.</h2></div><div className="col-lg-5"><p className="intro-copy">Less tab-switching. More anticipation. Start with what you love and let your next journey take shape around it.</p></div></div><div className="row g-3 mt-4"><Feature icon="bi-map" number="01" title="Explore with intention" text="Find destinations that match your mood, not just the moment." /><Feature icon="bi-journal-bookmark" number="02" title="Keep it all together" text="Dates, dream places, and travel ideas stay in one simple view." /><Feature icon="bi-magic" number="03" title="Shape your days" text="Turn your interests into a flexible itinerary in a few seconds." /></div></div></section>
      <section className="quote-section"><div className="container"><div className="quote-card"><span className="quote-symbol">“</span><p>Not all those who wander are lost.<br />Some are just beautifully planned.</p><span className="eyebrow">YOUR NEXT CHAPTER IS WAITING</span></div></div></section>
    </main>
  </>;
}

function Feature({ icon, number, title, text }) { return <div className="col-md-4"><article className="feature-card"><div className="feature-top"><span>{number}</span><i className={`bi ${icon}`} /></div><h3>{title}</h3><p>{text}</p></article></div>; }

function Explore({ onChoose }) { return <main className="content-page"><section className="container"><div className="page-heading"><p className="eyebrow text-primary">FIND YOUR NEXT FEELING</p><h1>Explore India, one city at a time.</h1><p>Choose a city to see its photos and start planning your own journey.</p></div><div className="row g-4">{destinations.map((destination) => <div className="col-md-6 col-xl-4" key={destination.city}><article className="destination-card"><button type="button" className="destination-card-button" onClick={() => onChoose(destination)} aria-label={`Explore ${destination.city}, ${destination.country}`}><div className="destination-image" style={{ backgroundImage: `url(${destination.photos[0].url})` }}><span>{destination.state}</span></div><div className="destination-copy"><p>{destination.theme}</p><h2>{destination.city}</h2><div className="destination-bottom"><div>{destination.interests.map((interest) => <small key={interest}>{interest}</small>)}</div><span className="destination-view">View photos</span></div></div></button></article></div>)}</div></section></main>; }

function DestinationDetail({ destination, onBack, onPlan }) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);
  const photos = destination.photos;
  const photo = photos[photoIndex];
  function showPhoto(index) { setImageFailed(false); setPhotoIndex(index); }

  return <main className="content-page"><section className="container destination-detail">
    <button type="button" className="destination-back" onClick={onBack}><i className="bi bi-chevron-left" aria-hidden="true" /> Back to explore</button>
    <div className="destination-detail-heading"><div><p className="eyebrow text-primary">{destination.state.toUpperCase()} · {destination.country.toUpperCase()}</p><h1>{destination.city}</h1><p>{destination.theme}</p></div><button type="button" className="btn btn-primary" onClick={onPlan}>Plan a trip</button></div>
    <figure className="destination-gallery" aria-label={`${destination.city} photo gallery`}>
      {imageFailed ? <div className="gallery-unavailable" role="status">This photo is unavailable. Try another photo.</div> : <img src={photo.url} alt={`${photo.caption}, ${destination.city}`} onError={() => setImageFailed(true)} />}
      <figcaption><span>{photo.caption}</span><span aria-live="polite">Photo {photoIndex + 1} of {photos.length}</span></figcaption>
    </figure>
    <nav className="gallery-pagination" aria-label="Photo pagination">
      <button type="button" onClick={() => showPhoto(photoIndex - 1)} disabled={photoIndex === 0}>Previous</button>
      {photos.map((item, index) => <button type="button" key={item.url} className={index === photoIndex ? 'active' : ''} aria-label={`Show photo ${index + 1}`} aria-current={index === photoIndex ? 'true' : undefined} onClick={() => showPhoto(index)}>{index + 1}</button>)}
      <button type="button" onClick={() => showPhoto(photoIndex + 1)} disabled={photoIndex === photos.length - 1}>Next</button>
    </nav>
    <p className="gallery-credit">Photos from <a href="https://unsplash.com" target="_blank" rel="noopener noreferrer">Unsplash</a>.</p>
  </section></main>;
}

function Planner({ user, trips, loading, form, setForm, toggleInterest, saveTrip, saving, onAuth, onInsight, insightLoading, onDelete }) {
  if (!user) return <main className="content-page"><section className="container"><div className="account-gate"><div><p className="eyebrow text-primary">A SMALL PAUSE</p><h1>Save the feeling.<br /><em>Then plan the details.</em></h1><p>Create an account to keep every idea, date, and destination close at hand.</p><button className="btn btn-primary btn-lg" onClick={onAuth}>Create your account</button></div><i className="bi bi-passport gate-icon" /></div></section></main>;
  return <main className="planner-page"><section className="container"><div className="planner-heading"><div><p className="eyebrow text-primary">YOUR TRAVEL DESK</p><h1>Good to see you, {user.name.split(' ')[0]}.</h1><p>{trips.length ? `You have ${trips.length} ${trips.length === 1 ? 'journey' : 'journeys'} waiting to unfold.` : 'Where would you like to go next?'}</p></div><span className="journey-counter"><i className="bi bi-airplane" /> {trips.length} saved</span></div><div className="row g-4 g-xl-5"><div className="col-lg-5"><TripForm form={form} setForm={setForm} toggleInterest={toggleInterest} saveTrip={saveTrip} saving={saving} /></div><div className="col-lg-7"><div className="journeys-head"><div><p className="eyebrow text-primary mb-1">UPCOMING JOURNEYS</p><h2>Your map is open.</h2></div></div>{loading ? <div className="empty-state"><div className="spinner-border text-primary" /><p>Finding your journeys…</p></div> : trips.length ? <div className="trip-list">{trips.map((trip, index) => <TripCard trip={trip} index={index} onInsight={onInsight} loading={insightLoading === trip.id} onDelete={onDelete} key={trip.id} />)}</div> : <div className="empty-state"><i className="bi bi-pin-map fs-1" /><h3>Your first pin awaits</h3><p>Add a destination and we’ll help you give it shape.</p></div>}</div></div></section></main>;
}

function TripForm({ form, setForm, toggleInterest, saveTrip, saving }) {
  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const duration = form.startDate && form.endDate && form.endDate >= form.startDate ? dayCount(form) : null;
  return <section className="plan-card">
    <div className="section-heading"><span>01</span><div><p className="eyebrow text-primary mb-1">PLAN A JOURNEY</p><h2>Where to next?</h2></div></div>
    <form className="mt-4" onSubmit={saveTrip}>
      <label className="form-label" htmlFor="trip-title">Name this trip</label><input id="trip-title" className="form-control" placeholder="e.g. Goa getaway" value={form.title} onChange={(e) => update('title', e.target.value)} required maxLength="120" />
      <label className="form-label mt-3" htmlFor="trip-origin">Starting from</label><input id="trip-origin" className="form-control" placeholder="Mumbai" value={form.origin} onChange={(e) => update('origin', e.target.value)} required maxLength="100" />
      <div className="row g-3 mt-0"><div className="col-sm-7"><label className="form-label" htmlFor="trip-city">Destination</label><input id="trip-city" className="form-control" placeholder="Goa" value={form.city} onChange={(e) => update('city', e.target.value)} required maxLength="100" /></div><div className="col-sm-5"><label className="form-label" htmlFor="trip-country">Country</label><input id="trip-country" className="form-control" placeholder="India" value={form.country} onChange={(e) => update('country', e.target.value)} required maxLength="100" /></div></div>
      <div className="row g-3 mt-0"><div className="col-sm-6"><label className="form-label" htmlFor="start-date">Depart</label><input id="start-date" type="date" className="form-control" value={form.startDate} onChange={(e) => update('startDate', e.target.value)} required /></div><div className="col-sm-6"><label className="form-label" htmlFor="end-date">Return</label><input id="end-date" type="date" min={form.startDate || undefined} className="form-control" value={form.endDate} onChange={(e) => update('endDate', e.target.value)} required /></div></div>
      {duration && <p className="form-text mt-2">{duration} {duration === 1 ? 'day' : 'days'} including departure and return · {Math.max(duration - 1, 0)} nights</p>}
      <div className="row g-3 mt-0"><div className="col-sm-6"><label className="form-label" htmlFor="adults">Adults</label><select id="adults" className="form-select" value={form.adults} onChange={(e) => update('adults', Number(e.target.value))}>{Array.from({ length: 20 - form.children }, (_, index) => index + 1).map((count) => <option value={count} key={count}>{count} {count === 1 ? 'adult' : 'adults'}</option>)}</select></div><div className="col-sm-6"><label className="form-label" htmlFor="children">Children</label><select id="children" className="form-select" value={form.children} onChange={(e) => update('children', Number(e.target.value))}>{Array.from({ length: 21 - form.adults }, (_, count) => <option value={count} key={count}>{count} {count === 1 ? 'child' : 'children'}</option>)}</select></div></div>
      <small className="form-text">{form.adults + form.children} total travelers (maximum 20).</small>
      <div className="mt-3"><label className="form-label" htmlFor="trip-budget">Total budget (₹)</label><input id="trip-budget" type="number" min="1" max="9999999999" step="0.01" className="form-control" placeholder="e.g. 30000" value={form.budget} onChange={(e) => update('budget', e.target.value)} required /></div>
      <small className="form-text">Budget is for the whole group and the entire trip, in Indian rupees.</small>
      <fieldset className="mt-4"><legend className="form-label">What calls to you?</legend><div className="interest-list">{interestChoices.map((interest) => <button className={`interest-chip ${form.interests.includes(interest) ? 'selected' : ''}`} type="button" aria-pressed={form.interests.includes(interest)} onClick={() => toggleInterest(interest)} key={interest}>{interest}</button>)}</div></fieldset>
      <button className="btn btn-primary w-100 py-3 mt-4" type="submit" disabled={saving}>{saving ? 'Saving your trip…' : <><i className="bi bi-plus-lg me-2" />Add to my journeys</>}</button>
    </form>
  </section>;
}

function TripCard({ trip, index, onInsight, loading, onDelete }) { return <article className="trip-card"><div className={`trip-medallion medallion-${index % 3}`}>{trip.city.slice(0, 1)}</div><div className="trip-info"><div className="d-flex justify-content-between gap-3"><div><p className="trip-place"><i className="bi bi-geo-alt-fill" /> {trip.city}, {trip.country}</p><h3>{trip.title}</h3></div><button className="delete-button" onClick={() => onDelete(trip.id)} aria-label={`Delete ${trip.title}`}><i className="bi bi-trash3" /></button></div><div className="trip-meta"><span><i className="bi bi-calendar3" /> {dateRange(trip)}</span><span><i className="bi bi-moon-stars" /> {dayCount(trip)} days</span><span><i className="bi bi-people" /> {trip.travelers} {trip.travelers === 1 ? 'traveler' : 'travelers'}{trip.adults != null && trip.children != null ? ` · ${trip.adults} ${trip.adults === 1 ? 'adult' : 'adults'}, ${trip.children} ${trip.children === 1 ? 'child' : 'children'}` : ''}</span></div><div className="trip-actions"><div className="trip-tags">{trip.interests.map((interest) => <span key={interest}>{interest}</span>)}</div><button className="btn btn-outline-primary btn-sm" onClick={() => onInsight(trip)} disabled={loading}>{loading ? 'Thinking…' : 'See trip idea'}</button></div></div></article>; }

function AuthModal({ mode, form, setForm, saving, onSubmit, onClose, onSwitch }) { const signUp = mode === 'signup'; const update = (field, value) => setForm((current) => ({ ...current, [field]: value })); return <div className="overlay" onMouseDown={onClose}><section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title" onMouseDown={(event) => event.stopPropagation()}><button className="modal-close" onClick={onClose} aria-label="Close"><i className="bi bi-x-lg" /></button><span className="brand-icon mb-4"><i className="bi bi-compass-fill" /></span><p className="eyebrow text-primary">{signUp ? 'JOIN THE JOURNEY' : 'WELCOME BACK'}</p><h2 id="auth-title">{signUp ? 'Start somewhere beautiful.' : 'Your map is waiting.'}</h2><p className="modal-intro">{signUp ? 'Create a free account to save and shape every trip.' : 'Log in to return to your saved journeys.'}</p><form onSubmit={onSubmit}>{signUp && <div className="mb-3"><label className="form-label" htmlFor="account-name">Your name</label><input id="account-name" className="form-control" value={form.name} onChange={(e) => update('name', e.target.value)} required maxLength="80" /></div>}<div className="mb-3"><label className="form-label" htmlFor="account-email">Email address</label><input id="account-email" type="email" className="form-control" value={form.email} onChange={(e) => update('email', e.target.value)} required /></div><div className="mb-4"><label className="form-label" htmlFor="account-password">Password</label><input id="account-password" type="password" className="form-control" minLength="8" value={form.password} onChange={(e) => update('password', e.target.value)} required />{signUp && <small className="form-text">Use at least 8 characters.</small>}</div><button className="btn btn-primary w-100 py-3" disabled={saving} type="submit">{saving ? 'One moment…' : signUp ? 'Create account' : 'Log in'}</button></form><p className="switch-copy">{signUp ? 'Already travelling with us?' : 'New to Voyage?'} <button onClick={onSwitch}>{signUp ? 'Log in' : 'Create an account'}</button></p></section></div>; }

function InsightModal({ insight, onClose }) {
  const { trip, data } = insight;
  const [question, setQuestion] = useState('');
  const [answers, setAnswers] = useState([]);
  const [asking, setAsking] = useState(false);
  const [assistantError, setAssistantError] = useState('');
  const money = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  async function askAssistant(event) {
    event.preventDefault();
    const text = question.trim();
    if (!text) return;
    setAsking(true);
    setAssistantError('');
    try {
      const result = await tripApi.ask(trip.id, text);
      setAnswers((current) => [...current, { question: text, answer: result.answer }]);
      setQuestion('');
    } catch (error) { setAssistantError(error.message); }
    finally { setAsking(false); }
  }
  const bookingSearch = (area) => {
    const params = new URLSearchParams({ ss: `${area}, ${trip.city}, ${trip.country}`, no_rooms: String(Math.ceil(trip.travelers / 2)) });
    if (trip.adults != null && trip.children != null) {
      params.set('group_adults', String(trip.adults));
      params.set('group_children', String(trip.children));
    }
    if (trip.startDate !== trip.endDate) { params.set('checkin', trip.startDate); params.set('checkout', trip.endDate); }
    return `https://www.booking.com/searchresults.html?${params}`;
  };
  return <div className="overlay" onMouseDown={onClose}><section className="insight-modal" role="dialog" aria-modal="true" aria-labelledby="idea-title" onMouseDown={(event) => event.stopPropagation()}>
    <button className="modal-close" onClick={onClose} aria-label="Close"><i className="bi bi-x-lg" /></button>
    <p className="eyebrow text-primary">YOUR AI TRIP PLAN · {dayCount(trip)} DAYS</p><h2 id="idea-title">{trip.title}</h2><p className="modal-intro">{data.summary}</p>
    <p className="insight-disclaimer">AI suggestions and costs are estimates, not live prices. Verify places, travel times, hotel availability and prices before booking.</p>
    <div className="budget-panel"><div className="budget-heading"><div><span>ESTIMATED TOTAL FOR {trip.travelers} {trip.travelers === 1 ? 'TRAVELER' : 'TRAVELERS'}</span><strong>{money(data.budgetEstimate.total)}</strong></div>{data.budgetEstimate.target != null && <span className={`budget-status ${data.budgetEstimate.withinBudget ? 'within' : 'over'}`}>{data.budgetEstimate.withinBudget ? 'Within' : 'Over'} {money(data.budgetEstimate.target)} target</span>}</div><div className="budget-grid">{[['Transport', 'transport'], ['Stay', 'accommodation'], ['Food', 'food'], ['Activities', 'activities'], ['Other', 'miscellaneous']].map(([label, key]) => <div key={key}><span>{label}</span><strong>{money(data.budgetEstimate[key])}</strong></div>)}</div><p>{data.budgetEstimate.assumptions}</p></div>
    <div className="insight-section"><h3><i className="bi bi-signpost-2 me-2" />Getting there</h3><p>{data.travelNotes}</p></div>
    <div className="insight-section"><h3><i className="bi bi-calendar3 me-2" />Your day-by-day plan</h3><div className="day-list">{data.days.map((day) => <div className="day-plan" key={day.day}><span>{String(day.day).padStart(2, '0')}</span><div><h3>{day.title}</h3><ul>{day.activities.map((activity) => <li key={activity}>{activity}</li>)}</ul></div></div>)}</div></div>
    <div className="insight-section"><h3><i className="bi bi-house-door me-2" />Where to stay</h3><p>Explore suggested areas and check real hotels for your dates. Confirm traveler details and children’s ages on the booking site.</p><div className="stay-list">{data.stayAreas.map((stay) => <div className="stay-card" key={stay.area}><div><strong>{stay.area}</strong><p>{stay.reason}</p></div><a href={bookingSearch(stay.area)} target="_blank" rel="noopener noreferrer">Search hotels</a></div>)}</div></div>
    <div className="insight-section"><h3><i className="bi bi-cup-hot me-2" />Local food to try</h3><div className="food-grid">{data.foods.map((food) => <div key={food.name}><strong>{food.name}</strong><p>{food.description}</p></div>)}</div></div>
    <div className="insight-section assistant-panel"><h3><i className="bi bi-chat-dots me-2" />Ask your travel assistant</h3><p>Ask a question about this trip. Include context in each question; previous questions are not sent to the assistant.</p><div className="assistant-answers" aria-live="polite">{answers.map((entry, index) => <div key={index}><strong>{entry.question}</strong><p>{entry.answer}</p></div>)}</div>{assistantError && <p role="alert" className="text-danger">{assistantError}</p>}<form onSubmit={askAssistant}><label htmlFor="assistant-question" className="form-label">Your question</label><textarea id="assistant-question" className="form-control" rows="2" maxLength="500" value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="What can we do on a rainy day?" required /><button className="btn btn-primary mt-2" type="submit" disabled={asking}>{asking ? 'Thinking…' : 'Ask assistant'}</button></form></div>
    <div className="packing-box"><i className="bi bi-backpack2" /><div><strong>Pack lightly, travel deeply.</strong><span>{data.packingTips.join(' · ')}</span></div></div>
  </section></div>;
}

