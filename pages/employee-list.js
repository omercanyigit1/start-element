import {LitElement, html, css} from 'lit';
import {employeeStore} from '../store.js';
import {t, I18nHostController} from '../i18n.js';
import '../components/icon-btn.js';
import '../components/confirm-dialog.js';

class EmployeeList extends LitElement {
  static properties = {
    view: {type: String},
    q: {type: String},
    page: {type: Number},
  pageSize: {type: Number},
  _data: {state: true},
  _selected: {state:true},
  sortKey: {state:true},
  sortDir: {state:true},
  dept: {state:true},
  _cols: {state:true}
  };
  static styles = css`
    :host { display:block; }
    .surface { background:var(--color-surface); border:1px solid var(--color-border); border-radius:var(--radius-md); padding:var(--space-5) var(--space-5) var(--space-4); box-shadow:var(--shadow-sm); }
    h2 { margin-top:0; font-size:16px; font-weight:600; color:var(--color-text); }
    .toolbar { display:flex; flex-wrap:wrap; gap:var(--space-3); align-items:center; margin-bottom:var(--space-4); justify-content:flex-end; }
  .toolbar button { font:inherit; }
  .btn { background:var(--color-primary); color:#fff; border:1px solid var(--color-primary); border-radius:var(--radius-sm); font-size:11px; line-height:1; padding:6px 14px; cursor:pointer; font-weight:500; display:inline-flex; align-items:center; gap:6px; transition:var(--transition-fast); }
  .btn:hover { background:var(--color-primary-hover); }
  .btn.danger { background:var(--color-danger); border-color:var(--color-danger); }
  .btn.danger:hover { filter:brightness(1.05); }
  .btn:focus-visible { outline:2px solid rgba(255,105,0,.5); outline-offset:2px; }
  table { border-collapse:collapse; width:100%; font-size:11px; table-layout:fixed; }
  th { text-align:left; font-weight:600; color:var(--color-primary); padding:0 14px; height:42px; font-size:11px; border-bottom:1px solid var(--color-border); background:var(--table-header-bg); white-space:nowrap; }
  td { padding:0 14px; height:48px; border-bottom:1px solid var(--color-border); color:var(--color-text); vertical-align:middle; }
  tr:hover td { background:var(--table-row-hover); }
  tr.selected td { background:var(--table-row-selected); }
  td:first-child, th:first-child { width:32px; padding-left:12px; }
  td:last-child { width:70px; }
    .row-actions { display:flex; gap:10px; }
    .icon-btn { background:none; border:none; padding:0; cursor:pointer; color:var(--color-primary); display:inline-flex; align-items:center; font-size:13px; }
    .icon-btn.delete { color:var(--color-danger); }
    .icon-btn:hover { filter:brightness(1.2); }
    .cards { display:grid; grid-template-columns: repeat(auto-fill,minmax(240px,1fr)); gap:var(--space-4); }
  .card { position:relative; border:1px solid var(--color-border); border-radius:var(--radius-md); padding:var(--space-4) var(--space-4) var(--space-4) 42px; background:#fff; display:flex; flex-direction:column; gap:.4rem; box-shadow:var(--shadow-sm); font-size:11px; }
  .card.selected { background:var(--table-row-selected); }
  .card input[type=checkbox]{ position:absolute; left:12px; top:12px; margin:0; }
    .card strong { font-size:12px; }
    .card .row-actions { margin-top:4px; }
  .card .actions button { border:none; border-radius:4px; font-size:11px; font-weight:500; display:inline-flex; align-items:center; gap:4px; padding:6px 12px; cursor:pointer; }
  .card .actions button:first-child { background:#3b348b; color:#fff; }
  .card .actions button:first-child:hover { filter:brightness(1.1); }
  .card .actions button.delete { background:var(--color-primary); color:#fff; }
  .card .actions button.delete:hover { filter:brightness(1.05); }
    .pagination { margin-top:var(--space-4); display:flex; gap:4px; align-items:center; justify-content:center; font-size:11px; }
  .pagination button { width:26px; height:26px; border:none; background:none; cursor:pointer; border-radius:50%; font-size:11px; color:var(--color-text); display:flex; align-items:center; justify-content:center; }
  .pagination button.active { background:var(--color-primary); color:#fff; font-weight:600; }
  .pagination button:not(.active):hover { background:var(--table-row-hover); }
  .pagination button[disabled] { opacity:.4; cursor:default; }
    .pagination .ellipsis { padding:0 4px; }
  `;
  constructor() {
    super();
    this.view = 'table';
    this.q = '';
    this.page = 1;
  this.pageSize = 10; // Changed default pageSize to 10
    this._data = [];
  this._unsub = employeeStore.subscribe(data => { this._data = data; this._selected = []; });
  this._selected = [];
  this.sortKey = 'firstName';
  this.sortDir = 'asc';
  this.dept = 'ALL';
  this._cols = { firstName:true,lastName:true,dateOfEmployment:true,dateOfBirth:true,phone:true,email:true,department:true,position:true };
  this._i18n = new I18nHostController(this);
  }
  disconnectedCallback() { super.disconnectedCallback(); this._unsub?.(); }

