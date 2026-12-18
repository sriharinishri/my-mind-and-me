/** Column setups for the editable tables (Documents, Wishlist, Books, Savings, Health, Products, own menus). */

export interface Col { k: string; l: string; type?: 'text' | 'number' | 'date' | 'select' | 'calc'; o?: string[]; calc?: 'expiry' | 'due' | 'progress' }
export interface TableDef { cols: Col[]; sugg: Record<string, any>[]; def?: Record<string, any>; sort?: 'created' | 'status' | 'date-desc'; statusDone?: string }

export const TABLES: Record<string, TableDef> = {
  docs: {
    cols: [{ k: 'name', l: 'Document' }, { k: 'num', l: 'Number (last 4)' }, { k: 'issued', l: 'Issued', type: 'date' }, { k: 'expiry', l: 'Expiry', type: 'date' }, { k: '_st', l: 'Status', type: 'calc', calc: 'expiry' }, { k: 'kept', l: 'Kept where' }, { k: 'notes', l: 'Notes' }],
    sugg: [{ name: 'Aadhaar card' }, { name: 'PAN card' }, { name: 'Driving licence' }, { name: 'Passport' }, { name: 'LIC policy' }, { name: 'Vehicle RC' }, { name: 'Bank passbook' }],
  },
  save: {
    cols: [{ k: 'goal', l: 'Saving for' }, { k: 'target', l: 'Target (₹)', type: 'number' }, { k: 'saved', l: 'Saved (₹)', type: 'number' }, { k: 'by', l: 'By', type: 'date' }, { k: '_p', l: 'Progress', type: 'calc', calc: 'progress' }, { k: 'notes', l: 'Notes' }],
    sugg: [{ goal: 'Emergency fund' }, { goal: 'Trip' }, { goal: 'New phone' }],
  },
  wish: {
    sort: 'status', statusDone: 'Bought', def: { status: 'Want' },
    cols: [{ k: 'item', l: 'Item' }, { k: 'price', l: 'Price (₹)', type: 'number' }, { k: 'where', l: 'Where to buy' }, { k: 'prio', l: 'Priority', type: 'select', o: ['Must have', 'Nice to have', 'Someday'] }, { k: 'status', l: 'Status', type: 'select', o: ['Want', 'Saving up', 'Bought'] }, { k: 'notes', l: 'Notes' }],
    sugg: [],
  },
  books: {
    def: { status: 'Want to', kind: 'Book' },
    cols: [{ k: 'title', l: 'Title' }, { k: 'kind', l: 'Type', type: 'select', o: ['Book', 'Movie', 'Series', 'Podcast', 'Course'] }, { k: 'status', l: 'Status', type: 'select', o: ['Want to', 'In progress', 'Finished', 'Stopped'] }, { k: 'rating', l: 'Rating', type: 'select', o: ['★', '★★', '★★★', '★★★★', '★★★★★'] }, { k: 'fin', l: 'Finished on', type: 'date' }, { k: 'notes', l: 'My thoughts' }],
    sugg: [],
  },
  health: {
    sort: 'date-desc',
    cols: [{ k: 'what', l: 'What' }, { k: 'kind', l: 'Type', type: 'select', o: ['Doctor visit', 'Medicine', 'Blood test', 'Scan', 'Vaccine', 'Dental', 'Eye', 'Other'] }, { k: 'date', l: 'Date', type: 'date' }, { k: 'next', l: 'Next due', type: 'date' }, { k: '_n', l: 'Status', type: 'calc', calc: 'due' }, { k: 'notes', l: 'Notes / dose' }],
    sugg: [{ what: 'Full body check-up', kind: 'Blood test' }, { what: 'Dental cleaning', kind: 'Dental' }, { what: 'Eye check-up', kind: 'Eye' }],
  },
  care: {
    cols: [{ k: 'name', l: 'Product' }, { k: 'for', l: 'For', type: 'select', o: ['Face', 'Hair', 'Body', 'Lips', 'Nails', 'Other'] }, { k: 'opened', l: 'Opened', type: 'date' }, { k: 'expiry', l: 'Expiry', type: 'date' }, { k: '_st', l: 'Status', type: 'calc', calc: 'expiry' }, { k: 'notes', l: 'Notes' }],
    sugg: [],
  },
};
export const GENERIC_TABLE: TableDef = { cols: [{ k: 'item', l: 'Item' }, { k: 'date', l: 'Date', type: 'date' }, { k: 'notes', l: 'Notes' }], sugg: [] };
export const tableDef = (t: string) => TABLES[t] || GENERIC_TABLE;
