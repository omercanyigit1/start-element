import {LitElement, html, css} from 'lit';
import {t, i18n} from '../i18n.js';

class NavBar extends LitElement {
  static properties = { lang: {type: String} };
  static styles = css`
    :host { display:block; background:#fff; color:var(--color-text); box-shadow:var(--shadow-sm); position:sticky; top:0; z-index:10; }
    header { display:flex; align-items:center; gap:var(--space-4); padding:var(--space-2) var(--space-4); margin:0 auto; }
    .logo { display:flex; align-items:center; gap:6px; font-weight:600; color:var(--color-primary); letter-spacing:.5px; font-size:13px; }
    nav { display:flex; align-items:center; gap:var(--space-4); }
    a { color:var(--color-primary); text-decoration:none; font-weight:500; font-size:11px; display:inline-flex; align-items:center; gap:4px; padding:4px 0; }
    a:hover { text-decoration:underline; }
    .grow { flex:1; }
  .actions { display:flex; align-items:center; gap:var(--space-3); }
  .toggle-theme { background:#fff; color:var(--color-primary); border:1px solid var(--color-primary); }
  .toggle-theme:hover { background:var(--color-primary); color:#fff; }
  button { font:inherit; }
  .lang { }
    @media (max-width:700px){ header { flex-wrap:wrap; } nav { order:3; width:100%; } }
  `;

  constructor() { super(); this.lang = i18n.lang; }

  render() {
    const langToggle = this.lang === 'en' ? 'TR' : 'EN';
    return html`
      <header>
        <div class="logo">ING</div>
        <span class="grow"></span>
        <div class="actions">
           <a href="/employees">👤 ${t('employees')}</a>
          <a href="/employees/new">＋ ${t('addEmployee')}</a>
          <button class="btn outline lang" @click=${this._toggleLang}>${langToggle}</button>
        </div>
      </header>
    `;
  }
  _toggleLang() { this.dispatchEvent(new CustomEvent('change-lang',{detail:{lang:this.lang==='en'?'tr':'en'}, bubbles:true, composed:true})); }
}
customElements.define('nav-bar', NavBar);
