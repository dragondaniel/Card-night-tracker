import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Spade, Club } from 'lucide-react';

type MenuContextType = {
  openMenu: () => void;
  closeMenu: () => void;
};

const MenuContext = createContext<MenuContextType | null>(null);

export function useMenu() {
  const ctx = useContext(MenuContext);
  if (!ctx) throw new Error('useMenu must be used within MenuProvider');
  return ctx;
}

export function MenuProvider({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const openMenu = useCallback(() => setVisible(true), []);
  const closeMenu = useCallback(() => setVisible(false), []);

  const navigateTo = (path: string) => {
    closeMenu();
    navigate(path);
  };

  const items = [
    { label: 'Poker Night', path: '/poker', icon: Spade },
    { label: 'Big 2', path: '/big2', icon: Club },
  ];

  return (
    <MenuContext.Provider value={{ openMenu, closeMenu }}>
      {children}
      {visible && (
        <div
          className="fixed inset-0 z-50 bg-black/60 animate-fade-in"
          onClick={closeMenu}
        >
          <div
            className="absolute left-0 top-0 bottom-0 w-72 bg-slate-950 border-r border-slate-800 animate-slide-in flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-6 border-b border-slate-800">
              <span className="text-xl font-bold text-slate-100">Menu</span>
              <button onClick={closeMenu} className="p-1 -mr-1">
                <X size={22} className="text-slate-400" />
              </button>
            </div>
            <div className="py-2 flex-1">
              {items.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.path;
                return (
                  <button
                    key={item.path}
                    onClick={() => navigateTo(item.path)}
                    className={`w-full flex items-center gap-3.5 px-5 py-4 transition-colors ${
                      active
                        ? 'bg-slate-800 text-sky-400'
                        : 'text-slate-300 hover:bg-slate-800/50'
                    }`}
                  >
                    <Icon size={22} strokeWidth={2.5} />
                    <span className="text-base font-semibold">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </MenuContext.Provider>
  );
}

export function HamburgerButton() {
  const { openMenu } = useMenu();
  return (
    <button onClick={openMenu} className="p-1 -ml-1">
      <Menu size={24} className="text-slate-400" strokeWidth={2.5} />
    </button>
  );
}
