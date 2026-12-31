import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  AllergyEntry,
  AppTab,
  ConfirmDialogState,
  FoodItem,
  ToastMessage,
  ToastTone,
  UserAccount,
} from './types';
import {
  DEFAULT_DEMO_ACCOUNT,
  INITIAL_ALLERGIES,
  createInitialInventory,
} from './data/mockData';
import { getExpiryStatus, toDateInputValue } from './utils/dateUtils';
import { NavigationShell } from './components/layout/NavigationShell';
import { AuthScreen } from './components/auth/AuthScreen';
import { HomeDashboard } from './components/dashboard/HomeDashboard';
import { FoodInventory } from './components/inventory/FoodInventory';
import { FoodItemModal } from './components/inventory/FoodItemModal';
import { LabelScannerModal } from './components/scanner/LabelScannerModal';
import { ExpiryMonitoring } from './components/expiry/ExpiryMonitoring';
import { RecipeRecommendations } from './components/recipes/RecipeRecommendations';
import { ProfileScreen } from './components/profile/ProfileScreen';
import { ConfirmDialog } from './components/ui/ConfirmDialog';
import { ToastContainer } from './components/ui/ToastContainer';

const STORAGE_KEYS = {
  accounts: 'dapurku_proto_accounts_v1',
  currentUserId: 'dapurku_proto_current_user_v1',
  items: 'dapurku_proto_items_v1',
  allergies: 'dapurku_proto_allergies_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [accounts, setAccounts] = useState<UserAccount[]>(() => {
    const stored = readStorage<UserAccount[]>(STORAGE_KEYS.accounts, [
      DEFAULT_DEMO_ACCOUNT,
    ]);
    return stored.map((acc) => {
      if (acc.id !== 'usr-amina' && acc.id !== 'usr-alessa') return acc;
      return {
        ...acc,
        id: DEFAULT_DEMO_ACCOUNT.id,
        fullName:
          acc.fullName === 'Amina Rahman' || acc.fullName === 'Alessa Rahman'
            ? DEFAULT_DEMO_ACCOUNT.fullName
            : acc.fullName,
        email:
          acc.email === 'amina.rahman@example.com' ||
          acc.email === 'alessa.rahman@example.com'
            ? DEFAULT_DEMO_ACCOUNT.email
            : acc.email,
        kitchenName:
          acc.kitchenName === "Amina's Kitchen"
            ? DEFAULT_DEMO_ACCOUNT.kitchenName
            : acc.kitchenName,
      };
    });
  });
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEYS.currentUserId);
      if (stored === 'SIGNED_OUT') return null;
      if (stored === 'usr-amina') return DEFAULT_DEMO_ACCOUNT.id;
      return stored || DEFAULT_DEMO_ACCOUNT.id;
    } catch {
      return DEFAULT_DEMO_ACCOUNT.id;
    }
  });
  const [items, setItems] = useState<FoodItem[]>(() =>
    readStorage<FoodItem[]>(STORAGE_KEYS.items, createInitialInventory())
  );
  const [allergies, setAllergies] = useState<AllergyEntry[]>(() =>
    readStorage<AllergyEntry[]>(STORAGE_KEYS.allergies, INITIAL_ALLERGIES)
  );

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [isFoodModalOpen, setIsFoodModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<FoodItem | null>(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist local prototype state
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(accounts));
    } catch {
      // Ignore storage quota issues in restricted browsers
    }
  }, [accounts]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.currentUserId,
        currentUserId ?? 'SIGNED_OUT'
      );
    } catch {
      // Ignore
    }
  }, [currentUserId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.items, JSON.stringify(items));
    } catch {
      // Ignore
    }
  }, [items]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.allergies, JSON.stringify(allergies));
    } catch {
      // Ignore
    }
  }, [allergies]);

  const currentUser = useMemo(
    () => accounts.find((acc) => acc.id === currentUserId) ?? null,
    [accounts, currentUserId]
  );

  const alertCount = useMemo(
    () => items.filter((item) => getExpiryStatus(item.expiryDate) !== 'fresh').length,
    [items]
  );

  const notify = useCallback((message: string, tone: ToastTone = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Scroll to top smoothly when switching main tabs
  const handleSelectTab = (tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Module 1: Account handlers
  const handleLogin = (account: UserAccount) => {
    setCurrentUserId(account.id);
    setActiveTab('home');
  };

  const handleRegister = (account: UserAccount) => {
    setAccounts((prev) => [...prev, account]);
    setCurrentUserId(account.id);
    setActiveTab('home');
  };

  const handleUpdateProfile = (
    updates: Partial<Pick<UserAccount, 'fullName' | 'email' | 'phone' | 'kitchenName'>>
  ) => {
    if (!currentUser) return;
    setAccounts((prev) =>
      prev.map((acc) => (acc.id === currentUser.id ? { ...acc, ...updates } : acc))
    );
    notify('Profile updated successfully.', 'success');
  };

  const handleChangePassword = (
    currentPassword: string,
    newPassword: string
  ): { ok: boolean; error?: string } => {
    if (!currentUser) return { ok: false, error: 'No active account found.' };
    if (currentPassword !== currentUser.password) {
      return { ok: false, error: 'Current password is incorrect.' };
    }
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === currentUser.id ? { ...acc, password: newPassword } : acc
      )
    );
    notify('Password updated locally.', 'success');
    return { ok: true };
  };

  const requestLogout = () => {
    setConfirmDialog({
      title: 'Sign out of DapurKu?',
      message:
        'Your sample inventory and allergy preferences stay saved locally so you can sign back in anytime.',
      confirmLabel: 'Sign out',
      destructive: true,
      onConfirm: () => {
        setCurrentUserId(null);
        notify('Signed out.', 'info');
      },
    });
  };

  // Module 3 & 4: Inventory CRUD handlers
  const openAddModal = () => {
    setEditingItem(null);
    setIsFoodModalOpen(true);
  };

  const openEditModal = (item: FoodItem) => {
    setEditingItem(item);
    setIsFoodModalOpen(true);
  };

  const handleSaveFoodItem = (
    itemData: Omit<FoodItem, 'id' | 'addedAt'>,
    existingId?: string
  ) => {
    if (existingId) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === existingId ? { ...item, ...itemData } : item
        )
      );
      notify(`Updated ${itemData.name}.`, 'success');
    } else {
      const newItem: FoodItem = {
        ...itemData,
        id: `item-${Date.now()}`,
        addedAt: toDateInputValue(new Date()),
      };
      setItems((prev) => [newItem, ...prev]);
      notify(`Added ${newItem.name} to inventory.`, 'success');
    }
  };

  const handleDeleteFoodItemRequest = (item: FoodItem) => {
    setConfirmDialog({
      title: `Delete ${item.name}?`,
      message: `This will remove ${item.quantity} ${item.unit} of ${item.name} from your inventory.`,
      confirmLabel: 'Delete item',
      destructive: true,
      onConfirm: () => {
        setItems((prev) => prev.filter((i) => i.id !== item.id));
        notify(`Removed ${item.name}.`, 'info');
      },
    });
  };

  const handleConfirmScannedItem = (itemData: Omit<FoodItem, 'id' | 'addedAt'>) => {
    const newItem: FoodItem = {
      ...itemData,
      id: `item-${Date.now()}`,
      addedAt: toDateInputValue(new Date()),
    };
    setItems((prev) => [newItem, ...prev]);
    notify(`Confirmed and added ${newItem.name} from scan.`, 'success');
    setActiveTab('inventory');
  };

  // Module 6: Allergy handlers with duplicate prevention
  const handleAddAllergy = (
    entry: Omit<AllergyEntry, 'id'>
  ): { ok: boolean; error?: string } => {
    const normalized = entry.name.trim().toLowerCase();
    const exists = allergies.some((a) => a.name.trim().toLowerCase() === normalized);
    if (exists) {
      return { ok: false, error: `"${entry.name.trim()}" is already in your allergy profile.` };
    }
    const created: AllergyEntry = {
      id: `alg-${Date.now()}`,
      name: entry.name.trim(),
      severity: entry.severity,
      notes: entry.notes,
    };
    setAllergies((prev) => [...prev, created]);
    notify(`Added ${created.name} to allergy profile.`, 'success');
    return { ok: true };
  };

  const handleUpdateAllergy = (
    id: string,
    entry: Omit<AllergyEntry, 'id'>
  ): { ok: boolean; error?: string } => {
    const normalized = entry.name.trim().toLowerCase();
    const duplicate = allergies.some(
      (a) => a.id !== id && a.name.trim().toLowerCase() === normalized
    );
    if (duplicate) {
      return { ok: false, error: `"${entry.name.trim()}" is already saved.` };
    }
    setAllergies((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              name: entry.name.trim(),
              severity: entry.severity,
              notes: entry.notes,
            }
          : a
      )
    );
    notify(`Updated ${entry.name.trim()} allergy.`, 'success');
    return { ok: true };
  };

  const handleDeleteAllergyRequest = (entry: AllergyEntry) => {
    setConfirmDialog({
      title: `Remove ${entry.name}?`,
      message: `Recipes containing ${entry.name} will no longer be filtered out from your recommendations.`,
      confirmLabel: 'Remove allergy',
      destructive: true,
      onConfirm: () => {
        setAllergies((prev) => prev.filter((a) => a.id !== entry.id));
        notify(`Removed ${entry.name} from allergy profile.`, 'info');
      },
    });
  };

  return (
    <>
      {!currentUser ? (
        <AuthScreen
          existingAccounts={accounts}
          onLogin={handleLogin}
          onRegister={handleRegister}
          onNotify={notify}
        />
      ) : (
        <NavigationShell
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          onOpenScanner={() => setIsScannerOpen(true)}
          kitchenName={currentUser.kitchenName}
          userName={currentUser.fullName}
          alertCount={alertCount}
        >
          {activeTab === 'home' && (
            <HomeDashboard
              userName={currentUser.fullName}
              items={items}
              allergies={allergies}
              onNavigate={handleSelectTab}
              onOpenAddModal={openAddModal}
              onOpenScanner={() => setIsScannerOpen(true)}
              onSelectItem={openEditModal}
            />
          )}

          {activeTab === 'inventory' && (
            <FoodInventory
              items={items}
              onOpenAddModal={openAddModal}
              onOpenScanner={() => setIsScannerOpen(true)}
              onEditItem={openEditModal}
              onDeleteItem={handleDeleteFoodItemRequest}
            />
          )}

          {activeTab === 'expiry' && (
            <ExpiryMonitoring
              items={items}
              onEditItem={openEditModal}
            />
          )}

          {activeTab === 'recipes' && (
            <RecipeRecommendations
              items={items}
              allergies={allergies}
              onManageAllergies={() => handleSelectTab('profile')}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileScreen
              user={currentUser}
              allergies={allergies}
              onUpdateProfile={handleUpdateProfile}
              onChangePassword={handleChangePassword}
              onLogoutRequest={requestLogout}
              onAddAllergy={handleAddAllergy}
              onUpdateAllergy={handleUpdateAllergy}
              onDeleteAllergyRequest={handleDeleteAllergyRequest}
            />
          )}
        </NavigationShell>
      )}

      {/* Global Interactive Modals */}
      <FoodItemModal
        isOpen={isFoodModalOpen}
        editingItem={editingItem}
        onClose={() => {
          setIsFoodModalOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSaveFoodItem}
        onDeleteRequest={handleDeleteFoodItemRequest}
      />

      <LabelScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onConfirmAdd={handleConfirmScannedItem}
      />

      <ConfirmDialog
        dialog={confirmDialog}
        onClose={() => setConfirmDialog(null)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
