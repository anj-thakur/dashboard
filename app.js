const STORAGE_KEY = "sales-dashboard-records-v1";
const HISTORY_KEY = "sales-dashboard-history-v1";

const state = {
  records: readStorage(STORAGE_KEY, []),
  history: readStorage(HISTORY_KEY, [])
};

function readStorage(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

function saveStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.records));
  localStorage.setItem(HISTORY_KEY, JSON.stringify(state.history));
}

function nowIso() {
  return new Date().toISOString();
}

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function cleanText(value) {
  return String(value || "").trim().replace(/\s+/g, " ");
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR"
  }).format(value || 0);
}

function formatDateTime(iso) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(iso));
}

function addHistory(action, record, details) {
  state.history.unshift({
    id: makeId(),
    action,
    recordId: record.id,
    customerName: record.customerName,
    productName: record.productName,
    total: record.total,
    status: record.status,
    details,
    time: nowIso()
  });
  saveStorage();
}

function buildRecord(form, oldRecord) {
  const quantity = Number(form.quantity.value);
  const price = Number(form.price.value);

  const record = {
    id: oldRecord?.id || makeId(),
    customerName: cleanText(form.customerName.value),
    productName: cleanText(form.productName.value),
    quantity,
    price,
    total: quantity * price,
    status: form.status.value,
    salesPerson: cleanText(form.salesPerson.value),
    notes: cleanText(form.notes.value),
    createdAt: oldRecord?.createdAt || nowIso(),
    updatedAt: nowIso()
  };

  if (!record.customerName || !record.productName || !record.salesPerson || quantity < 1 || price < 0) {
    return null;
  }

  return record;
}