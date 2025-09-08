import {LitElement, html, css} from 'lit';
import {t} from '../i18n.js';

class ConfirmDialog extends LitElement {
  static properties = { open:{type:Boolean, reflect:true}, message:{type:String}, _resolve:{state:true} };
  static styles = css`
    :host { position:fixed; inset:0; display:none; align-items:center; justify-content:center; z-index:1000; }
    :host([open]) { display:flex; }
    .backdrop { position:absolute; inset:0; background:rgba(0,0,0,.45); backdrop-filter:blur(2px); }
    .panel { position:relative; background:var(--color-surface); border:1px solid var(--color-border); border-radius:var(--radius-md); padding:22px 22px 20px; width:320px; max-width:92vw; box-shadow:0 4px 16px rgba(0,0,0,.18),0 0 0 1px rgba(0,0,0,.05); display:flex; flex-direction:column; gap:14px; animation:pop .18s var(--transition-fast); }
    @keyframes pop { from{ transform:translateY(6px); opacity:0;} to{ transform:translateY(0); opacity:1;} }
    h3 { margin:0; font-size:16px; font-weight:600; color:var(--color-primary); }
    p { margin:0; font-size:12px; line-height:1.45; color:var(--color-text); }
    .close { position:absolute; top:10px; right:10px; background:none; border:none; color:var(--color-primary); cursor:pointer; padding:4px; border-radius:var(--radius-sm); }
    .close:hover { background:var(--color-primary-soft); }
    .actions { display:flex; flex-direction:column; gap:10px; margin-top:4px; }
    /* Local button system (shadow DOM) */
    .btn { --_bg:var(--color-primary); --_fg:#fff; --_bd:var(--color-primary); background:var(--_bg); color:var(--_fg); border:1px solid var(--_bd); border-radius:var(--radius-sm); font-size:12px; line-height:1; padding:10px 16px; cursor:pointer; font-weight:500; display:inline-flex; align-items:center; justify-content:center; gap:6px; transition:var(--transition-fast); width:100%; }
    .btn:hover { filter:brightness(1.05); }
    .btn:active { transform:translateY(1px); }
    .btn.outline { --_bg:transparent; --_fg:var(--color-primary); --_bd:var(--color-primary); }
    .btn.outline:hover { background:var(--color-primary-soft); }
    .btn.danger { --_bg:var(--color-primary); --_bd:var(--color-primary); }
    .btn:focus-visible { outline:2px solid rgba(var(--color-primary-rgb),.6); outline-offset:2px; }
  `;
  constructor(){ super(); this.open=false; this.message=''; this._resolve=null; }
  show(message, variant='danger'){ this.message=message; this.open=true; this.variant=variant; return (cb)=>{ this._resolve = (val)=>{ cb && cb(val); }; }; }
  _close(result){ this.open=false; if(this._resolve){ this._resolve(result); } this._resolve=null; }
  render(){ return html`
    <div class="backdrop" @click=${()=>this._close(false)}></div>
    <div class="panel" role="dialog" aria-modal="true" aria-labelledby="title" aria-describedby="msg">
      <button class="close" aria-label="Close" @click=${()=>this._close(false)}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
      <h3 id="title">${t('areYouSure')}</h3>
      <p id="msg">${this.message}</p>
      <div class="actions">
        <button class="btn proceed ${this.variant==='danger'?'danger':''}" @click=${()=>this._close(true)}>${t('proceed')}</button>
        <button class="btn outline" @click=${()=>this._close(false)}>${t('cancel')}</button>
      </div>
    </div>`; }
}
customElements.define('confirm-dialog', ConfirmDialog);