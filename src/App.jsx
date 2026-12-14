import React, { useEffect, useState, useCallback } from 'react';
import {
  LayoutDashboard,
  ArrowLeftRight,
  Printer,
  Wallet,
  Tags,
  Settings,
  LogOut,
  Plus,
  Menu,
  X,
  Loader2,
  Eye,
  BookOpen,
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { api } from './lib/api';
import { ROLE_META } from './lib/format';
import MosqueEmblem from './components/MosqueEmblem';
import TransactionModal from './components/TransactionModal';
import UserManualModal from './components/UserManualModal';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import TransactionsPage from './pages/TransactionsPage';
import ReportsPage from './pages/ReportsPage';
import AccountsPage from './pages/AccountsPage';
import CategoriesPage from './pages/CategoriesPage';
import SettingsPage from './pages/SettingsPage';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Utama', fullLabel: 'Dashboard', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transaksi', fullLabel: 'Rekod Transaksi', icon: ArrowLeftRight },
  { id: 'reports', label: 'Laporan', fullLabel: 'Laporan & Cetak', icon: Printer },
  { id: 'accounts', label: 'Tabung', fullLabel: 'Tabung & Akaun', icon: Wallet },
  { id: 'categories', label: 'Kategori', fullLabel: 'Jenis / Kategori', icon: Tags },
  { id: 'settings', label: 'Tetapan', fullLabel: 'Tetapan', icon: Settings },
];

const MOBILE_BOTTOM_TABS = ['dashboard', 'transactions', 'reports', 'accounts', 'settings'];

