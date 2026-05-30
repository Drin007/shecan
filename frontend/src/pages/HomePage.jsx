import React, { useState } from 'react';
import api from '../utils/api';
import './HomePage.css';

const validate = (fields) => {
  const errors = {};
  if (!fields.name.trim()) errors.name = 'Name is required';
  else if (fields.name.trim().length < 2) errors.name = 'Name must be at least 2 characters';
  else if (!/^[a-zA-Z\s'-]+$/.test(fields.name)) errors.name = "Only letters, spaces, hyphens, apostrophes allowed";

  if (!fields.email.trim()) errors.email = 'Email is required';
  else if (!/^\S+@\S+\.\S+$/.test(fields.email)) errors.email = 'Enter a valid email address';

  if (!fields.message.trim()) errors.message = 'Message is required';
  else if (fields.message.trim().length < 10) errors.message = 'Message must be at least 10 characters';
  else if (fields.message.trim().length > 2000) errors.message = 'Message cannot exceed 2000 characters';

  return errors;
};

export default function HomePage() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [serverMessage, setServerMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (touched[name]) {
      const newErrors = validate({ ...form, [name]: value });
      setErrors(prev => ({ ...prev, [name]: newErrors[name] }));
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    const newErrors = validate(form);
    setErrors(prev => ({ ...prev, [name]: newErrors[name] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ name: true, email: true, message: true });
    const validationErrors = validate(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setStatus('loading');
    try {
      const res = await api.post('/contact', form);
      setServerMessage(res.data.message);
      setStatus('success');
      setForm({ name: '', email: '', message: '' });
      setTouched({});
      setErrors({});
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.message ||
        'Something went wrong. Please try again.';
      setServerMessage(msg);
      setStatus('error');
    }
  };

  const charCount = form.message.length;

  return (
    <div className="home">

      <nav className="nav">
        <div className="container nav__inner">
          <div className="nav__brand">
            <span className="nav__logo">✿</span>
            <span className="nav__name">She Can Foundation</span>
          </div>
          <a href="/admin/login" className="nav__admin-link">Admin →</a>
        </div>
      </nav>


      <section className="hero">
        <div className="hero__bg">
          <div className="hero__circle hero__circle--1" />
          <div className="hero__circle hero__circle--2" />
          <div className="hero__circle hero__circle--3" />
        </div>
        <div className="container hero__content">
          <span className="hero__tag">Empowering Women Since 2015</span>
          <h1 className="hero__title">
            She Can.<br />
            <em>You Can.</em><br />
            <span>We Can.</span>
          </h1>
          <p className="hero__subtitle">
            Building a world where every woman has the tools, community, and courage
            to achieve her fullest potential.
          </p>
          <a href="#contact" className="btn btn--primary">Get in Touch</a>
        </div>
      </section>

      <section className="stats">
        <div className="container stats__grid">
          {[
            { n: '1,20,000+', label: 'Women Empowered' },
            { n: '100+',   label: 'Volunteers' },
            { n: '5+',    label: 'Regional States Covered' },
            { n: '99%',    label: 'Support Success Rate' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <span className="stat-card__number">{s.n}</span>
              <span className="stat-card__label">{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="contact-section" id="contact">
        <div className="container contact-section__inner">
          <div className="contact-section__info">
            <span className="section-tag">Contact Us</span>
            <h2 className="section-title">Let's Start a Conversation</h2>
            <p className="section-desc">
              Whether you want to volunteer, donate, collaborate, or simply learn more —
              we'd love to hear from you.
            </p>
            <div className="contact-details">
              {[
                { icon: '📧', label: 'Email', value: 'president@shecanfoundation.org' },
                { icon: '📞', label: 'Phone', value: '+91 8283841830' },
              ].map(d => (
                <div key={d.label} className="contact-detail">
                  <span className="contact-detail__icon">{d.icon}</span>
                  <div>
                    <span className="contact-detail__label">{d.label}</span>
                    <span className="contact-detail__value">{d.value}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="form-card">
            {status === 'success' ? (
              <div className="success-state">
                <div className="success-state__icon">🌸</div>
                <h3 className="success-state__title">Form Submitted Successfully</h3>
                <p className="success-state__msg">{serverMessage}</p>
                <button className="btn btn--primary" onClick={() => setStatus('idle')}>
                  Send Another Message
                </button>
              </div>
            ) : (
              <form className="form" onSubmit={handleSubmit} noValidate>
                <h3 className="form__title">Send Us a Message</h3>

                {/* Name */}
                <div className={`form__group ${errors.name && touched.name ? 'form__group--error' : ''} ${!errors.name && touched.name ? 'form__group--valid' : ''}`}>
                  <label className="form__label" htmlFor="name">Full Name <span className="form__required">*</span></label>
                  <input
                    id="name" name="name" type="text" className="form__input"
                    placeholder="Arti Kunjan"
                    value={form.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-describedby={errors.name ? 'name-error' : undefined}
                  />
                  {errors.name && touched.name && <span className="form__error" id="name-error">⚠ {errors.name}</span>}
                </div>

                <div className={`form__group ${errors.email && touched.email ? 'form__group--error' : ''} ${!errors.email && touched.email ? 'form__group--valid' : ''}`}>
                  <label className="form__label" htmlFor="email">Email Address <span className="form__required">*</span></label>
                  <input
                    id="email" name="email" type="email" className="form__input"
                    placeholder="arti12@example.com"
                    value={form.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                  />
                  {errors.email && touched.email && <span className="form__error" id="email-error">⚠ {errors.email}</span>}
                </div>

                <div className={`form__group ${errors.message && touched.message ? 'form__group--error' : ''} ${!errors.message && touched.message ? 'form__group--valid' : ''}`}>
                  <label className="form__label" htmlFor="message">Message <span className="form__required">*</span></label>
                  <textarea
                    id="message" name="message" className="form__textarea"
                    placeholder="Tell us how we can help, or how you'd like to get involved..."
                    rows={5}
                    value={form.message}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-describedby={errors.message ? 'message-error' : undefined}
                  />
                  <div className="form__meta">
                    {errors.message && touched.message && <span className="form__error" id="message-error">⚠ {errors.message}</span>}
                    <span className={`form__char-count ${charCount > 1900 ? 'form__char-count--warn' : ''}`}>{charCount}/2000</span>
                  </div>
                </div>

                {status === 'error' && (
                  <div className="form__server-error">{serverMessage}</div>
                )}

                <button type="submit" className="btn btn--primary btn--full" disabled={status === 'loading'}>
                  {status === 'loading' ? (
                    <><span className="btn__spinner" />Sending...</>
                  ) : 'Send Message ✿'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="container footer__inner">
          <div className="footer__brand">
            <span className="nav__logo">✿</span>
            <span>She Can Foundation</span>
          </div>
          <p className="footer__copy">© {new Date().getFullYear()} She Can Foundation. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
