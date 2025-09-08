import {LitElement, html, css} from 'lit';
import {Router} from '@vaadin/router';
import './components/nav-bar.js';
import './pages/employee-list.js';
import './pages/employee-form.js';
import {i18n} from './i18n.js';

export class AppShell extends LitElement {
  static properties = {
    lang: {type: String, reflect: true}
  };

  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      font-family: system-ui, Arial, sans-serif;
    }
  main { flex: 1; padding: var(--space-5); }
  `;

  constructor() {
    super();
    this.lang = document.documentElement.lang || 'en';
  }

  firstUpdated() {
    const outlet = this.renderRoot.getElementById('outlet');
    const router = new Router(outlet);
    router.setRoutes([
      {path: '/', component: 'employee-list'},
      {path: '/employees', component: 'employee-list'},
      {path: '/employees/new', component: 'employee-form'},
      {path: '/employees/:id', component: 'employee-form'},
      {path: '(.*)', action: () => (outlet.innerHTML = '<p>Not found</p>')}
    ]);
  }

  updated(changed) {
    if (changed.has('lang')) {
      i18n.setLang(this.lang);
    }
  }

  render() {
    return html`
      <nav-bar .lang=${this.lang} @change-lang=${this._toggleLang}></nav-bar>
      <main>
        <div class="container" id="outlet" aria-live="polite"></div>
      </main>
    `;
  }

  _toggleLang(e) {
    this.lang = e.detail.lang;
  }
}

customElements.define('app-shell', AppShell);
