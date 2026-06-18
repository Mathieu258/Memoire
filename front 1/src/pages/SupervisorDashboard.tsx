import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { StageCertificate } from '../components/StageCertificate';
import { 
  Users, 
  ClipboardList, 
  Clock, 
  CheckCircle2, 
  BookOpen, 
  Plus, 
  Send, 
  Check, 
  UserCheck, 
  AlertCircle, 
  FileText,
  Eye,
  Award,
  X,
  Search,
  Building2
} from 'lucide-react';
import { User, UserRole, InternshipApplication, ApplicationStatus } from '../types';

interface SupervisorDashboardProps {
  currentUser: User;
  activeItem?: string;
  setActiveItem?: (item: string) => void;
  applications: InternshipApplication[];
  setApplications: React.Dispatch<React.SetStateAction<InternshipApplication[]>>;
  users: User[];
}

export const SupervisorDashboard = ({ 
  currentUser, 
  activeItem,
  setActiveItem,
  applications, 
  setApplications, 
  users 
}: SupervisorDashboardProps) => {

  const isDirector = currentUser.role === 'RESPONSABLE_DIRECTION';
  const myDept = currentUser.department || 'DGB (Budget)';

  // Sync state between parent nav item and local fallback state
  const [localActiveItem, setLocalActiveItem] = useState<'applications' | 'assignments' | 'interns'>('applications');
  const viewToRender = !isDirector 
    ? 'interns' 
    : (activeItem === 'applications' || activeItem === 'assignments' || activeItem === 'interns' 
        ? activeItem 
        : localActiveItem);

  const setView = (view: 'applications' | 'assignments' | 'interns') => {
    if (setActiveItem) {
      setActiveItem(view);
    } else {
      setLocalActiveItem(view);
    }
  };

  const [selectedApp, setSelectedApp] = useState<InternshipApplication | null>(null);
  const [previewApp, setPreviewApp] = useState<InternshipApplication | null>(null);
  
  // Thesis tracking modal state
  const [trackingApp, setTrackingApp] = useState<InternshipApplication | null>(null);
  const [newTopic, setNewTopic] = useState('');
  const [newProgress, setNewProgress] = useState(0);
  const [commentText, setCommentText] = useState('');

  // Assign Mentor state
  const [assigningApp, setAssigningApp] = useState<InternshipApplication | null>(null);
  const [selectedSupervisorId, setSelectedSupervisorId] = useState('');
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Applications search & filters inside direction
  const [appSearch, setAppSearch] = useState('');
  const [appStatusFilter, setAppStatusFilter] = useState<'ALL' | 'PENDING' | 'ACCEPTED' | 'REJECTED'>('ALL');

  // Helper to determine the direction-level validation status of an application
  const getDirApproval = (app: InternshipApplication): 'PENDING' | 'ACCEPTED' | 'REJECTED' => {
    if (app.directionApproval) return app.directionApproval;
    if (app.status === 'IN_PROGRESS' || app.status === 'COMPLETED') return 'ACCEPTED';
    if (app.status === 'REJECTED') return 'REJECTED'; 
    return 'PENDING';
  };

  const handleDirectionAccept = (appId: string) => {
    setApplications(prev => prev.map(app => 
      app.id === appId ? { ...app, directionApproval: 'ACCEPTED' } : app
    ));
  };

  const handleDirectionReject = (appId: string) => {
    setApplications(prev => prev.map(app => 
      app.id === appId ? { ...app, directionApproval: 'REJECTED', status: 'REJECTED' } : app
    ));
  };

  // 1. Applications filters: 
  // - Directors see all applications matching their department.
  // - Mentors see only their assigned interns.
  const deptApps = applications.filter(app => 
    app.department === myDept && 
    (app.status === 'ACCEPTED' || app.status === 'IN_PROGRESS' || app.status === 'COMPLETED' || app.status === 'REJECTED')
  );
  
  const filteredMyInterns = applications.filter(app => {
    if (isDirector) {
      // Directors can see all active interns in their direction (and approved by their direction)
      return app.department === myDept && 
        (app.status === 'ACCEPTED' || app.status === 'IN_PROGRESS' || app.status === 'COMPLETED') &&
        getDirApproval(app) === 'ACCEPTED';
    } else {
      // Encadreurs only see interns assigned to them (and fallback if email is encadreur@mef.bj)
      return app.supervisorId === currentUser.id || 
        (currentUser.email === 'encadreur@mef.bj' && app.supervisorId === 'user_enc');
    }
  });

  const availableEncadreurs = users.filter(u => u.role === 'ENCADREUR' && u.department === myDept);

  const filteredDeptApps = deptApps.filter(app => {
    const matchesSearch = app.studentName.toLowerCase().includes(appSearch.toLowerCase()) || 
                          app.email.toLowerCase().includes(appSearch.toLowerCase()) ||
                          app.domain.toLowerCase().includes(appSearch.toLowerCase());
    
    const matchesStatus = getDirApproval(app) === 'PENDING';
    return matchesSearch && matchesStatus;
  });

  // Thesis management action handlers
  const handleOpenTracking = (app: InternshipApplication) => {
    setTrackingApp(app);
    setNewTopic(app.thesisTopic || '');
    setNewProgress(app.thesisProgress || 0);
    setCommentText('');
  };

  const handleSaveTracking = () => {
    if (!trackingApp) return;

    setApplications(prev => prev.map(app => {
      if (app.id === trackingApp.id) {
        const comments = [...(app.thesisComments || [])];
        if (commentText.trim()) {
          comments.push({
            date: new Date().toISOString().split('T')[0],
            author: currentUser.name,
            text: commentText.trim()
          });
        }
        return {
          ...app,
          status: 'IN_PROGRESS', // Promote to in_progress once tracking begins
          thesisTopic: newTopic,
          thesisProgress: newProgress,
          thesisComments: comments
        };
      }
      return app;
    }));

    setTrackingApp(null);
  };

  const handleValidateCompletion = (appId: string) => {
    setApplications(prev => prev.map(app => 
      app.id === appId ? { ...app, status: 'COMPLETED', thesisProgress: 100 } : app
    ));
    if (trackingApp && trackingApp.id === appId) {
      setTrackingApp(prev => prev ? { ...prev, status: 'COMPLETED', thesisProgress: 100 } : null);
      setNewProgress(100);
    }
    const targetStudent = applications.find(a => a.id === appId);
    setSuccessToast(`La fin de stage pour ${targetStudent ? targetStudent.studentName : 'le stagiaire'} a été validée avec succès !`);
    setTimeout(() => {
      setSuccessToast(null);
    }, 4500);
  };

  // Supervisor assignment handler
  const handleOpenAssign = (app: InternshipApplication) => {
    setAssigningApp(app);
    const firstEncId = availableEncadreurs[0]?.id || '';
    setSelectedSupervisorId(app.supervisorId || firstEncId);
  };

  const handleSaveAssign = () => {
    if (!assigningApp) return;
    const chosenEnc = users.find(u => u.id === selectedSupervisorId);
    
    setApplications(prev => prev.map(app => 
      app.id === assigningApp.id 
        ? { 
            ...app, 
            supervisorId: selectedSupervisorId, 
            supervisorName: chosenEnc ? chosenEnc.name : 'Marc DOSSA',
            status: app.status === 'ACCEPTED' ? 'IN_PROGRESS' : app.status 
          } 
        : app
    ));

    setAssigningApp(null);
  };

  const StatusBadge = ({ status }: { status: ApplicationStatus }) => {
    const configs: Record<ApplicationStatus, any> = {
      PENDING: { label: 'En attente', class: 'bg-amber-100 text-amber-700' },
      ACCEPTED: { label: 'Acceptée', class: 'bg-green-100 text-green-700 font-bold' },
      REJECTED: { label: 'Refusée', class: 'bg-red-100 text-red-700' },
      IN_PROGRESS: { label: 'Active', class: 'bg-green-100 text-green-700 font-bold' },
      COMPLETED: { label: 'Terminée', class: 'bg-green-100 text-green-700 font-bold' },
    };
    const config = configs[status] || configs.PENDING;
    return (
      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${config.class}`}>
        {config.label}
      </span>
    );
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {viewToRender === 'applications' && isDirector && (
        /* Dedicated requests list for accepted administrative applications with accept/reject buttons only */
        <div className="space-y-6">
          {/* Main Title Card matching screenshot */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="font-bold text-[#0c2444] text-2xl tracking-tight">Demandes de Stage</h2>
              <p className="text-xs md:text-sm text-slate-500 mt-1">Consulter la liste, examiner les dossiers, accepter ou refuser les candidatures de votre direction.</p>
            </div>
          </div>

          {/* Search bar matching screenshot layout */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex items-center gap-3">
            <Search className="w-5 h-5 text-slate-400" />
            <input 
              type="text"
              placeholder="Rechercher par nom de stagiaire ou spécialité..."
              value={appSearch}
              onChange={e => setAppSearch(e.target.value)}
              className="w-full text-slate-800 placeholder-slate-400 focus:outline-none bg-transparent text-sm font-semibold"
            />
          </div>

          {/* Applications list table matching screenshot layout precisely */}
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
                  {filteredDeptApps.length > 0 ? filteredDeptApps.map(app => (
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
                        <div className="text-xs font-semibold text-slate-600 space-y-0.5">
                          <div>Début : <span className="font-bold text-slate-900">{app.startDate || '2026-04-01'}</span></div>
                          <div>Fin : <span className="font-bold text-slate-900">{app.endDate || '2026-06-30'}</span></div>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex items-center justify-end gap-3 flex-wrap">
                          {/* File preview */}
                          <button 
                            onClick={() => setSelectedApp(app)}
                            className="p-2 border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-800 rounded-lg shadow-sm transition-colors"
                            title="Examiner le dossier"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          
                          {/* Decision Buttons */}
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => handleDirectionAccept(app.id)}
                              className={`px-3.5 py-2 rounded-lg text-xs font-bold shadow-sm flex items-center gap-1 transition-all ${
                                getDirApproval(app) === 'ACCEPTED'
                                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold'
                                  : 'bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 border border-slate-200'
                              }`}
                              title="Accepter cette candidature"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Valider
                            </button>
                            <button
                              onClick={() => handleDirectionReject(app.id)}
                              className={`px-3.5 py-2 rounded-lg text-xs font-bold shadow-sm flex items-center gap-1 transition-all ${
                                getDirApproval(app) === 'REJECTED'
                                  ? 'bg-rose-600 hover:bg-rose-700 text-white font-extrabold'
                                  : 'bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-700 border border-slate-200'
                              }`}
                              title="Rejeter cette candidature"
                            >
                              <X className="w-3.5 h-3.5" />
                              Refuser
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-slate-400 font-bold text-xs leading-relaxed">
                        Félicitations ! Vous avez traité toutes les demandes de stage reçues en suspens pour votre direction.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {viewToRender === 'assignments' && isDirector && (
        /* Dedicated assignments list for accepted administrative applications */
        <div className="space-y-6">
          {/* Main Title Card */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="font-bold text-[#0c2444] text-2xl tracking-tight">Affectation des Encadreurs</h2>
              <p className="text-xs md:text-sm text-slate-500 mt-1">Attribuer ou modifier l'encadreur professionnel pour les candidats de votre direction.</p>
            </div>
          </div>

          {/* Search bar */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex items-center gap-3">
            <Search className="w-5 h-5 text-slate-400" />
            <input 
              type="text"
              placeholder="Rechercher par nom de stagiaire ou spécialité..."
              value={appSearch}
              onChange={e => setAppSearch(e.target.value)}
              className="w-full text-slate-800 placeholder-slate-400 focus:outline-none bg-transparent text-sm font-semibold"
            />
          </div>

          {/* Assignments list table */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-wider">CANDIDAT / COORDONNÉES</th>
                    <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-wider">DÉTAILS ACADÉMIQUES</th>
                    <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-wider">ENCADREUR NOMMÉ</th>
                    <th className="px-6 py-4 text-right text-xs font-black text-slate-500 uppercase tracking-wider">ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {deptApps.filter(app => {
                    const matchesSearch = app.studentName.toLowerCase().includes(appSearch.toLowerCase()) || 
                                          app.email.toLowerCase().includes(appSearch.toLowerCase()) ||
                                          app.domain.toLowerCase().includes(appSearch.toLowerCase());
                    const matchesApproval = getDirApproval(app) === 'ACCEPTED';
                    return matchesSearch && matchesApproval;
                  }).length > 0 ? deptApps.filter(app => {
                    const matchesSearch = app.studentName.toLowerCase().includes(appSearch.toLowerCase()) || 
                                          app.email.toLowerCase().includes(appSearch.toLowerCase()) ||
                                          app.domain.toLowerCase().includes(appSearch.toLowerCase());
                    const matchesApproval = getDirApproval(app) === 'ACCEPTED';
                    return matchesSearch && matchesApproval;
                  }).map(app => (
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
                        {app.supervisorName ? (
                          <div className="flex flex-col">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-150 text-xs font-bold w-max">
                              👨‍🏫 {app.supervisorName}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-amber-600 font-bold italic bg-amber-50/50 px-2.5 py-1 rounded-lg border border-amber-100">
                            Aucun tuteur assigné
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex items-center justify-end gap-3">
                          {/* File preview */}
                          <button 
                            onClick={() => setSelectedApp(app)}
                            className="p-2 border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-800 rounded-lg shadow-sm transition-colors"
                            title="Examiner le dossier"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          
                          {/* Assign supervisor */}
                          <button
                            onClick={() => handleOpenAssign(app)}
                            className="px-4 py-2 bg-[#0c2444] hover:bg-[#08182f] text-white rounded-lg text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all"
                          >
                            <Building2 className="w-3.5 h-3.5" />
                            {app.supervisorId ? 'Changer Tuteur' : 'Affecter'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-slate-400 font-bold text-xs leading-relaxed">
                        Aucun stagiaire validé par la direction n'est en attente d'affectation d'encadreur et d'acceptation préalable.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {viewToRender === 'interns' && (
        <div className="space-y-6">
          {/* Main Title Card */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="font-bold text-[#0c2444] text-2xl tracking-tight">
                {isDirector ? "Suivi des Mémoires" : "Mes Encadrements"}
              </h2>
              <p className="text-xs md:text-sm text-slate-500 mt-1">
                {isDirector 
                  ? "Suivre l'avancement de la rédaction des mémoires et consulter les observations des encadreurs."
                  : "Gérer l'avancement de la rédaction du mémoire pour chacun de vos stagiaires."}
              </p>
            </div>
          </div>

          <div className="space-y-6">
          {/* Interns List */}
          <div className="space-y-6">
            <h3 className="font-bold text-slate-900 flex items-center gap-2 text-lg">
              <Users className="w-5 h-5 text-mef-blue" />
              {isDirector ? `Stagiaires actifs au sein de la direction (${filteredMyInterns.length})` : `Mes Stagiaires Sous Encadrement (${filteredMyInterns.length})`}
            </h3>

            {filteredMyInterns.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl border border-dashed border-slate-200 text-center text-slate-500">
                <AlertCircle className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-semibold">Aucun stagiaire actif pour le moment.</p>
                <p className="text-xs text-slate-400 mt-1">Vous devez au préalable affecter un stagiaire de la direction à un encadreur.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredMyInterns.map((app) => (
                  <motion.div 
                    key={app.id}
                    whileHover={{ y: -3 }}
                    className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center text-mef-blue font-bold text-base border-2 border-white shadow-sm">
                            {app.studentName.charAt(0)}
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-900 text-sm leading-tight">{app.studentName}</h4>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{app.academicLevel}</p>
                          </div>
                        </div>
                        <StatusBadge status={app.status} />
                      </div>

                      <div className="p-3.5 bg-slate-50 rounded-2xl space-y-3 border border-slate-100 my-4">
                        <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-200/60">
                          <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Date de Début :</span>
                          <span className="text-slate-800 font-black px-2 py-0.5 bg-white border border-slate-200 rounded-lg font-mono text-[11px]">
                            {app.startDate || 'Non spécifiée'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Date de Fin :</span>
                          <span className="text-slate-800 font-black px-2 py-0.5 bg-white border border-slate-200 rounded-lg font-mono text-[11px]">
                            {app.endDate || 'Non spécifiée'}
                          </span>
                        </div>
                      </div>

                      {app.supervisorName && (
                        <p className="text-[10px] text-slate-500 font-semibold mt-3 bg-slate-100 px-2 py-1 rounded w-max">
                          👨‍🏫 Encadreur : {isDirector && app.supervisorId === currentUser.id ? 'Vous-même' : app.supervisorName}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-2 pt-4 border-t border-slate-100 mt-4">
                      <button
                        onClick={() => handleValidateCompletion(app.id)}
                        className="w-full py-3 bg-benin-green hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-benin-green/10 hover:opacity-95 transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Valider la fin de stage
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    )}

      {/* 1. ASSIGN SUPERVISOR MODAL (DIRECTION RESPONSIBLE ACTION) */}
      <AnimatePresence>
        {assigningApp && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-100"
            >
              <div className="p-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900">Affecter un Encadreur Professionnel</h3>
                  <p className="text-xs text-slate-500 font-semibold uppercase">{assigningApp.studentName}</p>
                </div>
                <button                  onClick={() => setAssigningApp(null)}                  className="text-slate-400 hover:text-slate-600"                >
                  <X className="w-5 h-5 block" />
                </button>
              </div>

              <div className="p-6 space-y-4 text-black text-left">
                <p className="text-xs text-slate-600 font-medium">
                  Choisissez parmi les encadreurs actifs rattachés à votre direction pour guider et valider le mémoire professionnelle de ce stagiaire :
                </p>

                {availableEncadreurs.length === 0 ? (
                  <div className="p-3 bg-red-50 text-red-700 text-xs border border-red-200 rounded-xl font-bold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    Aucun encadreur professionnel d'enregistré dans votre direction.
                  </div>
                ) : (
                  <div className="space-y-1.5 col-span-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block ml-1">Sélectionner l'encadreur</label>
                    <select
                      value={selectedSupervisorId}
                      onChange={e => setSelectedSupervisorId(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-mef-blue/20 font-semibold"
                    >
                      {availableEncadreurs.map((enc, key) => (
                        <option key={key} value={enc.id}>{enc.name} ({enc.email})</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="p-6 bg-slate-50 border-t border-slate-150 flex justify-end gap-2">
                <button
                  onClick={() => setAssigningApp(null)}
                  className="px-4 py-2 hover:bg-slate-200 text-slate-600 font-bold rounded-xl text-xs"
                >
                  Annuler
                </button>
                <button
                  onClick={handleSaveAssign}
                  disabled={availableEncadreurs.length === 0}
                  className="px-4 py-2 bg-mef-blue text-white font-bold rounded-xl text-xs shadow-md shadow-mef-blue/25 disabled:opacity-40"
                >
                  Valider l'Encadrement
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* VIEW DOSSIER MODAL FROM DIRECTOR */}
      {selectedApp && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 text-black">
          <div className="bg-white rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl">
            <div className="p-6 bg-slate-50 border-b flex justify-between items-center">
              <div>
                <h4 className="font-bold text-slate-900">Pièces Justificatives</h4>
                <p className="text-xs text-slate-400">Examen des justificatifs d'inscription et de niveau.</p>
              </div>
              <button onClick={() => setSelectedApp(null)} className="text-slate-400 hover:text-slate-600 font-bold block">
                Fermer
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-xs text-slate-500 font-semibold uppercase">Télécharger les documents officiels :</p>
              <div className="p-4 bg-slate-50 rounded-2xl border hover:border-mef-blue text-xs flex justify-between cursor-pointer">
                <span>📄 Curriculum Vitae (CV)</span>
                <span className="text-mef-blue font-bold">Télécharger (PDF)</span>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border hover:border-mef-blue text-xs flex justify-between cursor-pointer">
                <span>📄 Lettre de Motivation</span>
                <span className="text-mef-blue font-bold">Télécharger (PDF)</span>
              </div>
              {selectedApp.stageType === 'Académique' && (
                <div className="p-4 bg-slate-50 rounded-2xl border hover:border-mef-blue text-xs flex justify-between cursor-pointer">
                  <span>📄 Lettre de Recommandation Académique</span>
                  <span className="text-mef-blue font-bold">Télécharger (PDF)</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Render overlay certificate viewer modal */}
      {previewApp && (
        <StageCertificate 
          application={previewApp} 
          onClose={() => setPreviewApp(null)} 
        />
      )}

      {/* Floating success toast */}
      <AnimatePresence>
        {successToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white rounded-2xl px-6 py-4 shadow-xl border border-emerald-500 flex items-center gap-3"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-100 shrink-0" />
            <span className="text-sm font-bold">{successToast}</span>
            <button 
              onClick={() => setSuccessToast(null)} 
              className="ml-2 hover:bg-emerald-700 p-1 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4 text-emerald-100" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
