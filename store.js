// Simple in-memory store with persistence via localStorage
import {LitElement} from 'lit';

const LS_KEY = 'employee-store-v1';

function load() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || []; } catch { return []; }
}
function save(data) {
  localStorage.setItem(LS_KEY, JSON.stringify(data));
}

class EmployeeStore {
  constructor() {
    this._employees = load();
    this._subscribers = new Set();
    if (this._employees.length === 0) {
      // seed sample
      this._employees = [
        {id: '1', firstName: 'Ada', lastName: 'Lovelace', dateOfEmployment: '2020-01-01', dateOfBirth: '1990-12-10', phone: '+905551112233', email: 'ada@example.com', department: 'Tech', position: 'Senior'},
        {id: '2', firstName: 'Alan', lastName: 'Turing', dateOfEmployment: '2021-05-12', dateOfBirth: '1989-06-23', phone: '+905551112244', email: 'alan@example.com', department: 'Analytics', position: 'Medior'}
      ];
      save(this._employees);
    }
  }
  _notify() { save(this._employees); this._subscribers.forEach((cb) => cb(this._employees)); }
  subscribe(cb) { this._subscribers.add(cb); cb(this._employees); return () => this._subscribers.delete(cb); }
  list() { return [...this._employees]; }
  get(id) { return this._employees.find(e => e.id === id); }
  add(emp) {
    if (this._employees.some(e => e.email === emp.email)) throw new Error('Email must be unique');
    emp.id = crypto.randomUUID();
    this._employees.push(emp); this._notify(); return emp;
  }
  update(id, data) {
    const idx = this._employees.findIndex(e => e.id === id);
    if (idx === -1) throw new Error('Not found');
    if (data.email && this._employees.some(e => e.email === data.email && e.id !== id)) throw new Error('Email must be unique');
    this._employees[idx] = {...this._employees[idx], ...data};
    this._notify(); return this._employees[idx];
  }
  delete(id) { this._employees = this._employees.filter(e => e.id !== id); this._notify(); }
}

export const employeeStore = new EmployeeStore();