  get filtered() {
    const q = this.q.toLowerCase();
    let arr = this._data.filter(e => [e.firstName,e.lastName,e.email,e.department,e.position].some(f => f.toLowerCase().includes(q)));
    if(this.dept !== 'ALL') arr = arr.filter(e=>e.department===this.dept);
    const dir = this.sortDir === 'asc'?1:-1;
    arr = [...arr].sort((a,b)=>{
      const av = (a[this.sortKey]||'').toString().toLowerCase();
      const bv = (b[this.sortKey]||'').toString().toLowerCase();
      if(av < bv) return -1*dir; if(av > bv) return 1*dir; return 0;
    });
    return arr;
  }
  get paged() {
    const start = (this.page-1)*this.pageSize;
    return this.filtered.slice(start, start+this.pageSize);
  }
  get pages() { return Math.max(1, Math.ceil(this.filtered.length / this.pageSize)); }

  _setView(v){ this.view = v; }
  _goto(p){ this.page = p; }
  _changeSort(key){ if(this.sortKey===key){ this.sortDir = this.sortDir==='asc'?'desc':'asc'; } else { this.sortKey = key; this.sortDir='asc'; } }
  _changeDept(e){ this.dept = e.target.value; this.page=1; }
  _toggleCol(key){ this._cols = {...this._cols, [key]: !this._cols[key]}; }
  async _delete(id){
  const employee = this._data.find(e=>e.id===id);
  const name = employee ? `${employee.firstName} ${employee.lastName}` : '';
  const msg = name ? `${t('confirmDelete')}\n${name}` : t('confirmDelete');
  const dlg = this.renderRoot.querySelector('confirm-dialog');
  if(!dlg){ if(confirm(msg)) employeeStore.delete(id); return; }
  const handler = dlg.show(msg,'danger');
  handler((ok)=>{ if(ok){ employeeStore.delete(id); } });
  }
  async _deleteSelected(){
    if(!this._selected.length) return;
  const dlg = this.renderRoot.querySelector('confirm-dialog');
  if(!dlg){ if(confirm(t('confirmBulkDelete'))){ this._selected.forEach(id=>employeeStore.delete(id)); this._selected=[]; this.requestUpdate(); } return; }
  const handler = dlg.show(t('confirmBulkDelete'),'danger');
    handler((ok)=>{ if(ok){ this._selected.forEach(id=>employeeStore.delete(id)); this._selected=[]; this.requestUpdate(); } });
  }
  _edit(id){ window.history.pushState({}, '', `/employees/${id}`); window.dispatchEvent(new PopStateEvent('popstate')); }
  _add(){ window.history.pushState({}, '', '/employees/new'); window.dispatchEvent(new PopStateEvent('popstate')); }
  _toggleAll(e){ const checked = e.target.checked; const ids = this.paged.map(r=>r.id); if(checked){ const merged=[...(this._selected||[]), ...ids]; const seen={}; const uniq=[]; for(const m of merged){ if(!seen[m]){ seen[m]=1; uniq.push(m);} } this._selected = uniq; } else { this._selected = (this._selected||[]).filter(id=>!ids.includes(id)); } this.requestUpdate(); }
  _toggleOne(e,id){ if(e.target.checked){ if(!this._selected.includes(id)) this._selected = [...this._selected, id]; } else { this._selected = this._selected.filter(i=>i!==id); } this.requestUpdate(); }
  _isSelected(id){ return this._selected.includes(id); }
  updated(){ // handle indeterminate state each update
    const master = this.renderRoot?.querySelector('thead input[type=checkbox]');
    if(master){ const pageIds = this.paged.map(r=>r.id); const selectedOnPage = pageIds.filter(id=>this._selected.includes(id)); master.indeterminate = selectedOnPage.length>0 && selectedOnPage.length<pageIds.length; }
  }

