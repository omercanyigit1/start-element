import {LitElement, html, css} from 'lit';

/** Reusable icon button (size 28 circle) */
class IconBtn extends LitElement {
  static properties = {variant:{type:String}};
  static styles = css`
    :host { display:inline-flex; }
    button { width:28px; height:28px; display:inline-flex; align-items:center; justify-content:center; border:none; background:none; color:var(--color-primary); border-radius:50%; cursor:pointer; transition:var(--transition-fast); }
    button:hover { background:var(--table-row-hover); }
    button.danger { color:var(--color-danger); }
    button.danger:hover { background:rgba(217,72,15,.08); }
  button:focus-visible { outline:2px solid var(--color-primary); outline-offset:2px; }
    svg { width:14px; height:14px; stroke:currentColor; }
  `;
  constructor(){ super(); this.variant=''; }
  render(){ return html`<button class=${this.variant} part="button" @click=${()=>this.dispatchEvent(new CustomEvent('icon-click',{bubbles:true,composed:true}))}><slot></slot></button>`; }
}
customElements.define('icon-btn', IconBtn);
