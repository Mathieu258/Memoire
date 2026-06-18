import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { StageCertificate } from '../components/StageCertificate';
import { 
  BarChart3, 
  Users, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Search, 
  Filter, 
  Eye, 
  UserPlus, 
  ChevronDown, 
  Check, 
  X, 
  Building2, 
  UserCheck, 
  Trash2, 
  Briefcase,
  FileDown,
  Edit2,
  Calendar,
  ArrowRight
} from 'lucide-react';
import { User, UserRole, InternshipApplication, ApplicationStatus, DEPARTMENTS } from '../types';

interface RecordDashboardProps {
  currentUser: User;
  activeItem: string;
  setActiveItem: (item: string) => void;
  applications: InternshipApplication[];
  setApplications: React.Dispatch<React.SetStateAction<InternshipApplication[]>>;
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
}

export const AdminDashboard = ({ 
  currentUser, 
  activeItem = 'overview', 
  setActiveItem,
  applications, 
  setApplications, 
  users, 
  setUsers 
}: RecordDashboardProps) => {

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ApplicationStatus>('ALL');
  const [selectedApp, setSelectedApp] = useState<InternshipApplication | null>(null);
  const [previewApp, setPreviewApp] = useState<InternshipApplication | null>(null);
  
  const isResponsableAdmin = currentUser.role === 'RESPONSABLE_ADMIN';
  
  // States for User management Form
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deleteConfirmUser, setDeleteConfirmUser] = useState<User | null>(null);
  const [userForm, setUserForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    role: 'STUDENT' as UserRole,
    department: ''
  });

  // States for Allocation Modal
  const [allocationApp, setAllocationApp] = useState<InternshipApplication | null>(null);
  const [selectedDept, setSelectedDept] = useState('');

  // 1. Applications filters
  const filteredApps = applications.filter(app => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = 
      app.studentName.toLowerCase().includes(searchLower) || 
      app.email.toLowerCase().includes(searchLower) ||
      (app.domain || "").toLowerCase().includes(searchLower);
    const matchesStatus = statusFilter === 'ALL' || 
      (statusFilter === 'ACCEPTED' && (app.status === 'ACCEPTED' || app.status === 'IN_PROGRESS' || app.status === 'COMPLETED')) ||
      app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Dedicated filtered lists for Responsable Administratif
  const searchLowerVal = searchQuery.toLowerCase();
  const searchFilteredApps = applications.filter(app => 
    app.studentName.toLowerCase().includes(searchLowerVal) || 
    app.email.toLowerCase().includes(searchLowerVal) ||
    (app.domain || "").toLowerCase().includes(searchLowerVal)
  );

  const validatedAppsForAllocation = searchFilteredApps.filter(app => 
    app.status === 'ACCEPTED' || app.status === 'IN_PROGRESS' || app.status === 'COMPLETED'
  );

  const pendingAppsForDecisions = searchFilteredApps.filter(app => 
    app.status === 'PENDING'
  );

  // Statistics calculation
  const totalCount = applications.length;
  const pendingCount = applications.filter(a => a.status === 'PENDING').length;
  const acceptedCount = applications.filter(a => a.status === 'ACCEPTED' || a.status === 'IN_PROGRESS').length;
  const rejectedCount = applications.filter(a => a.status === 'REJECTED').length;

  const STATS = [
    { label: 'Total Demandes', value: totalCount, icon: BarChart3, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'En attente', value: pendingCount, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Acceptées / Actives', value: acceptedCount, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Refusées', value: rejectedCount, icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50' },
  ];

  // Action handlers
  const handleApproveApp = (appId: string) => {
    setApplications(prev => prev.map(app => 
      app.id === appId ? { ...app, status: 'ACCEPTED' } : app
    ));
    if (selectedApp?.id === appId) {
      setSelectedApp(prev => prev ? { ...prev, status: 'ACCEPTED' } : null);
    }
  };

  const handleRejectApp = (appId: string) => {
    setApplications(prev => prev.map(app => 
      app.id === appId ? { ...app, status: 'REJECTED' } : app
    ));
    if (selectedApp?.id === appId) {
      setSelectedApp(prev => prev ? { ...prev, status: 'REJECTED' } : null);
    }
  };

  const handleCompleteStage = (appId: string) => {
    setApplications(prev => prev.map(app => 
      app.id === appId ? { ...app, status: 'COMPLETED' } : app
    ));
  };

  // Assign App to Direction (Responsable Administratif action)
  const handleOpenAllocation = (app: InternshipApplication) => {
    setAllocationApp(app);
    setSelectedDept(app.department || DEPARTMENTS[0]);
  };

  const handleSaveAllocation = () => {
    if (!allocationApp) return;
    setApplications(prev => prev.map(app => 
      app.id === allocationApp.id 
        ? { ...app, department: selectedDept, status: app.status === 'PENDING' ? 'ACCEPTED' : app.status } 
        : app
    ));
    setAllocationApp(null);
  };

  // User management action handlers
  const handleOpenAddUser = () => {
    setEditingUser(null);
    setUserForm({
      firstName: '',
      lastName: '',
      email: '',
      role: 'STUDENT',
      department: ''
    });
    setShowUserModal(true);
  };

  const handleOpenEditUser = (u: User) => {
    setEditingUser(u);
    setUserForm({
      firstName: u.firstName,
      lastName: u.lastName,
      email: u.email,
      role: u.role,
      department: u.department || ''
    });
    setShowUserModal(true);
  };

  const handleDeleteUser = (userId: string) => {
    const userToDelete = users.find(u => u.id === userId);
    if (userToDelete) {
      setDeleteConfirmUser(userToDelete);
    }
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUser) {
      // Edit mode
      setUsers(prev => prev.map(u => 
        u.id === editingUser.id 
          ? { 
              ...u, 
              firstName: userForm.firstName, 
              lastName: userForm.lastName, 
              name: `${userForm.firstName} ${userForm.lastName}`,
              email: userForm.email,
              role: userForm.role,
              department: userForm.department || undefined
            } 
          : u
      ));
    } else {
      // Create mode
      const newUser: User = {
        id: 'user_' + Math.random().toString(36).substring(2, 9),
        firstName: userForm.firstName,
        lastName: userForm.lastName,
        name: `${userForm.firstName} ${userForm.lastName}`,
        email: userForm.email,
        role: userForm.role,
        department: userForm.department || undefined
      };
      setUsers(prev => [...prev, newUser]);
    }
    setShowUserModal(false);
  };

  const getRoleLabel = (role: UserRole) => {
    const dict: Record<UserRole, string> = {
      STUDENT: 'Stagiaire',
      RESPONSABLE_ADMIN: 'Resp. Administratif',
      RESPONSABLE_DIRECTION: 'Resp. Direction',
      ENCADREUR: 'Encadreur de Stage',
      ADMIN: 'Administrateur',
    };
    return dict[role] || role;
  };

  const StatusBadge = ({ status }: { status: ApplicationStatus }) => {
    const configs: Record<ApplicationStatus, any> = {
      PENDING: { label: 'En attente', class: 'bg-amber-50 text-amber-600 border border-amber-200' },
      ACCEPTED: { label: 'Acceptée', class: 'bg-green-50 text-green-700 border border-green-200' },
      REJECTED: { label: 'Refusée', class: 'bg-red-50 text-red-700 border border-red-200' },
      IN_PROGRESS: { label: 'Acceptée', class: 'bg-green-50 text-green-700 border border-green-200' },
      COMPLETED: { label: 'Acceptée', class: 'bg-green-50 text-green-700 border border-green-200' },
    };
    const config = configs[status] || configs.PENDING;
    return (
      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${config.class}`}>
        {config.label}
      </span>
    );
  };

  // RENDER SECTIONS BASED ON SELECTED SIDEBAR ITEM
  const renderSubContent = () => {
    switch (activeItem) {
      case 'overview':
        return (
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-display font-bold text-slate-900">Espace Responsable Administratif</h2>
            </div>

            {/* Stats Block */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {STATS.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 group flex items-center justify-between"
                >
                  <div className="space-y-1">
                    <span className="text-slate-500 text-xs font-extrabold uppercase tracking-widest leading-normal block">
                      {stat.label}
                    </span>
                    <h3 className="text-3xl md:text-4xl font-display font-black text-slate-900 tracking-tight">
                      {stat.value}
                    </h3>
                  </div>
                  <div className={`${stat.bg} ${stat.color} p-3.5 rounded-xl group-hover:scale-105 transition-transform duration-300 shrink-0`}>
                    <stat.icon className="w-5 h-5 md:w-6 md:h-6" />
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Main Full Width Section */}
            <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between w-full">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-slate-950 text-base flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-mef-blue" />
                      Répartition des Stagiaires par Direction
                    </h3>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">Statistiques d'attribution des stagiaires acceptés et actifs.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-5 mt-6">
                  {DEPARTMENTS.map((dept) => {
                    const count = applications.filter(a => a.department === dept && (a.status === 'ACCEPTED' || a.status === 'IN_PROGRESS' || a.status === 'COMPLETED')).length;
                    const pct = acceptedCount > 0 ? Math.round((count / acceptedCount) * 100) : 0;
                    return (
                      <div key={dept} className="space-y-1.5 group">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-slate-700 font-bold group-hover:text-mef-blue transition-colors truncate max-w-[280px]" title={dept}>{dept}</span>
                          <span className="text-slate-400 font-bold shrink-0">{count} {count > 1 ? 'stagiaires' : 'stagiaire'} <span className="text-slate-300 ml-1">({pct}%)</span></span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                            className="bg-mef-blue h-full rounded-full group-hover:bg-green-600 transition-colors"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">Total Affectations Visées : {acceptedCount} stagiaires</span>
                <button 
                  onClick={() => setActiveItem('interns')} 
                  className="text-xs font-bold text-mef-blue hover:text-mef-blue/80 flex items-center gap-1 hover:underline cursor-pointer"
                >
                  Attribuer des directions
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

          </div>
        );

      case 'decisions':
        return (
          <div className="space-y-6">
            {/* Title Card */}
            <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h2 className="font-bold text-[#0c2444] text-2xl tracking-tight">Liste des Demandes</h2>
                <p className="text-xs md:text-sm text-slate-500 mt-1">Examiner les dossiers de candidature reçus, valider ou refuser les demandes de stage sous votre responsabilité administrative.</p>
              </div>
            </div>

            {/* Search bar */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex items-center gap-3">
              <Search className="w-5 h-5 text-slate-400" />
              <input 
                type="text"
                placeholder="Rechercher par nom de stagiaire ou spécialité..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full text-slate-800 placeholder-slate-400 focus:outline-none bg-transparent text-sm font-semibold"
              />
            </div>

            {/* Applications list table */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-wider">CANDIDAT / COORDONNÉES</th>
                      <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-wider">DÉTAILS ACADÉMIQUES</th>
                      <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-wider">DATES SOUHAITÉES</th>
                      <th className="px-6 py-4 text-right text-xs font-black text-slate-500 uppercase tracking-wider">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pendingAppsForDecisions.length > 0 ? pendingAppsForDecisions.map(app => (
                      <tr key={app.id} className="hover:bg-slate-50/20 transition-all font-sans">
                        <td className="px-6 py-5 whitespace-nowrap">
                          <p className="text-sm font-bold text-slate-900 leading-snug">{app.studentName}</p>
                          <p className="text-xs text-slate-400 font-medium mt-0.5">{app.email}</p>
                          <p className="text-[11px] text-slate-400 font-semibold">{app.phoneNumber || '+229 -- -- -- --'}</p>
                        </td>
                        <td className="px-6 py-5">
                          <p className="text-xs font-bold text-slate-800 leading-snug">{app.domain}</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                            {app.academicLevel} • {app.stageType}
                          </p>
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap">
                          <p className="text-xs text-slate-850 font-bold leading-none">Début : {app.startDate || 'Non définie'}</p>
                          <p className="text-xs text-slate-850 font-bold leading-none mt-1.5">Fin : {app.endDate || 'Non définie'}</p>
                        </td>
                        <td className="px-6 py-5 text-right">
                          <div className="flex items-center justify-end gap-3 justify-wrap">
                            {/* File preview */}
                            <button 
                              onClick={() => setSelectedApp(app)}
                              className="p-2 border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-800 rounded-lg shadow-sm transition-colors"
                              title="Examiner le dossier"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            
                            {/* Decision Buttons */}
                            {currentUser.email !== 'resp.admin@mef.bj' && (
                              <div className="flex gap-1.5">
                                <button
                                  onClick={() => handleApproveApp(app.id)}
                                  className={`px-3.5 py-2 rounded-lg text-xs font-bold shadow-sm flex items-center gap-1 transition-all ${
                                    app.status === 'ACCEPTED' || app.status === 'IN_PROGRESS' || app.status === 'COMPLETED'
                                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold'
                                      : 'bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 border border-slate-200'
                                  }`}
                                  title="Valider la candidature"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  Valider
                                </button>
                                <button
                                  onClick={() => handleRejectApp(app.id)}
                                  className={`px-3.5 py-2 rounded-lg text-xs font-bold shadow-sm flex items-center gap-1 transition-all ${
                                    app.status === 'REJECTED'
                                      ? 'bg-rose-600 hover:bg-rose-700 text-white font-extrabold'
                                      : 'bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-700 border border-slate-200'
                                  }`}
                                  title="Rejeter la candidature"
                                >
                                  <X className="w-3.5 h-3.5" />
                                  Refuser
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={4} className="px-6 py-12 text-center text-slate-400 font-bold text-xs leading-relaxed">
                          Félicitations ! Vous avez traité tous les dossiers de candidature reçus en suspens.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      case 'applications':
        return (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {isResponsableAdmin ? "Affecter directions" : "Demandes de Stage"}
                </h2>
                <p className="text-xs text-slate-500 font-medium">
                  {isResponsableAdmin 
                    ? "Consulter la liste des candidats validés pour leur affecter une direction ou service au sein du Ministère." 
                    : "Consulter la liste, examiner les dossiers et affecter les stagiaires."}
                </p>
              </div>
              {!isResponsableAdmin && (
                <div className="flex flex-wrap items-center gap-2">
                  <button 
                    onClick={() => setStatusFilter('ALL')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${statusFilter === 'ALL' ? 'bg-mef-blue text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                  >
                    Tous
                  </button>
                  <button 
                    onClick={() => setStatusFilter('PENDING')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${statusFilter === 'PENDING' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                  >
                    En attente
                  </button>
                  <button 
                    onClick={() => setStatusFilter('ACCEPTED')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${statusFilter === 'ACCEPTED' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                  >
                    Acceptées
                  </button>
                  <button 
                    onClick={() => setStatusFilter('REJECTED')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${statusFilter === 'REJECTED' ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                  >
                    Refusées
                  </button>
                </div>
              )}
            </div>

            {/* Filter Search Input */}
            <div className="flex gap-4 items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <Search className="w-5 h-5 text-slate-400 ml-1" />
              <input
                type="text"
                placeholder="Rechercher par nom de stagiaire ou spécialité..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="flex-1 text-sm bg-transparent outline-none border-none text-black font-semibold placeholder:text-slate-400"
              />
            </div>

            {/* Applications List Table */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Candidat / Coordonnées</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Détails Académiques</th>
                      {isResponsableAdmin && (
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Dates Souhaitées</th>
                      )}
                      {!isResponsableAdmin && (
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Affectation Direction</th>
                      )}
                      {!isResponsableAdmin && (
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Statut</th>
                      )}
                      <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(isResponsableAdmin ? validatedAppsForAllocation : filteredApps).length > 0 ? (isResponsableAdmin ? validatedAppsForAllocation : filteredApps).map(app => (
                      <tr key={app.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <p className="text-sm font-bold text-slate-900">{app.studentName}</p>
                          <p className="text-xs text-slate-400 font-medium">{app.email}</p>
                          <p className="text-[10px] text-slate-500 font-semibold">{app.phoneNumber}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-xs font-bold text-slate-700 leading-normal">{app.domain}</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">{app.academicLevel} • {app.stageType}</p>
                        </td>
                        {isResponsableAdmin && (
                          <td className="px-6 py-4">
                            <div className="text-xs font-semibold text-slate-700 space-y-0.5">
                              <div>Début : <span className="font-bold text-slate-900">{app.startDate}</span></div>
                              <div>Fin : <span className="font-bold text-slate-900">{app.endDate}</span></div>
                            </div>
                          </td>
                        )}
                        {!isResponsableAdmin && (
                          <td className="px-6 py-4">
                            {app.department ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 border border-teal-200 text-xs font-bold">
                                <Building2 className="w-3.5 h-3.5" />
                                {app.department}
                              </span>
                            ) : (
                              <span className="text-xs text-amber-600 font-bold italic">Non assignée</span>
                            )}
                          </td>
                        )}
                        {!isResponsableAdmin && (
                          <td className="px-6 py-4">
                            <StatusBadge status={app.status} />
                          </td>
                        )}
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => setSelectedApp(app)}
                              className="p-2 bg-slate-50 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-950 transition-all"
                              title="Examiner le dossier"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            {/* Affecter à une direction option (Visible to Responsable Administratif & Admin) */}
                            {isResponsableAdmin && (
                              <button
                                onClick={() => handleOpenAllocation(app)}
                                className="px-2.5 py-1.5 bg-mef-blue/90 hover:bg-mef-blue text-white rounded-lg text-xs font-bold shadow-sm inline-flex items-center gap-1 transition-all"
                                title="Affecter à une Direction"
                              >
                                <Building2 className="w-3.5 h-3.5" />
                                Affecter
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={4} className="px-6 py-12 text-center text-slate-500 font-medium">
                          Aucun candidat validé n'est disponible ou ne correspond à vos critères de recherche.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      case 'users':
        return (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Base des Utilisateurs (Gestion)</h2>
                <p className="text-xs text-slate-500 font-medium">Ajouter, modifier ou révoquer les accès et rôles des collaborateurs et des stagiaires.</p>
              </div>
              <button
                onClick={handleOpenAddUser}
                className="px-4 py-2.5 bg-mef-blue text-white font-bold rounded-xl shadow-lg shadow-mef-blue/20 hover:scale-[1.01] active:size-[0.99] transition-all flex items-center gap-2 text-xs"
              >
                <UserPlus className="w-4 h-4" />
                Nouvel acteur
              </button>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Identité / Email</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Rôle du Système</th>
                      <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.map(u => (
                      <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-slate-100/80 text-mef-blue flex items-center justify-center font-bold text-xs uppercase">
                              {u.firstName.charAt(0)}{u.lastName.charAt(0)}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-950">{u.name}</p>
                              <p className="text-xs text-slate-400 font-mono">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            u.role === 'RESPONSABLE_ADMIN' ? 'bg-purple-50 text-purple-700 border border-purple-200' :
                            u.role === 'RESPONSABLE_DIRECTION' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' :
                            u.role === 'ENCADREUR' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                            'bg-blue-50 text-blue-700 border border-blue-100'
                          }`}>
                            {getRoleLabel(u.role)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleOpenEditUser(u)}
                              className="p-1.5 hover:bg-slate-100 text-slate-600 hover:text-mef-blue transition-colors rounded-lg"
                              title="Modifier l'acteur"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              disabled={u.id === currentUser.id}
                              onClick={() => handleDeleteUser(u.id)}
                              className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors rounded-lg disabled:opacity-40"
                              title="Supprimer l'accès"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      case 'stages':
        return (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900">Suivi & Pilotage des Stages Actifs</h2>
              <p className="text-xs text-slate-500 font-medium">Gérer les périodes d'activités, affecter des tuteurs de stage et clore les sessions.</p>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Stagiaire</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Direction & Encadreur</th>
                      <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Opérations</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {applications.filter(a => a.status === 'ACCEPTED' || a.status === 'IN_PROGRESS' || a.status === 'COMPLETED').map(app => (
                      <tr key={app.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <p className="text-sm font-bold text-slate-950">{app.studentName}</p>
                          <p className="text-[10px] text-slate-400 font-medium">{app.email}</p>
                          <p className="text-[10px] text-slate-500 font-semibold">{app.startDate} à {app.endDate}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-xs font-bold text-slate-700">{app.department || 'Chef de cabinet'}</p>
                          <p className="text-[10px] text-slate-400 font-semibold uppercase">Tuteur: {app.supervisorName || 'Non désigné'}</p>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {app.status !== 'COMPLETED' ? (
                            <button
                              onClick={() => handleCompleteStage(app.id)}
                              className="px-2.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg text-xs shadow-sm shadow-purple-600/10 transition-colors cursor-pointer"
                            >
                              Valider Stage (Clôture)
                            </button>
                          ) : (
                            <div className="flex flex-col gap-1 items-end">
                              <span className="text-xs text-purple-600 font-bold bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-200 block">
                                Archivé / Clôturé
                              </span>
                              <button
                                onClick={() => setPreviewApp(app)}
                                className="px-2 py-0.5 mt-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded text-[10px] border border-indigo-150 cursor-pointer text-center block"
                              >
                                📄 Attestation A4
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      case 'interns':
        return (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {isResponsableAdmin ? "Vue d'ensemble" : "Affectation des Directions"}
                </h2>
                <p className="text-xs text-slate-500 font-medium font-sans">
                  Consulter l'historique des orientations
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button 
                  onClick={() => setStatusFilter('ALL')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${statusFilter === 'ALL' ? 'bg-mef-blue text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  Tous
                </button>
                <button 
                  onClick={() => setStatusFilter('PENDING')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${statusFilter === 'PENDING' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  En attente
                </button>
                <button 
                  onClick={() => setStatusFilter('ACCEPTED')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${statusFilter === 'ACCEPTED' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  Acceptées
                </button>
                <button 
                  onClick={() => setStatusFilter('REJECTED')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${statusFilter === 'REJECTED' ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  Refusées
                </button>
              </div>
            </div>

            {/* Filter Search Input */}
            <div className="flex gap-4 items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <Search className="w-5 h-5 text-slate-400 ml-1" />
              <input
                type="text"
                placeholder="Rechercher par nom de stagiaire ou spécialité..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="flex-1 text-sm bg-transparent outline-none border-none text-black font-semibold placeholder:text-slate-400"
              />
            </div>

            {/* Applications List Table */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Candidat / Coordonnées</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Détails Académiques</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Affectation Direction</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Statut</th>
                      <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Examen</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredApps.length > 0 ? filteredApps.map(app => (
                      <tr key={app.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <p className="text-sm font-bold text-slate-900">{app.studentName}</p>
                          <p className="text-xs text-slate-400 font-medium">{app.email}</p>
                          <p className="text-[10px] text-slate-500 font-semibold">{app.phoneNumber}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-xs font-bold text-slate-700 leading-normal">{app.domain}</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">{app.academicLevel} • {app.stageType}</p>
                        </td>
                        <td className="px-6 py-4">
                          {app.department ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 border border-teal-200 text-xs font-bold">
                              <Building2 className="w-3.5 h-3.5" />
                              {app.department}
                            </span>
                          ) : (
                            <span className="text-xs text-amber-600 font-bold italic">Non assignée</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge status={app.status} />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => setSelectedApp(app)}
                            className="p-2 bg-slate-50 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-950 transition-all inline-flex items-center gap-1 text-xs font-bold"
                            title="Examiner le dossier"
                          >
                            <Eye className="w-4 h-4" />
                            Voir
                          </button>
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center text-slate-500 font-medium">
                          Aucun dossier de candidature ne correspond aux filtres.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-8">
      {renderSubContent()}

      {/* 1. VIEW DOSSIER / CANDIDATURE DETAIL MODAL */}
      <AnimatePresence>
        {selectedApp && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl border border-slate-100"
            >
              <div className="p-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Dossier de candidature</h3>
                  <p className="text-xs text-slate-500 font-medium">Examen détaillé des pièces justificatives fournies.</p>
                </div>
                <button 
                  onClick={() => setSelectedApp(null)} 
                  className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                {/* Visual Benin flag ribbon */}
                <div className="h-1 -mx-6 -mt-6 flex">
                  <div className="flex-1 bg-benin-green" />
                  <div className="flex-1 bg-benin-yellow" />
                  <div className="flex-1 bg-benin-red" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Nom complet</span>
                    <p className="text-sm font-bold text-slate-900 mt-0.5">{selectedApp.studentName}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Niveau d'études</span>
                    <p className="text-sm font-bold text-slate-900 mt-0.5">{selectedApp.academicLevel}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Adresse Email</span>
                    <p className="text-sm font-semibold text-slate-800 mt-0.5">{selectedApp.email}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Numéro de téléphone</span>
                    <p className="text-sm font-semibold text-slate-800 mt-0.5">{selectedApp.phoneNumber}</p>
                  </div>
                </div>

                <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100">
                  <span className="text-[10px] font-bold text-mef-blue uppercase tracking-widest block">Option de stage recherchée</span>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-sm font-bold text-slate-900">{selectedApp.domain}</p>
                    <span className="px-2.5 py-0.5 bg-mef-blue text-white text-[10px] font-black rounded-full uppercase">
                      {selectedApp.stageType}
                    </span>
                  </div>
                </div>

                <div className="p-4 bg-slate-50/70 rounded-2xl border border-slate-200 grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Date de début souhaitée</span>
                    <p className="text-xs font-bold text-slate-900 mt-1">{selectedApp.startDate || 'Non spécifiée'}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Date de fin souhaitée</span>
                    <p className="text-xs font-bold text-slate-900 mt-1">{selectedApp.endDate || 'Non spécifiée'}</p>
                  </div>
                </div>

                {/* Upladed Files Simulator block */}
                <div className="space-y-3">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Pièces Jointes Déposées</span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3 border border-slate-200 hover:border-mef-blue bg-slate-50 hover:bg-slate-50/20 rounded-xl flex items-center justify-between cursor-pointer group transition-all">
                      <div className="flex items-center gap-2">
                        <FileDown className="w-5 h-5 text-slate-400 group-hover:text-mef-blue" />
                        <div>
                          <p className="text-xs font-bold text-slate-700">Curriculum Vitae</p>
                          <p className="text-[9px] text-slate-400 font-bold uppercase">PDF (1.2 MB)</p>
                        </div>
                      </div>
                      <span className="text-[10px] text-mef-blue font-bold group-hover:underline">Ouvrir</span>
                    </div>

                    <div className="p-3 border border-slate-200 hover:border-mef-blue bg-slate-50 hover:bg-slate-50/20 rounded-xl flex items-center justify-between cursor-pointer group transition-all">
                      <div className="flex items-center gap-2">
                        <FileDown className="w-5 h-5 text-slate-400 group-hover:text-mef-blue" />
                        <div>
                          <p className="text-xs font-bold text-slate-700">Lettre de motivation</p>
                          <p className="text-[9px] text-slate-400 font-bold uppercase">PDF (512 KB)</p>
                        </div>
                      </div>
                      <span className="text-[10px] text-mef-blue font-bold group-hover:underline">Ouvrir</span>
                    </div>

                    {selectedApp.stageType === 'Académique' && (
                      <div className="p-3 border border-slate-200 hover:border-mef-blue bg-slate-50 hover:bg-slate-50/20 rounded-xl flex items-center justify-between cursor-pointer group col-span-1 sm:col-span-2 transition-all">
                        <div className="flex items-center gap-2">
                          <FileDown className="w-5 h-5 text-slate-400 group-hover:text-mef-blue" />
                          <div>
                            <p className="text-xs font-bold text-slate-700">Lettre de Recommandation Académique</p>
                            <p className="text-[9px] text-slate-400 font-bold uppercase">PDF (900 KB)</p>
                          </div>
                        </div>
                        <span className="text-[10px] text-mef-blue font-bold group-hover:underline">Ouvrir</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">État de validation</span>
                  <StatusBadge status={selectedApp.status} />
                </div>
                <div className="flex gap-2">
                  {isResponsableAdmin && currentUser.email !== 'resp.admin@mef.bj' && selectedApp.status === 'PENDING' && (
                    <>
                      <button
                        onClick={() => handleRejectApp(selectedApp.id)}
                        className="px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 font-bold rounded-xl text-xs transition-colors"
                      >
                        Refuser le dossier
                      </button>
                      <button
                        onClick={() => handleApproveApp(selectedApp.id)}
                        className="px-4 py-2 bg-mef-blue text-white font-bold rounded-xl text-xs shadow-md shadow-mef-blue/20 transition-all"
                      >
                        Accepter le dossier
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => {
                      handleOpenAllocation(selectedApp);
                      setSelectedApp(null);
                    }}
                    className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-xl text-xs transition-colors"
                  >
                    Réaffecter la Direction
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. DIRECTION ALLOCATION MODAL (For both Admin & RA) */}
      <AnimatePresence>
        {allocationApp && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-100"
            >
              <div className="p-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900">Affectation de Direction</h3>
                  <p className="text-xs text-slate-500 font-medium">{allocationApp.studentName}</p>
                </div>
                <button onClick={() => setAllocationApp(null)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4 text-black">
                <p className="text-xs text-slate-600 font-medium">
                  Veuillez désigner la Direction dans laquelle ce stagiaire effectuera son stage au Ministère de l'Économie et des Finances :
                </p>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block ml-1">Sélectionner la Direction</label>
                  <select
                    value={selectedDept}
                    onChange={e => setSelectedDept(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-250 rounded-xl focus:outline-none focus:ring-2 focus:ring-mef-blue/20 font-semibold"
                  >
                    {DEPARTMENTS.map((dept, key) => (
                      <option key={key} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="p-6 bg-slate-50 border-t border-slate-150 flex justify-end gap-2">
                <button
                  onClick={() => setAllocationApp(null)}
                  className="px-4 py-2 hover:bg-slate-200 text-slate-600 font-bold rounded-xl text-xs"
                >
                  Annuler
                </button>
                <button
                  onClick={handleSaveAllocation}
                  className="px-4 py-2 bg-mef-blue text-white font-bold rounded-xl text-xs shadow-md shadow-mef-blue/20"
                >
                  Enregistrer l'Affectation
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. USER MANAGEMENT CREATE OR EDIT MODAL */}
      <AnimatePresence>
        {showUserModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-100"
            >
              <form onSubmit={handleSaveUser}>
                <div className="p-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900">{editingUser ? 'Modifier l\'acteur' : 'Nouvel acteur Ministère'}</h3>
                    <p className="text-xs text-slate-500 font-medium">Configurez les droits d'accès et d'action.</p>
                  </div>
                  <button type="button" onClick={() => setShowUserModal(false)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-6 space-y-4 text-black text-left">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Prénom</label>
                      <input 
                        type="text" 
                        required
                        value={userForm.firstName}
                        onChange={e => setUserForm(prev => ({ ...prev, firstName: e.target.value }))}
                        className="w-full px-3 py-2 border rounded-xl text-xs text-slate-800 font-semibold"
                        placeholder="Ex: Marc"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Nom</label>
                      <input 
                        type="text" 
                        required
                        value={userForm.lastName}
                        onChange={e => setUserForm(prev => ({ ...prev, lastName: e.target.value }))}
                        className="w-full px-3 py-2 border rounded-xl text-xs text-slate-800 font-semibold"
                        placeholder="Ex: DOSSA"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Email d'authentification</label>
                    <input 
                      type="email" 
                      required
                      value={userForm.email}
                      onChange={e => setUserForm(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full px-3 py-2 border rounded-xl text-xs text-slate-800 font-semibold"
                      placeholder="Ex: m.dossa@mef.bj"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Rôle / Acteur</label>
                    <select
                      value={userForm.role}
                      onChange={e => setUserForm(prev => ({ ...prev, role: e.target.value as UserRole }))}
                      className="w-full px-3 py-2 border rounded-xl text-xs font-semibold text-slate-800"
                    >
                      <option value="STUDENT">Stagiaire (Candidat)</option>
                      <option value="RESPONSABLE_ADMIN">Responsable Administratif</option>
                      <option value="RESPONSABLE_DIRECTION">Responsable de Direction</option>
                      <option value="ENCADREUR">Encadreur de Stage</option>
                    </select>
                  </div>

                  {/* Department binding if direction manager or supervisor */}
                  {(userForm.role === 'RESPONSABLE_DIRECTION' || userForm.role === 'ENCADREUR') && (
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Affecté à la Direction</label>
                      <select
                        value={userForm.department}
                        onChange={e => setUserForm(prev => ({ ...prev, department: e.target.value }))}
                        className="w-full px-3 py-2 border rounded-xl text-xs font-semibold text-slate-800"
                      >
                        <option value="">Sélectionner une direction</option>
                        {DEPARTMENTS.map((dept, k) => (
                          <option key={k} value={dept}>{dept}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div className="p-6 bg-slate-50 border-t border-slate-150 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowUserModal(false)}
                    className="px-4 py-2 hover:bg-slate-200 text-slate-600 font-bold rounded-xl text-xs"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-mef-blue text-white font-bold rounded-xl text-xs shadow-md shadow-mef-blue/20"
                  >
                    {editingUser ? 'Sauvegarder' : 'Créer l\'utilisateur'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 4. USER DELETE CONFIRMATION MODAL */}
      <AnimatePresence>
        {deleteConfirmUser && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-100"
            >
              <div className="p-6 bg-red-50 border-b border-red-100 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-red-900">Confirmer la suppression</h3>
                  <p className="text-xs text-red-700/80 font-medium">Cette action est irréversible.</p>
                </div>
                <button type="button" onClick={() => setDeleteConfirmUser(null)} className="text-red-400 hover:text-red-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-3 text-left">
                <p className="text-sm text-slate-600">
                  Êtes-vous sûr de vouloir supprimer l'utilisateur <strong className="text-slate-900">{deleteConfirmUser.name}</strong> (<span className="font-mono text-xs">{deleteConfirmUser.email}</span>) de la base de données ?
                </p>
              </div>

              <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmUser(null)}
                  className="px-4 py-2 hover:bg-slate-200 text-slate-600 font-bold rounded-xl text-xs"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUsers(prev => prev.filter(u => u.id !== deleteConfirmUser.id));
                    setDeleteConfirmUser(null);
                  }}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs shadow-md shadow-red-600/20"
                >
                  Supprimer
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Render overlay certificate viewer modal */}
      {previewApp && (
        <StageCertificate 
          application={previewApp} 
          onClose={() => setPreviewApp(null)} 
        />
      )}
    </div>
  );
};
