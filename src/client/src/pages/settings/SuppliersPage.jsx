import { useState, useEffect } from 'react';
import { Truck, Plus, Pencil, Trash2, X, CheckCircle, XCircle, Phone, Mail, History, CreditCard, Trash } from 'lucide-react';
import { getSuppliers, createSupplier, updateSupplier, deleteSupplier, getSupplierDetail, addSupplierPayment, deleteSupplierPayment } from '../../api/suppliers';

const STATUSES = {
  Active: { label: 'Активен', color: 'success' },
  Inactive: { label: 'Неактивен', color: 'muted' },
};

const currencyLabels = { Usd: 'USD', Tjs: 'TJS', Uzs: 'UZS' };

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [detailSupplierId, setDetailSupplierId] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => { loadSuppliers(); }, []);

  async function loadSuppliers() {
    try {
      setLoading(true);
      const data = await getSuppliers();
      setSuppliers(data);
      setError(null);
    } catch (err) {
      setError('Не удалось загрузить поставщиков');
    } finally {
      setLoading(false);
    }
  }

  function handleAdd() { setEditingSupplier(null); setIsModalOpen(true); }
  function handleEdit(supplier) { setEditingSupplier(supplier); setIsModalOpen(true); }

  async function handleDelete(id) {
    if (!confirm('Удалить поставщика?')) return;
    try {
      await deleteSupplier(id);
      await loadSuppliers();
    } catch (err) {
      setError('Не удалось удалить поставщика');
    }
  }

  async function handleSave(data) {
    try {
      if (editingSupplier) {
        await updateSupplier(editingSupplier.id, data);
      } else {
        await createSupplier(data);
      }
      setIsModalOpen(false);
      await loadSuppliers();
    } catch (err) {
      setError('Не удалось сохранить поставщика');
    }
  }

  const filteredSuppliers = filter === 'all'
    ? suppliers
    : suppliers.filter(s => s.status === filter);

  const stats = {
    total: suppliers.length,
    active: suppliers.filter(s => s.status === 'Active').length,
    totalDebt: suppliers.reduce((sum, s) => sum + (s.balanceTjs || 0), 0),
  };

  function formatMoney(val) {
    return new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(val || 0);
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-[hsl(var(--foreground))]">Поставщики</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">Справочник поставщиков сырья и материалов</p>
        </div>
        <button onClick={handleAdd} className="flex items-center gap-2 px-4 py-2 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-lg hover:opacity-90 transition-opacity font-medium">
          <Plus className="w-4 h-4" />Добавить
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-[hsl(var(--card))] rounded-xl border border-[hsl(var(--border))] p-4">
          <p className="text-sm text-[hsl(var(--muted-foreground))]">Всего поставщиков</p>
          <p className="text-2xl font-bold text-[hsl(var(--foreground))]">{stats.total}</p>
        </div>
        <div className="bg-[hsl(var(--card))] rounded-xl border border-[hsl(var(--border))] p-4">
          <p className="text-sm text-[hsl(var(--muted-foreground))]">Активных</p>
          <p className="text-2xl font-bold text-[hsl(var(--success))]">{stats.active}</p>
        </div>
        <div className="bg-[hsl(var(--card))] rounded-xl border border-[hsl(var(--border))] p-4">
          <p className="text-sm text-[hsl(var(--muted-foreground))]">Общий долг</p>
          <p className="text-2xl font-bold text-[hsl(var(--destructive))]">{formatMoney(stats.totalDebt)} TJS</p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-4">
        {[{ key: 'all', label: 'Все' }, { key: 'Active', label: 'Активные' }, { key: 'Inactive', label: 'Неактивные' }].map(tab => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
              filter === tab.key
                ? 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]'
                : 'bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))]/80'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (<div className="mb-4 p-3 bg-[hsl(var(--destructive))]/10 text-[hsl(var(--destructive))] rounded-lg text-sm">{error}</div>)}

      {loading ? (
        <div className="flex-1 flex items-center justify-center"><div className="text-[hsl(var(--muted-foreground))]">Загрузка...</div></div>
      ) : filteredSuppliers.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-[hsl(var(--muted))] flex items-center justify-center mx-auto mb-4"><Truck className="w-8 h-8 text-[hsl(var(--muted-foreground))]" /></div>
            <h2 className="text-lg font-medium text-[hsl(var(--foreground))] mb-2">Нет поставщиков</h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))] mb-4">Добавьте первого поставщика</p>
            <button onClick={handleAdd} className="inline-flex items-center gap-2 px-4 py-2 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-lg hover:opacity-90 transition-opacity font-medium">
              <Plus className="w-4 h-4" />Добавить поставщика
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-[hsl(var(--card))] rounded-xl border border-[hsl(var(--border))] overflow-y-auto flex-1">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[hsl(var(--border))] bg-[hsl(var(--muted))]/30">
                <th className="text-left px-4 py-3 text-sm font-medium text-[hsl(var(--muted-foreground))]">Поставщик</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-[hsl(var(--muted-foreground))]">Контакт</th>
                <th className="text-center px-4 py-3 text-sm font-medium text-[hsl(var(--muted-foreground))]">Статус</th>
                <th className="text-right px-4 py-3 text-sm font-medium text-[hsl(var(--muted-foreground))]">Баланс (долг)</th>
                <th className="text-right px-4 py-3 text-sm font-medium text-[hsl(var(--muted-foreground))]">Действия</th>
              </tr>
            </thead>
            <tbody>
              {filteredSuppliers.map((supplier, index) => {
                const status = STATUSES[supplier.status] || { label: supplier.status, color: 'muted' };
                return (
                  <tr key={supplier.id} className={index !== filteredSuppliers.length - 1 ? 'border-b border-[hsl(var(--border))]' : ''}>
                    <td className="px-4 py-3">
                      <div className="font-medium text-[hsl(var(--foreground))]">{supplier.name}</div>
                      {supplier.address && <div className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">{supplier.address}</div>}
                    </td>
                    <td className="px-4 py-3">
                      {supplier.contactPerson && <div className="text-sm text-[hsl(var(--foreground))]">{supplier.contactPerson}</div>}
                      <div className="flex flex-col gap-0.5 mt-0.5">
                        {supplier.phone && (
                          <div className="flex items-center gap-1 text-xs text-[hsl(var(--muted-foreground))]">
                            <Phone className="w-3 h-3" />{supplier.phone}
                          </div>
                        )}
                        {supplier.email && (
                          <div className="flex items-center gap-1 text-xs text-[hsl(var(--muted-foreground))]">
                            <Mail className="w-3 h-3" />{supplier.email}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full font-medium bg-[hsl(var(--${status.color}))]/10 text-[hsl(var(--${status.color}))]`}>
                        {supplier.status === 'Active' ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                        {status.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {supplier.balanceTjs > 0 ? (
                        <span className="font-medium text-[hsl(var(--destructive))]">{formatMoney(supplier.balanceTjs)} TJS</span>
                      ) : (
                        <span className="text-[hsl(var(--success))] font-medium">Нет долга</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setDetailSupplierId(supplier.id)}
                          title="История закупок"
                          className="p-2 text-[hsl(var(--primary))] hover:bg-[hsl(var(--primary))]/10 rounded-lg transition-colors"
                        >
                          <History className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleEdit(supplier)} className="p-2 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))] rounded-lg transition-colors">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(supplier.id)} className="p-2 text-[hsl(var(--destructive))] hover:bg-[hsl(var(--destructive))]/10 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {isModalOpen && (<SupplierModal supplier={editingSupplier} onSave={handleSave} onClose={() => setIsModalOpen(false)} />)}
      {detailSupplierId && (
        <SupplierDetailModal
          supplierId={detailSupplierId}
          onClose={() => { setDetailSupplierId(null); loadSuppliers(); }}
        />
      )}
    </div>
  );
}

function SupplierDetailModal({ supplierId, onClose }) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentForm, setPaymentForm] = useState({ paymentDate: new Date().toISOString().split('T')[0], amount: '', currency: 'Usd', notes: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadDetail(); }, [supplierId]);

  async function loadDetail() {
    try {
      setLoading(true);
      const data = await getSupplierDetail(supplierId);
      setDetail(data);
      setError(null);
    } catch (err) {
      setError('Не удалось загрузить данные');
    } finally {
      setLoading(false);
    }
  }

  async function handleAddPayment(e) {
    e.preventDefault();
    if (!paymentForm.amount) return;
    setSaving(true);
    try {
      await addSupplierPayment(supplierId, {
        paymentDate: new Date(paymentForm.paymentDate).toISOString(),
        amount: parseFloat(paymentForm.amount),
        currency: paymentForm.currency,
        notes: paymentForm.notes || null,
      });
      setShowPaymentForm(false);
      setPaymentForm({ paymentDate: new Date().toISOString().split('T')[0], amount: '', currency: 'Usd', notes: '' });
      await loadDetail();
    } catch (err) {
      setError('Не удалось добавить оплату');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeletePayment(paymentId) {
    if (!confirm('Удалить оплату?')) return;
    try {
      await deleteSupplierPayment(paymentId);
      await loadDetail();
    } catch (err) {
      setError('Не удалось удалить оплату');
    }
  }

  function formatMoney(val) {
    return new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(val || 0);
  }

  function formatDate(d) {
    return new Date(d).toLocaleDateString('ru-RU');
  }

  const inputClass = "w-full px-3 py-2 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--background))] text-[hsl(var(--foreground))] focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))] text-sm";

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-[hsl(var(--card))] rounded-xl w-full max-w-5xl shadow-xl flex flex-col h-[88vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[hsl(var(--border))] shrink-0">
          <div>
            <h2 className="text-xl font-semibold text-[hsl(var(--foreground))]">
              {detail ? detail.name : 'Загрузка...'}
            </h2>
            {detail && (detail.contactPerson || detail.phone) && (
              <p className="text-sm text-[hsl(var(--muted-foreground))] mt-0.5">
                {detail.contactPerson && `${detail.contactPerson}`}{detail.contactPerson && detail.phone && ' · '}{detail.phone || ''}
              </p>
            )}
          </div>
          <button onClick={onClose} className="p-2 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))] rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {loading ? (
          <div className="flex-1 flex items-center justify-center p-8 text-[hsl(var(--muted-foreground))]">Загрузка...</div>
        ) : error ? (
          <div className="p-6 text-[hsl(var(--destructive))]">{error}</div>
        ) : (
          <>
            {/* Summary bar */}
            <div className="grid grid-cols-3 gap-0 shrink-0 border-b border-[hsl(var(--border))]">
              <div className="px-6 py-4 border-r border-[hsl(var(--border))]">
                <p className="text-sm text-[hsl(var(--muted-foreground))] mb-1">Всего закупок</p>
                <p className="text-2xl font-bold text-[hsl(var(--foreground))]">{formatMoney(detail.totalReceiptsTjs)}</p>
                <p className="text-sm text-[hsl(var(--muted-foreground))] mt-0.5">{detail.receipts.length} приходов · курс {detail.exchangeRate} TJS/USD</p>
              </div>
              <div className="px-6 py-4 border-r border-[hsl(var(--border))]">
                <p className="text-sm text-[hsl(var(--muted-foreground))] mb-1">Всего оплачено</p>
                <p className="text-2xl font-bold text-[hsl(var(--success))]">{formatMoney(detail.totalPaymentsTjs)}</p>
                <p className="text-sm text-[hsl(var(--muted-foreground))] mt-0.5">{detail.payments.length} платежей</p>
              </div>
              <div className="px-6 py-4">
                <p className="text-sm text-[hsl(var(--muted-foreground))] mb-1">Текущий долг</p>
                <p className={`text-2xl font-bold ${detail.balanceTjs > 0 ? 'text-[hsl(var(--destructive))]' : 'text-[hsl(var(--success))]'}`}>
                  {formatMoney(detail.balanceTjs)}
                </p>
                <p className="text-sm text-[hsl(var(--muted-foreground))] mt-0.5">{detail.balanceTjs > 0 ? 'Есть задолженность' : 'Долга нет'} · TJS</p>
              </div>
            </div>

            {/* Two columns */}
            <div className="flex-1 overflow-hidden grid grid-cols-2 divide-x divide-[hsl(var(--border))]">
              {/* Left: Receipts */}
              <div className="flex flex-col overflow-hidden">
                <div className="px-6 py-3 border-b border-[hsl(var(--border))] shrink-0 bg-[hsl(var(--muted))]/20">
                  <h3 className="font-semibold text-[hsl(var(--foreground))]">Закупки ({detail.receipts.length})</h3>
                </div>
                <div className="flex-1 overflow-y-auto">
                  {detail.receipts.length === 0 ? (
                    <div className="p-8 text-center text-[hsl(var(--muted-foreground))]">Нет закупок</div>
                  ) : (
                    <table className="w-full">
                      <thead className="sticky top-0 bg-[hsl(var(--card))] z-10">
                        <tr className="border-b border-[hsl(var(--border))]">
                          <th className="text-left px-6 py-3 text-sm font-medium text-[hsl(var(--muted-foreground))]">Дата</th>
                          <th className="text-left px-4 py-3 text-sm font-medium text-[hsl(var(--muted-foreground))]">Ингредиент</th>
                          <th className="text-right px-4 py-3 text-sm font-medium text-[hsl(var(--muted-foreground))]">Кол-во</th>
                          <th className="text-right px-6 py-3 text-sm font-medium text-[hsl(var(--muted-foreground))]">Сумма</th>
                        </tr>
                      </thead>
                      <tbody>
                        {detail.receipts.map((r, i) => (
                          <tr key={r.id} className={`hover:bg-[hsl(var(--muted))]/20 ${i !== detail.receipts.length - 1 ? 'border-b border-[hsl(var(--border))]' : ''}`}>
                            <td className="px-6 py-3 text-sm text-[hsl(var(--muted-foreground))] whitespace-nowrap">{formatDate(r.receiptDate)}</td>
                            <td className="px-4 py-3 text-sm text-[hsl(var(--foreground))]">
                              {r.ingredientName}
                              {r.documentNumber && <div className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">#{r.documentNumber}</div>}
                            </td>
                            <td className="px-4 py-3 text-sm text-right text-[hsl(var(--muted-foreground))] whitespace-nowrap">
                              {r.quantity} {r.unit}
                            </td>
                            <td className="px-6 py-3 text-right whitespace-nowrap">
                              <div className="text-sm font-semibold text-[hsl(var(--foreground))]">
                                {formatMoney(r.totalPrice)} {currencyLabels[r.currency] || r.currency}
                              </div>
                              <div className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">≈ {formatMoney(r.totalTjs)} TJS</div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>

              {/* Right: Payments */}
              <div className="flex flex-col overflow-hidden">
                <div className="px-6 py-3 border-b border-[hsl(var(--border))] shrink-0 bg-[hsl(var(--muted))]/20 flex items-center justify-between">
                  <h3 className="font-semibold text-[hsl(var(--foreground))]">Платежи ({detail.payments.length})</h3>
                  <button
                    onClick={() => setShowPaymentForm(!showPaymentForm)}
                    className="flex items-center gap-2 px-3 py-1.5 text-sm bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-lg hover:opacity-90 transition-opacity font-medium"
                  >
                    <CreditCard className="w-4 h-4" />
                    Добавить оплату
                  </button>
                </div>

                {showPaymentForm && (
                  <form onSubmit={handleAddPayment} className="px-6 py-4 border-b border-[hsl(var(--border))] bg-[hsl(var(--muted))]/10 space-y-3 shrink-0">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1">Дата</label>
                        <input type="date" value={paymentForm.paymentDate} onChange={e => setPaymentForm({...paymentForm, paymentDate: e.target.value})} className={inputClass} required />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1">Валюта</label>
                        <select value={paymentForm.currency} onChange={e => setPaymentForm({...paymentForm, currency: e.target.value})} className={inputClass}>
                          <option value="Usd">USD</option>
                          <option value="Tjs">TJS</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1">Сумма</label>
                      <input type="number" step="0.01" min="0.01" placeholder="0.00" value={paymentForm.amount} onChange={e => setPaymentForm({...paymentForm, amount: e.target.value})} className={inputClass} required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1">Заметка</label>
                      <input type="text" placeholder="Необязательно" value={paymentForm.notes} onChange={e => setPaymentForm({...paymentForm, notes: e.target.value})} className={inputClass} />
                    </div>
                    <div className="flex gap-2 pt-1">
                      <button type="button" onClick={() => setShowPaymentForm(false)} className="flex-1 px-4 py-2 text-sm bg-[hsl(var(--muted))] text-[hsl(var(--foreground))] rounded-lg font-medium">Отмена</button>
                      <button type="submit" disabled={saving} className="flex-1 px-4 py-2 text-sm bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-lg font-medium disabled:opacity-50">
                        {saving ? 'Сохранение...' : 'Сохранить'}
                      </button>
                    </div>
                  </form>
                )}

                <div className="flex-1 overflow-y-auto">
                  {detail.payments.length === 0 ? (
                    <div className="p-8 text-center text-[hsl(var(--muted-foreground))]">Нет платежей</div>
                  ) : (
                    <table className="w-full">
                      <thead className="sticky top-0 bg-[hsl(var(--card))] z-10">
                        <tr className="border-b border-[hsl(var(--border))]">
                          <th className="text-left px-6 py-3 text-sm font-medium text-[hsl(var(--muted-foreground))]">Дата</th>
                          <th className="text-right px-4 py-3 text-sm font-medium text-[hsl(var(--muted-foreground))]">Сумма</th>
                          <th className="text-left px-4 py-3 text-sm font-medium text-[hsl(var(--muted-foreground))]">Заметка</th>
                          <th className="w-10"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {detail.payments.map((p, i) => (
                          <tr key={p.id} className={`hover:bg-[hsl(var(--muted))]/20 ${i !== detail.payments.length - 1 ? 'border-b border-[hsl(var(--border))]' : ''}`}>
                            <td className="px-6 py-3 text-sm text-[hsl(var(--muted-foreground))] whitespace-nowrap">{formatDate(p.paymentDate)}</td>
                            <td className="px-4 py-3 text-right whitespace-nowrap">
                              <div className="text-sm font-semibold text-[hsl(var(--success))]">
                                {formatMoney(p.amount)} {currencyLabels[p.currency] || p.currency}
                              </div>
                              <div className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">≈ {formatMoney(p.amountTjs)} TJS</div>
                            </td>
                            <td className="px-4 py-3 text-sm text-[hsl(var(--muted-foreground))]">{p.notes || '—'}</td>
                            <td className="px-4 py-3">
                              <button onClick={() => handleDeletePayment(p.id)} className="p-1.5 text-[hsl(var(--destructive))] hover:bg-[hsl(var(--destructive))]/10 rounded-lg transition-colors">
                                <Trash className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function SupplierModal({ supplier, onSave, onClose }) {
  const [formData, setFormData] = useState({
    name: supplier?.name || '',
    contactPerson: supplier?.contactPerson || '',
    phone: supplier?.phone || '',
    email: supplier?.email || '',
    address: supplier?.address || '',
    notes: supplier?.notes || '',
    status: supplier?.status || 'Active',
  });

  function handleSubmit(e) {
    e.preventDefault();
    onSave({
      name: formData.name,
      contactPerson: formData.contactPerson || null,
      phone: formData.phone || null,
      email: formData.email || null,
      address: formData.address || null,
      notes: formData.notes || null,
      status: formData.status,
    });
  }

  const inputClass = "w-full px-3 py-2 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--background))] text-[hsl(var(--foreground))] focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]";

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-[hsl(var(--card))] rounded-xl w-full max-w-lg mx-4 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b border-[hsl(var(--border))] sticky top-0 bg-[hsl(var(--card))]">
          <h2 className="text-lg font-semibold text-[hsl(var(--foreground))]">{supplier ? 'Редактировать поставщика' : 'Новый поставщик'}</h2>
          <button onClick={onClose} className="p-1 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1">Название *</label>
            <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className={inputClass} placeholder="ООО Сахарный завод" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1">Контактное лицо</label>
            <input type="text" value={formData.contactPerson} onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })} className={inputClass} placeholder="Иванов Иван" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1">Телефон</label>
              <input type="text" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className={inputClass} placeholder="+992 900 123456" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1">Email</label>
              <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className={inputClass} placeholder="supplier@mail.com" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1">Адрес</label>
            <input type="text" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} className={inputClass} placeholder="г. Душанбе, ул. Промышленная, 10" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1">Заметки</label>
            <textarea value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} className={inputClass} rows="3" placeholder="Дополнительная информация" />
          </div>
          {supplier && (
            <div>
              <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1">Статус</label>
              <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className={inputClass}>
                {Object.entries(STATUSES).map(([key, { label }]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
          )}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 text-[hsl(var(--foreground))] bg-[hsl(var(--muted))] rounded-lg hover:bg-[hsl(var(--muted))]/80 transition-colors font-medium">Отмена</button>
            <button type="submit" className="flex-1 px-4 py-2 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-lg hover:opacity-90 transition-opacity font-medium">{supplier ? 'Сохранить' : 'Создать'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
