import {LitElement, html, css} from 'lit';
import {employeeStore} from '../store.js';
import '../components/confirm-dialog.js';
import {t, I18nHostController} from '../i18n.js';

class EmployeeForm extends LitElement {
  static properties = { id: {type: String}, _mode: {state:true}, _data:{state:true}, _errors:{state:true} };
  static styles = css`
    :host { display:block; }
    .surface { background:var(--color-surface); border:1px solid var(--color-border); border-radius:var(--radius-md); padding:var(--space-5); max-width:760px; box-shadow:var(--shadow-sm); }
    h2 { margin-top:0; font-size:16px; font-weight:600; }
    form { display:grid; gap:var(--space-4); }
    fieldset { display:grid; gap:var(--space-3); border:1px solid var(--color-border); padding:var(--space-4); border-radius:var(--radius-sm); background:#fff; }
    label { display:flex; flex-direction:column; font-size:11px; font-weight:600; gap:4px; color:var(--color-text); }
  input, select { padding:8px 10px; font-size:11px; border:1px solid var(--color-border-strong); border-radius:var(--radius-sm); background:#fff; font-family:inherit; }
  input.error, select.error { border-color:var(--color-danger); background:rgba(217,72,15,.04); }
  .field-error { color:var(--color-danger); font-size:10px; font-weight:500; margin-top:2px; }
    input:focus, select:focus { outline:2px solid rgba(255,105,0,.35); outline-offset:1px; }
    .grid-two { display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:var(--space-4); }
    .actions { display:flex; gap:var(--space-3); }
  button { font:inherit; }
  .btn { background:var(--color-primary); color:#fff; border:1px solid var(--color-primary); border-radius:var(--radius-sm); font-size:11px; line-height:1; padding:8px 16px; cursor:pointer; font-weight:500; display:inline-flex; align-items:center; gap:6px; transition:var(--transition-fast); }
  .btn:hover { background:var(--color-primary-hover); }
  .btn.outline { background:#fff; color:var(--color-primary); }
  .btn.outline:hover { background:var(--color-primary); color:#fff; }
  .btn:focus-visible { outline:2px solid rgba(255,105,0,.5); outline-offset:2px; }
    @media (max-width:600px){ .surface { padding:var(--space-4); } }
  `;
  constructor(){
    super();
    this.id = undefined;
  this._data = this._blank();
  this._errors = {};
    this._mode = 'create';
  this._i18n = new I18nHostController(this);
  }
  _blank(){ return {firstName:'',lastName:'',dateOfEmployment:'',dateOfBirth:'',phone:'',email:'',department:'Tech', position:'Junior'}; }

  // Vaadin Router hook: capture /employees/:id param or reset for new form
  onBeforeEnter(location){
    const rid = location?.params?.id;
    if(rid){
      this.id = rid; // triggers willUpdate to load record
    } else {
      this.id = undefined; // ensure create mode when navigating to /employees/new
    }
  }

  willUpdate(changed){
    if(changed.has('id')){
      if(this.id){
        const emp = employeeStore.get(this.id);
        if(emp){ this._data = {...emp}; this._mode='edit'; }
      } else { this._data = this._blank(); this._mode='create'; }
    }
  }

  _onChange(e){ const name = e.target.name; this._data = {...this._data, [name]: e.target.value}; this._validateField(name); }

  _validateField(field){
    const d = this._data; const errs = {...this._errors};
    const emailOk = /.+@.+\..+/.test(d.email);
    if(field==='firstName' && !d.firstName) errs.firstName = t('errFirstName'); else if(field==='firstName') delete errs.firstName;
    if(field==='lastName' && !d.lastName) errs.lastName = t('errLastName'); else if(field==='lastName') delete errs.lastName;
    if(field==='email' && !emailOk) errs.email = t('errEmail'); else if(field==='email') delete errs.email;
    if((field==='dateOfEmployment'||field==='dateOfBirth') && (!d.dateOfEmployment || !d.dateOfBirth)) errs.dates = t('errDates');
    else if((field==='dateOfEmployment'||field==='dateOfBirth')) delete errs.dates;
    if((field==='dateOfEmployment'||field==='dateOfBirth') && d.dateOfBirth && d.dateOfEmployment && new Date(d.dateOfBirth) >= new Date(d.dateOfEmployment)) errs.order = t('errDateOrder'); else if((field==='dateOfEmployment'||field==='dateOfBirth')) delete errs.order;
    this._errors = errs;
  }
  _validateAll(){ ['firstName','lastName','email','dateOfEmployment','dateOfBirth'].forEach(f=>this._validateField(f)); return Object.keys(this._errors).length===0; }

