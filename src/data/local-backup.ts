import { readLocal, writeLocal, STORAGE } from './local-store';
import type { CustomRequest, Order } from './local-store';

const BACKUP_FORMAT = 'stolyarnaya-sloboda-local-backup';
const BACKUP_VERSION = 1;

type LocalBackup = {
  format: typeof BACKUP_FORMAT;
  version: typeof BACKUP_VERSION;
  exportedAt: string;
  orders: Order[];
  requests: CustomRequest[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isStringMap(value: unknown): value is Record<string, string> {
  return isRecord(value) && Object.values(value).every((item) => typeof item === 'string');
}

function isOrderLine(value: unknown): boolean {
  return isRecord(value)
    && typeof value.name === 'string'
    && typeof value.slug === 'string'
    && typeof value.maker === 'string'
    && Number.isFinite(value.price)
    && Number.isInteger(value.quantity)
    && Number.isFinite(value.subtotal);
}

function isOrder(value: unknown): value is Order {
  return isRecord(value)
    && typeof value.number === 'string'
    && value.number.length > 0
    && Array.isArray(value.items)
    && value.items.every(isOrderLine)
    && ['subtotal', 'discount', 'shipping', 'total'].every((key) => Number.isFinite(value[key]))
    && ['customerName', 'phone', 'deliveryMode', 'district', 'status', 'timestamp'].every((key) => typeof value[key] === 'string');
}

function isRequest(value: unknown): value is CustomRequest {
  return isRecord(value)
    && typeof value.ref === 'string'
    && value.ref.length > 0
    && typeof value.createdAt === 'string'
    && isStringMap(value.form)
    && Number.isFinite(value.estimate)
    && (value.status === undefined || ['new', 'in progress', 'ready'].includes(String(value.status)));
}

function isLocalBackup(value: unknown): value is LocalBackup {
  return isRecord(value)
    && value.format === BACKUP_FORMAT
    && value.version === BACKUP_VERSION
    && typeof value.exportedAt === 'string'
    && Array.isArray(value.orders)
    && value.orders.every(isOrder)
    && Array.isArray(value.requests)
    && value.requests.every(isRequest);
}

export function createLocalBackup(): LocalBackup {
  const maskPhone = (phone: string) => {
    const digits = phone.replace(/\D/g, '');
    return digits ? `••••${digits.slice(-4)}` : '';
  };
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    orders: readLocal<Order[]>(STORAGE.orders, []).map((order) => ({ ...order, phone: maskPhone(order.phone) })),
    requests: readLocal<CustomRequest[]>(STORAGE.requests, []).map((request) => ({
      ...request,
      form: { ...request.form, phone: maskPhone(request.form.phone || '') },
    })),
  };
}

function mergeWithoutReplacing<T>(existing: T[], incoming: T[], key: (item: T) => string) {
  // Учитываем уже добавленные идентификаторы, чтобы импорт не создал повторов внутри одной копии.
  const known = new Set(existing.map(key));
  const additions = incoming.filter((item) => {
    const identifier = key(item);
    if (known.has(identifier)) return false;
    known.add(identifier);
    return true;
  });
  return { values: [...existing, ...additions], added: additions.length, skipped: incoming.length - additions.length };
}

export function restoreLocalBackup(value: unknown) {
  if (!isLocalBackup(value)) {
    throw new Error('Файл не распознан: проверьте формат резервной копии.');
  }

  const currentOrders = readLocal<Order[]>(STORAGE.orders, []);
  const currentRequests = readLocal<CustomRequest[]>(STORAGE.requests, []);
  const mergedOrders = mergeWithoutReplacing(currentOrders, value.orders, (order) => order.number);
  const mergedRequests = mergeWithoutReplacing(currentRequests, value.requests, (request) => request.ref);

  if (!writeLocal(STORAGE.orders, mergedOrders.values)) {
    throw new Error('Не удалось сохранить заказы. Проверьте свободное место в браузере.');
  }
  if (!writeLocal(STORAGE.requests, mergedRequests.values)) {
    // Откатываем заказы, если заявки сохранить не удалось, чтобы импорт оставался целостным.
    try { localStorage.setItem(STORAGE.orders, JSON.stringify(currentOrders)); } catch { /* Браузер может запретить откат записи. */ }
    throw new Error('Не удалось сохранить заявки. Исходные заказы восстановлены.');
  }

  return {
    addedOrders: mergedOrders.added,
    skippedOrders: mergedOrders.skipped,
    addedRequests: mergedRequests.added,
    skippedRequests: mergedRequests.skipped,
  };
}