function MainApp() {
  const { user, organization, loading, canWrite, logout } = useAuth();
  const [activePage, setActivePage] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [accounts, setAccounts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [txModalDefaultType, setTxModalDefaultType] = useState('income');
  const [editingTx, setEditingTx] = useState(null);
  const [manualOpen, setManualOpen] = useState(false);

  const loadMasterData = useCallback(async () => {
    if (!user) return;
    try {
      const [accData, catData] = await Promise.all([
        api.get('/api/accounts'),
        api.get('/api/categories'),
      ]);
      setAccounts(accData);
      setCategories(catData);
    } catch (err) {
      console.error(err);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadMasterData();
    }
  }, [user, loadMasterData, refreshKey]);

  const triggerRefresh = () => {
    setRefreshKey((k) => k + 1);
  };

  const openNewTx = (defaultType = 'income') => {
    setEditingTx(null);
    setTxModalDefaultType(defaultType);
    setTxModalOpen(true);
  };

  const openEditTx = (tx) => {
    setEditingTx(tx);
    setTxModalDefaultType(tx.type);
    setTxModalOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen islamic-bg flex flex-col items-center justify-center text-[#f3d999]">
        <Loader2 className="w-8 h-8 animate-spin text-[#e5c16c] mb-3" />
        <div className="text-sm font-semibold">Memuatkan e-Kewangan Masjid...</div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  const roleInfo = ROLE_META[user.role] || ROLE_META.pemeriksa;

  const navigateTo = (id) => {
    setActivePage(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Org Brand Header */}
      <div className="p-5 border-b border-[#d4af57]/20">
        <div className="flex items-center gap-3">
          <MosqueEmblem
            logoUrl={organization?.logo_url}
            name={organization?.name}
            size="md"
          />
          <div className="min-w-0">
            <div className="text-sm font-extrabold text-[#f3d999] leading-tight line-clamp-2">
              {organization?.name}
            </div>
            <div className="text-[11px] text-[#9ebcb9] font-medium mt-0.5">
              {organization?.type || 'Masjid'} • e-Kewangan
            </div>
          </div>
        </div>

        {canWrite && (
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              openNewTx('income');
            }}
            className="mt-4 w-full py-2.5 px-3.5 rounded-full gold-btn font-extrabold text-xs flex items-center justify-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" />
            Rekod Transaksi Baharu
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-3.5 space-y-1.5 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTo(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                active
                  ? 'bg-[#d4af57]/16 text-[#f3d999] border border-[#d4af57]/45 shadow-sm'
                  : 'text-[#b7d1ce] hover:bg-white/6 hover:text-[#f5f1e6] border border-transparent'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-[#f3d999]' : 'text-[#89aba8]'}`} />
              <span>{item.fullLabel}</span>
            </button>
          );
        })}

        <div className="pt-2 mt-2 border-t border-[#d4af57]/15">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setManualOpen(true);
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#e5c16c] hover:bg-[#d4af57]/12 transition"
          >
            <BookOpen className="w-4 h-4 text-[#e5c16c]" />
            <span>Panduan Pengguna</span>
          </button>
        </div>
      </nav>

      {/* Current User Footer */}
      <div className="p-4 border-t border-[#d4af57]/20 bg-[#03181a]/75">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#f5f1e6] truncate">{user.name}</div>
            <div className="text-[11px] text-[#d4af57] truncate font-medium">{roleInfo.label}</div>
          </div>
          <button
            type="button"
            onClick={logout}
            title="Log Keluar"
            className="p-2 rounded-xl text-[#a6c4c1] hover:text-[#f3d999] hover:bg-[#d4af57]/15 transition shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex islamic-bg text-[#f5f1e6]">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-gradient-to-b from-[#041d1f] via-[#06292c] to-[#041b1d] border-r border-[#d4af57]/25 z-30 shadow-2xl">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[82vw] bg-gradient-to-b from-[#041d1f] via-[#06292c] to-[#041b1d] border-r border-[#d4af57]/30 text-[#f5f1e6] h-full shadow-2xl z-10">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-3.5 right-3.5 p-2 rounded-xl text-[#d4af57] hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 pb-20 lg:pb-0">
        {/* Mobile Top Bar (inspired by phone top bar in reference design) */}
        <header className="no-print lg:hidden sticky top-0 z-20 bg-[#052326]/95 backdrop-blur-md border-b border-[#d4af57]/25 px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 -ml-1 rounded-xl text-[#f3d999] hover:bg-[#d4af57]/15"
            >
              <Menu className="w-5 h-5" />
            </button>
            <MosqueEmblem
              logoUrl={organization?.logo_url}
              name={organization?.name}
              size="sm"
            />
            <div className="min-w-0">
              <div className="text-sm font-extrabold text-[#f3d999] truncate">
                {organization?.name}
              </div>
              <div className="text-[11px] text-[#9ebcb9] truncate">{roleInfo.label}</div>
            </div>
          </div>

          {canWrite && (
            <button
              type="button"
              onClick={() => openNewTx('income')}
              className="p-2 rounded-full gold-btn shrink-0"
              title="Rekod Transaksi"
            >
              <Plus className="w-5 h-5" />
            </button>
          )}
        </header>

        {/* Read-Only Banner for Pemeriksa Kira-kira */}
        {!canWrite && (
          <div className="no-print bg-[#0b3e45]/90 border-b border-[#d4af57]/30 px-4 sm:px-8 py-2 text-xs text-[#f3d999] font-semibold flex items-center gap-2">
            <Eye className="w-4 h-4 text-[#e5c16c] shrink-0" />
            <span>
              Mod Pemeriksa Kira-kira (Audit): Anda boleh menyemak semua rekod dan mencetak laporan kewangan rasmi.
            </span>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activePage === 'dashboard' && (
            <DashboardPage
              onNavigate={navigateTo}
              onOpenNewTx={openNewTx}
              refreshKey={refreshKey}
            />
          )}
          {activePage === 'transactions' && (
            <TransactionsPage
              accounts={accounts}
              categories={categories}
              onOpenNewTx={openNewTx}
              onEditTx={openEditTx}
              onDeleted={triggerRefresh}
              refreshKey={refreshKey}
            />
          )}
          {activePage === 'reports' && (
            <ReportsPage accounts={accounts} refreshKey={refreshKey} />
          )}
          {activePage === 'accounts' && (
            <AccountsPage
              accounts={accounts}
              onChanged={triggerRefresh}
              onOpenTransfer={() => openNewTx('transfer')}
            />
          )}
          {activePage === 'categories' && (
            <CategoriesPage categories={categories} onChanged={triggerRefresh} />
          )}
          {activePage === 'settings' && <SettingsPage />}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (matching the phone bottom bar in reference image) */}
      <nav className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#041d1f]/95 backdrop-blur-md border-t border-[#d4af57]/30 px-2 py-2 grid grid-cols-5 gap-1">
        {NAV_ITEMS.filter((i) => MOBILE_BOTTOM_TABS.includes(i.id)).map((item) => {
          const Icon = item.icon;
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTo(item.id)}
              className={`flex flex-col items-center justify-center py-1 rounded-xl transition ${
                active ? 'text-[#f3d999]' : 'text-[#84a6a3]'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'text-[#f3d999]' : 'text-[#84a6a3]'}`} />
              <span className="text-[10px] font-bold mt-0.5">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Add / Edit Transaction Modal */}
      <TransactionModal
        open={txModalOpen}
        onClose={() => setTxModalOpen(false)}
        onSaved={triggerRefresh}
        accounts={accounts}
        categories={categories}
        initialTransaction={editingTx}
        defaultType={txModalDefaultType}
      />

      {/* In-App User Manual Modal */}
      <UserManualModal open={manualOpen} onClose={() => setManualOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
