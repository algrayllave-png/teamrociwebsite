import { useEffect, useMemo, useState } from 'react'
import './App.css'

const initialMembers = [
  { id: 1, name: 'Miguel Santos', role: 'President', initials: 'MS', color: '#b96f4d' },
  { id: 2, name: 'Daniela Cruz', role: 'Vice President', initials: 'DC', color: '#627d98' },
  { id: 3, name: 'Sophia Reyes', role: 'Secretary', initials: 'SR', color: '#7b8c66' },
  { id: 4, name: 'James Navarro', role: 'Treasurer', initials: 'JN', color: '#9a7b63' },
  { id: 5, name: 'Andrea Ramos', role: 'Membership Officer', initials: 'AR', color: '#7d718e' },
  { id: 6, name: 'Liam Mendoza', role: 'Events Officer', initials: 'LM', color: '#c08b67' },
  { id: 7, name: 'Mika Torres', role: 'Community Officer', initials: 'MT', color: '#718d72' },
]

const initialEvents = [
  { id: 1, title: 'Community Gathering', date: '2026-12-05', time: '6:00 PM', location: 'Main Community Hall' },
  { id: 2, title: 'Volunteer Day', date: '2026-12-12', time: '9:00 AM', location: 'Riverside Park' },
  { id: 3, title: 'Year-End Celebration', date: '2026-12-20', time: '5:30 PM', location: 'Civic Centre' },
]

const initialContact = {
  email: 'hello@teamroci.org',
  phone: '(555) 123-4567',
  address: '123 Community Lane'
}

function loadSaved(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) || fallback } catch { return fallback }
}

function formatDate(value) {
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' })
    .format(new Date(`${value}T12:00:00`))
}