  _submit(e){
    e.preventDefault();
  if(!this._validateAll()) return;
    if(this._mode==='create'){
      try { employeeStore.add({...this._data}); this._goList(); } catch(ex){ alert(ex.message); }
    } else {
      const dlg = this.renderRoot.querySelector('confirm-dialog');
      if(!dlg){ if(confirm(t('confirmUpdate'))){ try { employeeStore.update(this.id, {...this._data}); this._goList(); } catch(ex){ alert(ex.message); } } return; }
  const handler = dlg.show(t('confirmUpdate'),'danger');
  handler(ok=>{ if(ok){ try { employeeStore.update(this.id, {...this._data}); this._goList(); } catch(ex){ alert(ex.message); } } });
    }
  }
  _cancel(){ this._goList(); }
  _goList(){ window.history.pushState({}, '', '/employees'); window.dispatchEvent(new PopStateEvent('popstate')); }

  render(){
  const d = this._data; const e = this._errors;
    return html`<div class="surface">
      <confirm-dialog></confirm-dialog>
      <h2>${this._mode==='create'?t('addEmployee'):t('update')}</h2>
      <form @submit=${this._submit} novalidate>
        <fieldset class="grid-two">
      <label>${t('firstName')}<input class="${e.firstName?'error':''}" required name="firstName" .value=${d.firstName} @input=${this._onChange}>${e.firstName?html`<span class="field-error">${e.firstName}</span>`:''}</label>
      <label>${t('lastName')}<input class="${e.lastName?'error':''}" required name="lastName" .value=${d.lastName} @input=${this._onChange}>${e.lastName?html`<span class="field-error">${e.lastName}</span>`:''}</label>
      <label>${t('dateOfEmployment')}<input class="${(e.dates||e.order)?'error':''}" required type="date" name="dateOfEmployment" .value=${d.dateOfEmployment} @input=${this._onChange}></label>
      <label>${t('dateOfBirth')}<input class="${(e.dates||e.order)?'error':''}" required type="date" name="dateOfBirth" .value=${d.dateOfBirth} @input=${this._onChange}></label>
      ${(e.dates||e.order)?html`<div style="grid-column:1/-1; display:flex; flex-direction:column; gap:4px;">${e.dates?html`<span class="field-error">${e.dates}</span>`:''}${e.order?html`<span class="field-error">${e.order}</span>`:''}</div>`:''}
          <label>${t('phone')}<input required name="phone" .value=${d.phone} @input=${this._onChange}></label>
      <label>${t('email')}<input class="${e.email?'error':''}" required type="email" name="email" .value=${d.email} @input=${this._onChange}>${e.email?html`<span class="field-error">${e.email}</span>`:''}</label>
          <label>${t('department')}<select name="department" .value=${d.department} @change=${this._onChange}>
            <option value="Analytics">${t('analytics')}</option>
            <option value="Tech">${t('tech')}</option>
          </select></label>
          <label>${t('position')}<select name="position" .value=${d.position} @change=${this._onChange}>
            <option value="Junior">${t('junior')}</option>
            <option value="Medior">${t('medior')}</option>
            <option value="Senior">${t('senior')}</option>
          </select></label>
        </fieldset>
        <div class="actions">
          <button type="submit" class="btn">${this._mode==='create'?t('save'):t('update')}</button>
          <button type="button" class="btn outline" @click=${this._cancel}>${t('cancel')}</button>
        </div>
      </form>
    </div>`;
  }
}
customElements.define('employee-form', EmployeeForm);