  renderToolbar(){
    return html`<div class="toolbar">
      <select @change=${e=>this._setView(e.target.value)}>
        <option value="table" ?selected=${this.view==='table'}>${t('table')}</option>
        <option value="list" ?selected=${this.view==='list'}>${t('list')}</option>
      </select>
    </div>`;
  }

  renderTable(){
    return html`<table>
      <thead><tr>
  <th><input type="checkbox" aria-label="Select page rows" @change=${this._toggleAll} .checked=${this.paged.length>0 && this.paged.every(r=>this._selected.includes(r.id))}></th>
  ${this._cols.firstName?html`<th @click=${()=>this._changeSort('firstName')} style="cursor:pointer;">${t('firstName')}${this.sortKey==='firstName'? (this.sortDir==='asc'?' ▲':' ▼'):''}</th>`:''}
  ${this._cols.lastName?html`<th @click=${()=>this._changeSort('lastName')} style="cursor:pointer;">${t('lastName')}${this.sortKey==='lastName'? (this.sortDir==='asc'?' ▲':' ▼'):''}</th>`:''}
  ${this._cols.dateOfEmployment?html`<th @click=${()=>this._changeSort('dateOfEmployment')} style="cursor:pointer;">${t('dateOfEmployment')}${this.sortKey==='dateOfEmployment'? (this.sortDir==='asc'?' ▲':' ▼'):''}</th>`:''}
  ${this._cols.dateOfBirth?html`<th @click=${()=>this._changeSort('dateOfBirth')} style="cursor:pointer;">${t('dateOfBirth')}${this.sortKey==='dateOfBirth'? (this.sortDir==='asc'?' ▲':' ▼'):''}</th>`:''}
  ${this._cols.phone?html`<th @click=${()=>this._changeSort('phone')} style="cursor:pointer;">${t('phone')}${this.sortKey==='phone'? (this.sortDir==='asc'?' ▲':' ▼'):''}</th>`:''}
  ${this._cols.email?html`<th @click=${()=>this._changeSort('email')} style="cursor:pointer;">${t('email')}${this.sortKey==='email'? (this.sortDir==='asc'?' ▲':' ▼'):''}</th>`:''}
  ${this._cols.department?html`<th @click=${()=>this._changeSort('department')} style="cursor:pointer;">${t('department')}${this.sortKey==='department'? (this.sortDir==='asc'?' ▲':' ▼'):''}</th>`:''}
  ${this._cols.position?html`<th @click=${()=>this._changeSort('position')} style="cursor:pointer;">${t('position')}${this.sortKey==='position'? (this.sortDir==='asc'?' ▲':' ▼'):''}</th>`:''}
        <th>${t('edit')}/${t('del')}</th>
      </tr></thead>
      <tbody>
        ${this.paged.map(e=>html`<tr class="${this._isSelected(e.id)?'selected':''}">
          <td><input type="checkbox" .checked=${this._isSelected(e.id)} @change=${ev=>this._toggleOne(ev,e.id)}></td>
          <td>${e.firstName}</td>
          <td>${e.lastName}</td>
          <td>${e.dateOfEmployment}</td>
          <td>${e.dateOfBirth}</td>
          <td>${e.phone}</td>
          <td>${e.email}</td>
          <td>${e.department}</td>
          <td>${e.position}</td>
            <td>
              <div class="row-actions">
                <icon-btn aria-label="${t('edit')}" title="${t('edit')}" @icon-click=${()=>this._edit(e.id)}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4h9"/><path d="M4 20h6"/><path d="M5 13 17 1l4 4L9 17h-4v-4z"/></svg>
                </icon-btn>
                <icon-btn class="danger" aria-label="${t('del')}" title="${t('del')}" @icon-click=${()=>this._delete(e.id)}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                </icon-btn>
              </div>
            </td>
        </tr>`)}
        ${this.paged.length===0?html`<tr><td colspan="10">${t('noResults')}</td></tr>`:''}
      </tbody>
    </table>`;
  }