export default function App() {
  const [page, setPage] = useState('Home')
  const [members, setMembers] = useState(() => loadSaved('members', initialMembers))
  const [events, setEvents] = useState(() => loadSaved('events', initialEvents))
  const [contact, setContact] = useState(() => loadSaved('contact', initialContact))
  const [siteBackgrounds, setSiteBackgrounds] = useState(() => {
    const saved = loadSaved('siteBackgrounds', null)
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) return saved
    const homeBackground = loadSaved('siteBackground', '')
    return homeBackground ? { Home: homeBackground } : {}
  })
  const [adminOpen, setAdminOpen] = useState(false)
  const [loggedIn, setLoggedIn] = useState(false)
  const [loginError, setLoginError] = useState(false)
  const [search, setSearch] = useState('')
  const [eventIndex, setEventIndex] = useState(0)
  const [latestEventIndex, setLatestEventIndex] = useState(0)

  const latestUploadTime = events.reduce((latest, event) => Math.max(latest, Number(event.uploadedAt) || 0), 0)
  const latestUploadDay = latestUploadTime ? new Date(latestUploadTime).toDateString() : null
  const latestEvents = events.filter(event => latestUploadDay
    ? event.uploadedAt && new Date(event.uploadedAt).toDateString() === latestUploadDay
    : !event.uploadedAt
  )
  const featuredEvent = latestEvents[latestEventIndex] || latestEvents[0]

  useEffect(() => {
    if (eventIndex >= events.length && events.length > 0) setEventIndex(0)
    if (latestEventIndex >= latestEvents.length) setLatestEventIndex(0)
  }, [events.length, eventIndex, latestEvents.length, latestEventIndex])

  useEffect(() => {
    if (latestEvents.length < 2) return
    const timer = window.setInterval(() => {
      setLatestEventIndex(index => (index + 1) % latestEvents.length)
    }, 5000)
    return () => window.clearInterval(timer)
  }, [latestEvents.length])

  useEffect(() => {
    if (events.length < 2) return
    const timer = window.setInterval(() => {
      setEventIndex(index => (index + 1) % events.length)
    }, 5000)
    return () => window.clearInterval(timer)
  }, [events.length])

  const save = (key, value, setter) => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
      setter(value)
    } catch (error) {
      alert('The image could not be saved. Please use a smaller photo (under 2 MB).')
      console.error('Unable to save website data:', error)
    }
  }

  const addEvent = (data) => {
    const id = Date.now()
    const newEvent = { id, title: data.title, date: data.date, time: data.time, location: data.location, image: data.image, uploadedAt: id }
    save('events', [...events, newEvent], setEvents)
    setLatestEventIndex(0)
  }

  const updateEvent = (id, data) => {
    save('events', events.map(event => event.id === id ? { ...event, ...data, uploadedAt: Date.now() } : event), setEvents)
    setLatestEventIndex(0)
  }

  const deleteEvent = (id) => {
    save('events', events.filter(event => event.id !== id), setEvents)
    setLatestEventIndex(0)
  }

  const filteredMembers = useMemo(() => members.filter(member =>
    `${member.name} ${member.role}`.toLowerCase().includes(search.toLowerCase())
  ), [members, search])

  const navigate = (next) => {
    setPage(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const previousEvent = () => setEventIndex(index => events.length ? (index - 1 + events.length) % events.length : 0)
  const nextEvent = () => setEventIndex(index => events.length ? (index + 1) % events.length : 0)

  return (
    <div className="site-shell" style={{ '--site-background': siteBackgrounds[page] ? `linear-gradient(rgba(244, 246, 248, 0.2), rgba(244, 246, 248, 0.2)), url("${siteBackgrounds[page]}")` : 'none' }}>
      <header className="header">
        <button className="brand" onClick={() => setAdminOpen(true)} aria-label="Open admin login">
          <span className="brand-mark"><img src={`${import.meta.env.BASE_URL}logo.jpg`} alt="TEAM ROCI logo" /></span>
          <span><strong>TEAM ROCI</strong><small>ADMIN LOGIN</small></span>
        </button>
        <nav aria-label="Main navigation">
          {['Home', 'Members', 'Events', 'About', 'Contact'].map(item => (
            <button key={item} className={page === item ? 'active' : ''} onClick={() => navigate(item)}>{item}</button>
          ))}
        </nav>
      </header>

      <main>
        <div className="page-stage" key={page}>
        {page === 'Home' && (
          <>
            <section className="hero">
              <div className="hero-copy">
                <p className="eyebrow">Welcome to TEAM ROCI</p>
                <h1>People, purpose,<br />and <em>community.</em></h1>
                <p>Discover our latest activities and connect with the people shaping our shared future.</p>
              </div>
            </section>

            <section className="home-grid">
              <div>
                <div className="section-heading"><div><p className="eyebrow">The latest</p><h2>Latest post</h2></div><button onClick={() => navigate('Events')}>View all →</button></div>
                {featuredEvent ? <div className="event-carousel" aria-label="Latest event uploads">
                  <article className="featured-event" key={featuredEvent.id}>
                    {featuredEvent.image ? <img src={featuredEvent.image} alt={featuredEvent.title} /> : <div className="event-placeholder"><span>Event</span></div>}
                    <div className="featured-event-copy">
                      <time>{formatDate(featuredEvent.date)}</time>
                      <h3>{featuredEvent.title}</h3>
                      <p>Event · {featuredEvent.location}</p>
                    </div>
                  </article>
                  {latestEvents.length > 1 && <>
                    <button className="carousel-arrow carousel-prev" type="button" onClick={() => setLatestEventIndex(index => (index - 1 + latestEvents.length) % latestEvents.length)} aria-label="Previous event">‹</button>
                    <button className="carousel-arrow carousel-next" type="button" onClick={() => setLatestEventIndex(index => (index + 1) % latestEvents.length)} aria-label="Next event">›</button>
                    <div className="carousel-dots">{latestEvents.map((event, index) => <button key={event.id} type="button" className={index === latestEventIndex ? 'active' : ''} onClick={() => setLatestEventIndex(index)} aria-label={`Show ${event.title}`} />)}</div>
                  </>}
                </div> : <div className="empty-state"><h3>No events yet</h3></div>}
              </div>

              <aside className="events-panel">
                <p className="eyebrow">What’s coming</p><h2>Upcoming events</h2>
                <div className="event-list">
                  {events.slice(0, 4).map(event => {
                    const date = new Date(`${event.date}T12:00:00`)
                    return <div className="event-row" key={event.id}><time><strong>{date.getDate()}</strong><span>{date.toLocaleString('en', { month: 'short' })}</span></time><div><h3>{event.title}</h3><p>{event.time} · {event.location}</p></div></div>
                  })}
                </div>
                <button className="text-button" onClick={() => navigate('Events')}>See full calendar →</button>
              </aside>
            </section>
          </>
        )}

        {page === 'Members' && (
          <section className="page-section members-section">
            <div className="search-row">
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search members or roles" />
            </div>

            {filteredMembers.length > 0 ? (
              <div className="org-chart" role="tree" aria-label="TEAM ROCI organization chart">
                {filteredMembers[0] && (
                  <div className="org-top">
                    <OrgCard member={filteredMembers[0]} level="lead" />
                  </div>
                )}

                {filteredMembers.length > 1 && (
                  <>
                    <div className="org-connector leader-connector" aria-hidden="true"><span /></div>
                    <div className="org-level org-level-executive">
                      {filteredMembers.slice(1, 2).map(member => <OrgCard key={member.id} member={member} level="executive" />)}
                    </div>
                    {filteredMembers.length > 2 && (
                      <>
                        <div className="org-connector team-connector" aria-hidden="true"><span /></div>
                        <div className="org-level org-level-team">
                          {filteredMembers.slice(2).map(member => <OrgCard key={member.id} member={member} />)}
                        </div>
                      </>
                    )}
                  </>
                )}
              </div>
            ) : (
              <div className="empty-state"><h3>No members found</h3><p>Try searching a different name or role.</p></div>
            )}
          </section>
        )}

        {page === 'Events' && (
          <section className="page-section"><div className="page-header"><p className="eyebrow">Calendar</p><h1>Upcoming events</h1><p>Gather, participate, and make a difference.</p></div>
            <div className="event-cards">{events.map(event => <article className="event-card" key={event.id}>{event.image && <img className="event-card-image" src={event.image} alt={event.title} />}<div className="event-card-copy"><time>{formatDate(event.date)}</time><h3>{event.title}</h3><p>{event.time} · {event.location}</p></div></article>)}</div>
          </section>
        )}

        {page === 'About' && (
          <section className="page-section"><div className="page-header"><p className="eyebrow">Who we are</p><h1>Mission & goals</h1></div>
            <div className="about-layout"><div className="mission-card"><p className="eyebrow">Our mission</p><h2>Building a stronger, kinder community for everyone.</h2><p>We bring people together through service, connection, and shared opportunity.</p></div><div className="goals"><h3>What we are working toward</h3>{['Inclusive participation', 'Youth and family support', 'Community service projects', 'Transparent communication'].map((goal, i) => <div key={goal}><span>0{i + 1}</span><p>{goal}</p></div>)}</div></div>
          </section>
        )}

        {page === 'Contact' && (
          <section className="page-section"><div className="page-header"><p className="eyebrow">Get in touch</p><h1>Contact our team</h1></div>
            <div className="contact-layout"><div><h2>We’d love to hear from you.</h2><p><strong>Email:</strong> {contact.email}</p><p><strong>Phone:</strong> {contact.phone}</p><p><strong>Address:</strong> {contact.address}</p></div><form onSubmit={e => e.preventDefault()}><label>Name<input required placeholder="Your name" /></label><label>Email<input required type="email" placeholder="you@example.com" /></label><label>Message<textarea required placeholder="How can we help?" /></label><button className="primary" type="submit">Send message</button></form></div>
          </section>
        )}
        </div>
      </main>

      <footer><div className="brand footer-brand"><span className="brand-mark"><img src={`${import.meta.env.BASE_URL}logo.jpg`} alt="" /></span><span><strong>TEAM ROCI</strong><small>COMMUNITY ASSOCIATION</small></span></div><p>© 2026 TEAM ROCI Community Association</p></footer>

      {adminOpen && <div className="modal-backdrop" onMouseDown={() => setAdminOpen(false)}><div className="admin-modal" onMouseDown={e => e.stopPropagation()}><button className="close" onClick={() => setAdminOpen(false)}>×</button>
        {!loggedIn ? <form className="login-form" onSubmit={e => {
          e.preventDefault()
          const password = e.currentTarget.elements.password.value
          if (password === 'admin123') {
            setLoginError(false)
            setLoggedIn(true)
          } else {
            setLoginError(true)
          }
        }}><p className="eyebrow">Administration</p><h2>Admin sign in</h2><label>Password<input name="password" type="password" required placeholder="Enter password" /></label>{loginError && <p className="login-error" role="alert">Incorrect password. Please try again.</p>}<button className="primary" type="submit">Sign in</button><small>Demo password: admin123</small></form> : <div className="admin-dashboard"><div className="admin-title"><div><p className="eyebrow">Content manager</p><h2>Welcome, administrator</h2></div><button className="text-button" onClick={() => setLoggedIn(false)}>Sign out</button></div>
          <AdminSection title="Page backgrounds" button="Add background" items={Object.entries(siteBackgrounds).filter(([, image]) => image).map(([targetPage, image]) => ({ id: targetPage, page: targetPage, title: `${targetPage} background`, image }))} getLabel={item => item.title} onUpdate={(id, data) => { const nextBackgrounds = { ...siteBackgrounds }; if (id !== data.page) delete nextBackgrounds[id]; nextBackgrounds[data.page] = data.image; save('siteBackgrounds', nextBackgrounds, setSiteBackgrounds) }} onDelete={id => { const nextBackgrounds = { ...siteBackgrounds }; delete nextBackgrounds[id]; save('siteBackgrounds', nextBackgrounds, setSiteBackgrounds) }} onSubmit={data => save('siteBackgrounds', { ...siteBackgrounds, [data.page]: data.image }, setSiteBackgrounds)} fields={[[ 'page', 'Choose page', ['Home', 'Members', 'Events', 'About', 'Contact'] ], [ 'image', 'Upload background photo', 'file' ]]} />
            {/* <AdminSection title="Latest uploads" button="Add upload" items={updates} getLabel={item => item.title} onUpdate={(id, data) => save('updates', updates.map(item => item.id === id ? { ...item, title: data.title, category: data.category, tone: data.tone, image: data.image } : item), setUpdates)} onDelete={id => save('updates', updates.filter(item => item.id !== id), setUpdates)} onSubmit={data => save('updates', [{ id: Date.now(), title: data.title, category: data.category, date: 'Nov 26, 2026', tone: data.tone, image: data.image }, ...updates], setUpdates)} fields={[['title', 'Update title'], ['category', 'Category'], ['tone', 'Style (garden/meeting/youth)'], ['image', 'Upload picture', 'file']]} /> */}
          <AdminSection title="Members" button="Add member" items={members} getLabel={item => `${item.name} — ${item.role}`} onUpdate={(id, data) => save('members', members.map(item => item.id === id ? { ...item, name: data.name, role: data.role, image: data.image, initials: data.name.split(' ').map(x => x[0]).join('').slice(0, 2).toUpperCase() } : item), setMembers)} onDelete={id => save('members', members.filter(item => item.id !== id), setMembers)} onSubmit={data => save('members', [...members, { id: Date.now(), name: data.name, role: data.role, image: data.image, initials: data.name.split(' ').map(x => x[0]).join('').slice(0, 2).toUpperCase(), color: '#627d98' }], setMembers)} fields={[['name', 'Full name'], ['role', 'Position', ['President', 'Vice President', 'Secretary', 'Treasurer', 'Membership Officer', 'Events Officer', 'Community Officer', 'Auditor', 'Member']], ['image', 'Upload member picture', 'file']]} />
          <AdminSection title="Events" button="Add event" items={events} getLabel={item => `${item.title} — ${formatDate(item.date)}`} onUpdate={updateEvent} onDelete={deleteEvent} onSubmit={addEvent} fields={[['title', 'Event title'], ['date', 'Date'], ['time', 'Time'], ['location', 'Location'], ['image', 'Upload event picture', 'file']]} />
          <AdminSection title="Contact details" button="Save details" onSubmit={data => save('contact', { ...contact, ...data }, setContact)} fields={[['email', 'Email address'], ['phone', 'Phone number'], ['address', 'Physical address']]} />
        </div>}
      </div></div>}
    </div>
  )
}

function AdminSection({ title, button, fields, onSubmit, items = [], getLabel = () => '', onUpdate, onDelete }) {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [image, setImage] = useState('')
  const [imageName, setImageName] = useState('')

  const readImage = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      alert('Please choose a picture smaller than 2 MB.')
      event.target.value = ''
      return
    }

    setImageName(file.name)
    const reader = new FileReader()
    reader.onload = () => {
      const source = new Image()
      source.onload = () => {
        const maxSize = 1600
        const scale = Math.min(1, maxSize / Math.max(source.width, source.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(source.width * scale)
        canvas.height = Math.round(source.height * scale)
        const context = canvas.getContext('2d')
        context.drawImage(source, 0, 0, canvas.width, canvas.height)
        setImage(canvas.toDataURL('image/jpeg', 0.82))
      }
      source.onerror = () => setImage(reader.result)
      source.src = reader.result
    }
    reader.readAsDataURL(file)
  }

  const closeForm = () => {
    setOpen(false)
    setEditing(null)
    setImage('')
    setImageName('')
  }

  const startEdit = (item) => {
    setEditing(item)
    setImage(item.image || '')
    setImageName(item.image ? 'Current photo' : '')
    setOpen(true)
  }

  const deleteItem = (item) => {
    if (window.confirm(`Delete "${getLabel(item)}"?`)) onDelete(item.id)
  }

  return <section className="admin-section">
    <div><h3>{title}</h3><button className="small-button" type="button" onClick={() => open ? closeForm() : setOpen(true)}>{open ? 'Cancel' : button}</button></div>
    {open && <form onSubmit={e => {
      e.preventSubmit = true
      e.preventDefault()
      const data = Object.fromEntries(new FormData(e.currentTarget))
      if (fields.some(([name]) => name === 'image')) data.image = image || editing?.image || ''
      if (editing) onUpdate(editing.id, data)
      else onSubmit(data)
      closeForm()
    }}>
      {fields.map(([name, placeholder, options]) => {
        const currentValue = editing?.[name] || ''
        if (options === 'file') return <label className="photo-upload" key={name}><span>{placeholder}</span><input name={name} type="file" accept="image/*" onChange={readImage} /><b>{imageName || 'Choose a new photo'}</b>{image && <img src={image} alt="Selected preview" />}</label>
        if (Array.isArray(options)) return <select key={name} name={name} required aria-label={placeholder} defaultValue={currentValue || ''}><option value="" disabled>{placeholder}</option>{options.map(option => <option key={option} value={option}>{option}</option>)}</select>
        return <input key={name} name={name} required={name !== 'image'} placeholder={placeholder} defaultValue={currentValue} />
      })}
      <button className="primary small-submit" type="submit">{editing ? 'Save changes' : 'Save'}</button>
    </form>}

    {items.length > 0 && <div className="admin-item-list">
      {items.map(item => <div className="admin-item" key={item.id}><span>{getLabel(item)}</span><div><button type="button" className="admin-edit" onClick={() => startEdit(item)}>Edit</button>{onDelete && <button type="button" className="admin-delete" onClick={() => deleteItem(item)}>Delete</button>}</div></div>)}
    </div>}
  </section>
}

function OrgCard({ member, level = '' }) {
  return (
    <article className={`org-card ${level}`} role="treeitem">
      <div className="portrait" style={{ '--portrait': member.color }}>
        {member.image ? <img src={member.image} alt={member.name} /> : member.initials}
      </div>
      <div className="org-card-copy">
        <span className="org-role">{member.role}</span>
        <h3>{member.name}</h3>
      </div>
    </article>
  )
}
