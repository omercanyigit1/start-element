const messages = {
  en: {
    appTitle: 'Employee Manager',
    list: 'List',
    table: 'Table',
    addEmployee: 'Add Employee',
    firstName: 'First Name',
    lastName: 'Last Name',
    dateOfEmployment: 'Date of Employment',
    dateOfBirth: 'Date of Birth',
    phone: 'Phone Number',
    email: 'Email Address',
    department: 'Department',
    position: 'Position',
    analytics: 'Analytics',
    tech: 'Tech',
    junior: 'Junior',
    medior: 'Medior',
    senior: 'Senior',
    save: 'Save',
    update: 'Update',
    cancel: 'Cancel',
    edit: 'Edit',
    del: 'Delete',
    confirmDelete: 'Are you sure you want to delete this record?',
    confirmUpdate: 'Are you sure you want to update this record?',
    noResults: 'No results',
    presentation: 'Presentation'
  },
  tr: {
    appTitle: 'Personel Yöneticisi',
    list: 'Liste',
    table: 'Tablo',
    addEmployee: 'Çalışan Ekle',
    firstName: 'Ad',
    lastName: 'Soyad',
    dateOfEmployment: 'İşe Giriş Tarihi',
    dateOfBirth: 'Doğum Tarihi',
    phone: 'Telefon',
    email: 'E-posta',
    department: 'Departman',
    position: 'Pozisyon',
    analytics: 'Analitik',
    tech: 'Teknik',
    junior: 'Junior',
    medior: 'Medior',
    senior: 'Senior',
    save: 'Kaydet',
    update: 'Güncelle',
    cancel: 'İptal',
    edit: 'Düzenle',
    del: 'Sil',
    confirmDelete: 'Bu kaydı silmek istediğinize emin misiniz?',
    confirmUpdate: 'Bu kaydı güncellemek istediğinize emin misiniz?',
    noResults: 'Kayıt yok',
    presentation: 'Görünüm'
  }
};

messages.en.bulkDelete = 'Delete Selected';
messages.en.confirmBulkDelete = 'Are you sure you want to delete selected records?';
messages.en.selected = 'selected';
messages.en.employeeList = 'Employee List';
messages.en.pageSize = 'Rows per page';
messages.en.editing = 'Editing';
messages.en.validationName = 'First and last name are required';
messages.en.validationEmail = 'Invalid email format';
messages.en.validationDates = 'Employment and birth dates are required';
messages.en.validationBirthAfter = 'Birth date must be before employment date';
messages.en.emailUnique = 'Email must be unique';
messages.en.darkMode = 'Dark Mode';
messages.en.employees = 'Employees';
messages.en.ok = 'OK';
messages.en.confirmTitle = 'Confirm';
messages.en.departmentFilter = 'Department';
messages.en.allDepartments = 'All';
messages.en.sortAsc = 'Sort ascending';
messages.en.sortDesc = 'Sort descending';
messages.en.columns = 'Columns';
messages.en.filters = 'Filters';
messages.en.apply = 'Apply';
messages.en.reset = 'Reset';
messages.en.errFirstName = 'First name required';
messages.en.errLastName = 'Last name required';
messages.en.errEmail = 'Invalid email';
messages.en.errDates = 'Both dates required';
messages.en.errDateOrder = 'Birth must be before employment';
messages.en.areYouSure = 'Are you sure?';
messages.en.proceed = 'Proceed';
messages.tr.bulkDelete = 'Seçilileri Sil';
messages.tr.confirmBulkDelete = 'Seçili kayıtları silmek istediğinizden emin misiniz?';
messages.tr.selected = 'seçili';
messages.tr.employeeList = 'Çalışan Listesi';
messages.tr.pageSize = 'Sayfa satır sayısı';
messages.tr.editing = 'Düzenleniyor';
messages.tr.validationName = 'Ad ve soyad zorunlu';
messages.tr.validationEmail = 'Geçersiz e-posta formatı';
messages.tr.validationDates = 'İşe giriş ve doğum tarihleri gerekli';
messages.tr.validationBirthAfter = 'Doğum tarihi işe girişten önce olmalı';
messages.tr.emailUnique = 'E-posta benzersiz olmalı';
messages.tr.darkMode = 'Karanlık Mod';
messages.tr.employees = 'Çalışanlar';
messages.tr.ok = 'Tamam';
messages.tr.confirmTitle = 'Onay';
messages.tr.departmentFilter = 'Departman';
messages.tr.allDepartments = 'Hepsi';
messages.tr.sortAsc = 'Artan sırala';
messages.tr.sortDesc = 'Azalan sırala';
messages.tr.columns = 'Sütunlar';
messages.tr.filters = 'Filtreler';
messages.tr.apply = 'Uygula';
messages.tr.reset = 'Sıfırla';
messages.tr.errFirstName = 'Ad gerekli';
messages.tr.errLastName = 'Soyad gerekli';
messages.tr.errEmail = 'Geçersiz e-posta';
messages.tr.errDates = 'İki tarih de gerekli';
messages.tr.errDateOrder = 'Doğum tarihi işe girişten önce olmalı';
messages.tr.areYouSure = 'Emin misiniz?';
messages.tr.proceed = 'Devam';

class I18nController {
  constructor() {
    this.lang = 'en';
    this.listeners = [];
  }
  setLang(l) {
    if (this.lang !== l) {
      this.lang = l;
      this.listeners.forEach((cb) => cb());
    }
  }
  onChange(cb) { this.listeners.push(cb); return () => { this.listeners = this.listeners.filter(c=>c!==cb); }; }  
  t(key) { return messages[this.lang][key] || key; }
}

export const i18n = new I18nController();
export const t = (k) => i18n.t(k);

export class I18nHostController {
  constructor(host) { this.host = host; this._unsub = null; if (host && typeof host.addController === 'function') { host.addController(this); } else { /* fallback: immediate subscribe */ this._unsub = i18n.onChange(()=>this.host.requestUpdate()); } }
  hostConnected() { this._unsub = i18n.onChange(() => this.host.requestUpdate()); }
  hostDisconnected() { this._unsub?.(); }
}