  _changePageSize(e){
    this.pageSize = parseInt(e.target.value,10);
    this.page = 1;
    this._selected = [];
    this.requestUpdate();
  }

  renderCards(){
    return html`<div class="cards">
      ${this.paged.map(e=>html`<div class="card ${this._isSelected(e.id)?'selected':''}">
        <input type="checkbox" .checked=${this._isSelected(e.id)} @change=${ev=>this._toggleOne(ev,e.id)}>
        <strong>${e.firstName} ${e.lastName}</strong>
        <small>${e.email}</small>
        <span>${e.department} / ${e.position}</span>
        <div class="actions" style="display:flex; gap:8px; margin-top:8px;">
          <button aria-label="${t('edit')}" @click=${()=>this._edit(e.id)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4h9"/><path d="M4 20h6"/><path d="M5 13 17 1l4 4L9 17h-4v-4z"/></svg>
            ${t('edit')}
          </button>
          <button class="delete" aria-label="${t('del')}" @click=${()=>this._delete(e.id)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
            ${t('del')}
          </button>
        </div>
      </div>`)}
      ${this.paged.length===0?html`<p>${t('noResults')}</p>`:''}
    </div>`;
  }

  renderPagination(){
    const total = this.pages;
    const current = this.page;
    const makeRange = (start,end)=>Array.from({length:end-start+1},(_,i)=>start+i);
    let items = [];
    if(total <= 9){
      items = makeRange(1,total);
    } else {
      const showHead = 2;
      const showTail = 2;
      const windowSize = 2;
      const head = makeRange(1, showHead);
      const tail = makeRange(total-showTail+1,total);
      const windowStart = Math.max(current-windowSize, showHead+2);
      const windowEnd = Math.min(current+windowSize, total-showTail-2);
      const middle = makeRange(windowStart, windowEnd);
      items = [
        ...head,
        windowStart > head[head.length-1]+1 ? '…' : head[head.length-1]+1<windowStart ? head[head.length-1]+1 : null,
        ...middle,
        windowEnd < tail[0]-1 ? '…' : windowEnd+1<tail[0] ? windowEnd+1 : null,
        ...tail
      ].filter(Boolean);
    }
    const prevDisabled = current===1;
    const nextDisabled = current===total;
    const chevronLeft = (disabled)=> html`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="opacity:${disabled?.5:1}"><polyline points="15 18 9 12 15 6"/></svg>`;
    const chevronRight = (disabled)=> html`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="opacity:${disabled?.5:1}"><polyline points="9 18 15 12 9 6"/></svg>`;
    return html`<div class="pagination">
      <button ?disabled=${prevDisabled} @click=${()=>!prevDisabled&&this._goto(current-1)} aria-label="Prev">${chevronLeft(prevDisabled)}</button>
      ${items.map(i => i==='…' ? html`<span class="ellipsis">…</span>` : html`<button class="${i===current?'active':''}" @click=${()=>this._goto(i)}>${i}</button>`)}
      <button ?disabled=${nextDisabled} @click=${()=>!nextDisabled&&this._goto(current+1)} aria-label="Next">${chevronRight(nextDisabled)}</button>
    </div>`;
  }

  render(){
    return html`
      <div class="surface">
  <confirm-dialog></confirm-dialog>
  <h2>${t('employeeList')}</h2>
        ${this.renderToolbar()}
        ${this.view==='table'?this.renderTable():this.renderCards()}
        ${this.renderPagination()}
      </div>
    `;
  }
}
customElements.define('employee-list', EmployeeList);
