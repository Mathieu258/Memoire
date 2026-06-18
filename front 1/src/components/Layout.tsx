/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart3, 
  Users, 
  FileText, 
  CheckCircle2, 
  Clock, 
  Plus, 
  Settings, 
  LogOut,
  ChevronRight,
  Filter,
  Download,
  LayoutDashboard,
  ClipboardList,
  GraduationCap,
  Building2,
  Menu,
  X
} from 'lucide-react';
import { User, UserRole, InternshipApplication } from '../types';

interface SidebarProps {
  role: UserRole;
  activeItem: string;
  setActiveItem: (item: string) => void;
  onLogout: () => void;
  applications?: InternshipApplication[];
  user?: User;
  isMobile?: boolean;
}

const ROLE_LABELS: Record<UserRole, string> = {
  STUDENT: "Stagiaire",
  RESPONSABLE_ADMIN: "Resp. Administratif",
  RESPONSABLE_DIRECTION: "Resp. Direction",
  ENCADREUR: "Encadreur",
  ADMIN: "Administrateur",
};

const Sidebar = ({ role, activeItem, setActiveItem, onLogout, applications = [], user, isMobile = false }: SidebarProps) => {
  const items: Record<UserRole, { id: string; label: string; icon: any }[]> = {
    STUDENT: [
      { id: 'application', label: 'Ma Candidature', icon: FileText },
      { id: 'follow-up', label: 'Tableau de bord', icon: LayoutDashboard },
      { id: 'certificates', label: 'Attestation', icon: GraduationCap },
    ],
    RESPONSABLE_ADMIN: [
      { id: 'decisions', label: 'Liste des Demandes', icon: FileText },
      { id: 'applications', label: 'Affecter directions', icon: Building2 },
      { id: 'interns', label: "Vue d'ensemble", icon: BarChart3 },
    ],
    ADMIN: [
      { id: 'decisions', label: 'Liste des Demandes', icon: FileText },
      { id: 'applications', label: 'Affecter directions', icon: Building2 },
      { id: 'stages', label: 'Gérer les Stages', icon: ClipboardList },
      { id: 'users', label: 'Gérer les Utilisateurs', icon: Users },
      { id: 'interns', label: "Vue d'ensemble", icon: BarChart3 },
    ],
    RESPONSABLE_DIRECTION: [
      { id: 'applications', label: 'Liste des Demandes', icon: FileText },
      { id: 'assignments', label: 'Affectations tuteurs', icon: Users },
      { id: 'interns', label: 'Suivi Mémoires', icon: ClipboardList },
    ],
    ENCADREUR: [
      { id: 'interns', label: 'Suivi Mémoires', icon: ClipboardList },
    ]
  };

  const effectiveRole = user?.email === 'admin@mef.bj' ? 'ADMIN' : role;
  const currentItems = items[effectiveRole] || items['RESPONSABLE_ADMIN']; // Fallback gracefully to admin dashboard if anything unexpected happens

  const getBadge = (itemId: string) => {
    if (!applications || !applications.length) return null;

    if (effectiveRole === 'RESPONSABLE_ADMIN' || effectiveRole === 'ADMIN') {
      if (itemId === 'decisions') {
        const pending = applications.filter(a => a.status === 'PENDING').length;
        if (pending > 0) {
          return (
            <span className="ml-auto text-[10px] px-2 py-0.5 font-bold rounded-full bg-amber-100 text-amber-800 border border-amber-200 animate-pulse">
              {pending}
            </span>
          );
        }
      }
    }
    return null;
  };

  return (
    <div className={`w-64 bg-white border-r border-slate-200 flex flex-col ${isMobile ? 'h-full' : 'h-screen sticky top-0'}`}>
      <div className="p-4 border-b border-slate-100 flex items-center justify-start w-full">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 bg-mef-blue text-white rounded-xl flex items-center justify-center font-black text-sm relative overflow-hidden shrink-0">
            MEF
            <div className="absolute bottom-0 left-0 right-0 h-[3px] flex">
              <div className="flex-1 bg-[#008751]" />
              <div className="flex-1 bg-[#FCD116]" />
              <div className="flex-1 bg-[#E8112D]" />
            </div>
          </div>
          <div>
            <h1 className="font-display font-black text-mef-blue text-base leading-none">StageMEF</h1>
            <p className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wider mt-1.5 leading-none">Ministère des Finances</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 p-4 flex flex-col gap-1 overflow-y-auto">
        {currentItems.map((item) => {
          const isSelected = activeItem === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveItem(item.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-left ${
                isSelected 
                  ? 'bg-mef-blue text-white shadow-lg shadow-mef-blue/20' 
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              <span className="font-medium text-sm truncate">{item.label}</span>
              {getBadge(item.id)}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-100">
        <button 
          onClick={onLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-xl w-full text-red-600 hover:bg-red-50 transition-colors group text-left"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          <span className="font-medium text-sm">Déconnexion</span>
        </button>
      </div>
    </div>
  );
};

interface NavbarProps {
  user: User;
  onToggleMenu?: () => void;
}

const Navbar = ({ user, onToggleMenu }: NavbarProps) => {
  return (
    <header className="h-20 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-40">
      <div className="flex items-center gap-4 md:hidden">
        <button onClick={onToggleMenu} className="p-2 text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-lg active:scale-95 transition-all">
          <Menu className="w-6 h-6" />
        </button>
      </div>

      <div className="flex-1 hidden md:block"></div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-slate-900">{user.name}</p>
            <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
              {ROLE_LABELS[user.role] || "Stagiaire"}
            </p>
          </div>
          <div className="w-10 h-10 rounded-full bg-slate-200 border-2 border-white shadow-sm overflow-hidden shrink-0">
            <img 
              referrerPolicy="no-referrer"
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.name || 'User')}`} 
              alt={user.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </header>
  );
};

export const AppLayout = ({ 
  children, 
  user, 
  activeItem, 
  setActiveItem,
  onLogout,
  applications
}: { 
  children: React.ReactNode; 
  user: User; 
  activeItem: string; 
  setActiveItem: (item: string) => void;
  onLogout: () => void;
  applications?: InternshipApplication[];
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Mobile Sidebar Backed Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" 
            />
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative flex w-full max-w-[280px] flex-1 flex-col bg-white h-full"
            >
              <div className="absolute top-4 right-4 z-50">
                <button 
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors border"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="h-full">
                <Sidebar 
                  role={user.role} 
                  activeItem={activeItem} 
                  setActiveItem={(item) => {
                    setActiveItem(item);
                    setIsMobileMenuOpen(false);
                  }} 
                  onLogout={onLogout} 
                  applications={applications} 
                  user={user} 
                  isMobile 
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex flex-col">
        <Sidebar role={user.role} activeItem={activeItem} setActiveItem={setActiveItem} onLogout={onLogout} applications={applications} user={user} />
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar user={user} onToggleMenu={() => setIsMobileMenuOpen(true)} />
        <main className="p-4 md:p-8 flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
