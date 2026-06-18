import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { StageCertificate } from '../components/StageCertificate';
import { 
  PlusCircle, 
  FileText, 
  Clock, 
  MapPin, 
  Calendar, 
  Upload, 
  CheckCircle2, 
  FileDown,
  Info,
  GraduationCap,
  Download,
  Building2,
  Send,
  Mail,
  Search,
  BookOpen,
  AlertCircle
} from 'lucide-react';
import { User, InternshipApplication, ApplicationStatus, DEPARTMENTS } from '../types';

interface StudentDashboardProps {
  currentUser: User;
  activeItem: string;
  setActiveItem: (item: string) => void;
  applications: InternshipApplication[];
  setApplications: React.Dispatch<React.SetStateAction<InternshipApplication[]>>;
}

export const StudentDashboard = ({ 
  currentUser, 
  activeItem, 
  setActiveItem,
  applications,
  setApplications
}: StudentDashboardProps) => {
  // Render sub-pages based on activeItem
  const renderSubPage = () => {
    switch (activeItem) {
      case 'application':
        return (
          <NewApplicationForm 
            currentUser={currentUser} 
            applications={applications} 
            setApplications={setApplications} 
            setActiveItem={setActiveItem}
          />
        );
      case 'follow-up':
        return <TrackingView currentUser={currentUser} applications={applications} setActiveItem={setActiveItem} />;
      case 'certificates':
        return <CertificatesView currentUser={currentUser} applications={applications} />;
      default:
        return (
          <NewApplicationForm 
            currentUser={currentUser} 
            applications={applications} 
            setApplications={setApplications} 
            setActiveItem={setActiveItem}
          />
        );
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {renderSubPage()}
    </div>
  );
};

// --- Sub-components (Pages) ---

interface FormProps {
  currentUser: User;
  applications: InternshipApplication[];
  setApplications: React.Dispatch<React.SetStateAction<InternshipApplication[]>>;
  setActiveItem: (item: string) => void;
}

const NewApplicationForm = ({ currentUser, applications, setApplications, setActiveItem }: FormProps) => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [stageType, setStageType] = useState<'Académique' | 'Professionnel'>('Académique');
  
  // Form fields bind to current user state
  const [formData, setFormData] = useState({
    firstName: currentUser.firstName || '',
    lastName: currentUser.lastName || '',
    phoneNumber: currentUser.phoneNumber || '',
    academicLevel: 'Licence 3',
    domain: '',
    startDate: '',
    endDate: '',
  });

  const existingApp = applications.find(a => a.email === currentUser.email);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newApp: InternshipApplication = {
      id: 'app_' + Math.random().toString(36).substr(2, 9),
      studentName: `${formData.firstName} ${formData.lastName}`.trim(),
      email: currentUser.email,
      phoneNumber: formData.phoneNumber,
      academicLevel: formData.academicLevel,
      stageType: stageType,
      domain: formData.domain,
      startDate: formData.startDate,
      endDate: formData.endDate,
      status: 'PENDING',
      files: {
        cv: 'cv_simulated.pdf',
        coverLetter: 'motivation_simulated.pdf',
        recommendationLetter: stageType === 'Académique' ? 'recommandation_simulated.pdf' : undefined
      }
    };

    setApplications(prev => {
      // Remove any previously submitted application for the same email
      const filtered = prev.filter(app => app.email !== currentUser.email);
      return [...filtered, newApp];
    });

    setIsSubmitted(true);
  };

  if (existingApp && !isSubmitted) {
    return (
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm max-w-xl mx-auto text-center space-y-6">
        <div className="w-16 h-16 bg-blue-50 text-mef-blue rounded-full flex items-center justify-center mx-auto">
          <FileText className="w-8 h-8" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-slate-900">Vous avez déjà déposé un dossier</h3>
          <p className="text-sm text-slate-500 mt-2">
            Notre système de base de données indique qu'une demande au nom de <span className="font-bold text-slate-900">{existingApp.studentName}</span> a déjà été soumise.
          </p>
        </div>
        <div className="p-4 bg-slate-50 rounded-2xl border flex flex-col gap-3 text-xs font-semibold text-slate-700 text-left">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <span>Date de début souhaitée</span>
            <span className="font-bold text-slate-900">{existingApp.startDate}</span>
          </div>
          <div className="flex justify-between items-center bg-blue-50/50 p-2.5 rounded-xl border border-blue-100">
            <span className="text-blue-900">🔑 Code de suivi (envoyé par e-mail) :</span>
            <span className="font-mono bg-blue-100 px-2.5 py-1 rounded text-sm font-black tracking-wider text-mef-blue">
              {existingApp.id.replace('app_', '').toUpperCase()}
            </span>
          </div>
        </div>
        <button
          onClick={() => setActiveItem('follow-up')}
          className="w-full py-3 bg-mef-blue text-white rounded-xl font-bold text-xs shadow-md shadow-mef-blue/15 cursor-pointer"
        >
          Accéder au Suivi de Candidature
        </button>
      </div>
    );
  }

  if (isSubmitted) {
    const latestApp = applications.find(a => a.email === currentUser.email) || existingApp;
    const displayCode = latestApp ? latestApp.id.replace('app_', '').toUpperCase() : 'X9F2B8';
    return (
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl max-w-xl mx-auto text-center space-y-6">
        <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center text-green-500 mx-auto">
          <CheckCircle2 className="w-12 h-12" />
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl font-bold text-slate-900">Demande soumise avec succès !</h3>
          <p className="text-sm text-slate-500 font-medium">
            Votre dossier a été enregistré dans l'annuaire des stagiaires et est prêt pour affectation par le responsable RH.
          </p>
        </div>

        <div className="bg-blue-50 border border-blue-200 p-5 rounded-2xl flex items-start text-left gap-4">
          <div className="p-2.5 bg-blue-100 rounded-xl text-mef-blue shrink-0">
            <Mail className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-blue-950 text-xs">📧 Notification instantanée (Simulation E-mail)</h4>
            <p className="text-xs text-blue-800 mt-1.5 font-medium font-sans leading-relaxed">
              « Merci d'avoir initié votre stage au Ministère de l'Économie et des Finances. Votre espace de suivi a été activé en temps réel ! 
              <br />
              <br />
              Votre <strong>Code de Suivi de stage unique est : <span className="font-mono bg-blue-250 px-2.5 py-1 rounded text-blue-950 text-sm font-black">{displayCode}</span></strong>. Veuillez le conserver précieusement. Saisissez ce code dans l'onglet <strong>"Suivi de candidature"</strong> pour consulter l'avancement de votre dossier à tout moment. »
            </p>
          </div>
        </div>

        <button 
          onClick={() => setActiveItem('follow-up')}
          className="w-full py-3.5 bg-mef-blue hover:bg-mef-blue/90 transition-all text-white font-bold text-xs rounded-xl shadow-md cursor-pointer"
        >
          Consulter le Suivi de Direction et Mémoire
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 text-black text-left">
      <div>
        <h2 className="text-2xl font-display font-bold text-mef-blue">Faire une demande de stage au MEF</h2>
        <p className="text-slate-500 text-sm">Veuillez renseigner votre profil académique pour soumettre votre candidature au Secrétariat Général.</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
        <div className="p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block ml-1">Nom</label>
              <input 
                type="text" 
                required
                value={formData.lastName}
                onChange={e => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                placeholder="Votre nom de famille"
                className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-medium text-black focus:ring-2 focus:ring-mef-blue/20"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block ml-1">Prénom</label>
              <input 
                type="text" 
                required
                value={formData.firstName}
                onChange={e => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                placeholder="Votre prénom"
                className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-medium text-black focus:ring-2 focus:ring-mef-blue/20"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block ml-1">Téléphone de contact</label>
              <input 
                type="tel" 
                required
                value={formData.phoneNumber}
                onChange={e => setFormData(prev => ({ ...prev, phoneNumber: e.target.value }))}
                placeholder="Ex: +229 97 00 00 00"
                className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-medium text-black focus:ring-2 focus:ring-mef-blue/20"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block ml-1">Niveau d'études d'origine</label>
              <input 
                type="text" 
                required
                value={formData.academicLevel}
                onChange={e => setFormData(prev => ({ ...prev, academicLevel: e.target.value }))}
                placeholder="Ex: Licence 3, Master 2, dts, etc."
                className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-medium text-black focus:ring-2 focus:ring-mef-blue/20"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block ml-1">Type de Stage recherché</label>
              <select 
                value={stageType} 
                onChange={(e) => setStageType(e.target.value as any)} 
                className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-medium text-black focus:ring-2 focus:ring-mef-blue/20"
              >
                <option value="Académique">Académique</option>
                <option value="Professionnel">Professionnel</option>
              </select>
            </div>

            <div className="md:col-span-2 space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block ml-1">Domaine de spécialisation ou filière</label>
              <input 
                type="text" 
                required
                value={formData.domain}
                onChange={e => setFormData(prev => ({ ...prev, domain: e.target.value }))}
                placeholder="Ex: Science Économique, Audit financier, Maintenance Réseaux..."
                className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-medium text-black focus:ring-2 focus:ring-mef-blue/20"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block ml-1">Date souhaitée pour débuter</label>
              <input 
                type="date" 
                required
                value={formData.startDate}
                onChange={e => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-medium text-black focus:ring-2 focus:ring-mef-blue/20"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block ml-1">Date souhaitée pour finir</label>
              <input 
                type="date" 
                required
                value={formData.endDate}
                onChange={e => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-medium text-black focus:ring-2 focus:ring-mef-blue/20"
              />
            </div>
          </div>

          <div className={`grid grid-cols-1 ${stageType === 'Académique' ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-8`}>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block ml-1">Curriculum Vitae (CV)</label>
              <div className="relative group">
                <input type="file" required className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 animate-fade-in" />
                <div className="w-full px-4 py-10 border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center gap-3 group-hover:border-mef-blue group-hover:bg-mef-blue/5 transition-all text-black">
                  <Upload className="w-8 h-8 text-slate-400 group-hover:text-mef-blue" />
                  <div className="text-center">
                    <p className="text-sm font-bold text-slate-700">Déposer ou téléverser votre CV</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Format PDF uniquement (Max 5MB)</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block ml-1">Lettre de Motivation</label>
              <div className="relative group">
                <input type="file" required className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                <div className="w-full px-4 py-10 border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center gap-3 group-hover:border-mef-blue group-hover:bg-mef-blue/5 transition-all text-black">
                  <Upload className="w-8 h-8 text-slate-400 group-hover:text-mef-blue" />
                  <div className="text-center">
                    <p className="text-sm font-bold text-slate-700">Déposer votre Lettre</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Format PDF uniquement (Max 5MB)</p>
                  </div>
                </div>
              </div>
            </div>

            {stageType === 'Académique' && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-2 animate-fade-in"
              >
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block ml-1">Lettre de Recommandation</label>
                <div className="relative group">
                  <input type="file" required className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                  <div className="w-full px-4 py-10 border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center gap-3 group-hover:border-mef-blue group-hover:bg-mef-blue/5 transition-all text-black">
                    <Upload className="w-8 h-8 text-slate-400 group-hover:text-mef-blue" />
                    <div className="text-center">
                      <p className="text-sm font-bold text-slate-700">Téléverser Recommandation</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Format PDF uniquement (Max 5MB)</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        <div className="p-8 bg-slate-50 border-t border-slate-100 flex items-center justify-between font-sans">
          <div className="flex items-center gap-2 text-slate-500">
            <Info className="w-4 h-4 text-mef-blue" />
            <span className="text-xs font-bold">Vérifiez toutes vos saisies avant d'envoyer.</span>
          </div>
          <button 
            type="submit"
            className="px-10 py-4 bg-mef-blue text-white rounded-2xl font-bold shadow-xl shadow-mef-blue/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2"
          >
            Soumettre dossier <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </form>
  );
};

// TRACKING VIEW BINDER (TABLEAU DE BORD)
const TrackingView = ({ currentUser, applications, setActiveItem }: { currentUser: User; applications: InternshipApplication[]; setActiveItem?: (item: string) => void }) => {
  const dbApp = applications.find(a => a.email === currentUser.email);
  
  // Example candidate to preview
  const sampleApp: InternshipApplication = {
    id: 'app_5',
    studentName: 'Mathieu ODJO',
    email: 'student@mef.bj',
    phoneNumber: '+229 97 45 82 91',
    academicLevel: 'Master 2',
    stageType: 'Académique',
    domain: 'Systèmes d\'Information et Génie Logiciel',
    startDate: '2026-07-01',
    endDate: '2026-10-31',
    status: 'ACCEPTED',
    files: {
      cv: 'cv_mathieu_odjo.pdf',
      coverLetter: 'lettre_motivation_mathieu.pdf',
      recommendationLetter: 'recommandation_mef_uac.pdf',
    }
  };

  const currentApp = dbApp || sampleApp;

  const getStatusLabelAndColor = (status: ApplicationStatus) => {
    switch (status) {
      case 'PENDING':
        return {
          text: 'En attente d\'évaluation',
          classBg: 'bg-amber-50 text-amber-700 border-amber-200',
          dotColor: 'bg-amber-500'
        };
      case 'ACCEPTED':
        return {
          text: 'Demande Acceptée',
          classBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          dotColor: 'bg-emerald-600'
        };
      case 'IN_PROGRESS':
        return {
          text: 'Stage En Cours',
          classBg: 'bg-blue-50 text-blue-700 border-blue-200',
          dotColor: 'bg-blue-500'
        };
      case 'COMPLETED':
        return {
          text: 'Stage Terminé & Certifié',
          classBg: 'bg-green-100 text-green-800 border-green-300',
          dotColor: 'bg-green-600'
        };
      case 'REJECTED':
        return {
          text: 'Candidature Non Retenue',
          classBg: 'bg-red-50 text-red-700 border-red-200',
          dotColor: 'bg-red-500'
        };
      default:
        return {
          text: status,
          classBg: 'bg-slate-50 text-slate-600 border-slate-200',
          dotColor: 'bg-slate-400'
        };
    }
  };

  const badgeInfo = getStatusLabelAndColor(currentApp.status);

  return (
    <div className="space-y-8 text-black text-left">
      {/* Header section with Title and top-right Status */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-display font-bold text-mef-blue">Aperçu du Dossier de Candidature</h2>
          <p className="text-slate-500 text-sm mt-0.5">Retrouvez ci-dessous la synthèse des informations saisies lors de la soumission de votre dossier.</p>
        </div>

        {/* Top-Right Status Badge */}
        <div className={`flex items-center gap-2.5 px-4 py-2 bg-white border rounded-2xl shadow-sm md:shrink-0 ${badgeInfo.classBg}`}>
          <div className={`w-2 h-2 rounded-full animate-pulse ${badgeInfo.dotColor}`} />
          <span className="font-extrabold text-xs tracking-wide uppercase">
            {badgeInfo.text}
          </span>
        </div>
      </div>

      {/* Main candidate information card */}
      <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-8">
        
        {/* Section title */}
        <div className="border-b border-slate-100 pb-4">
          <h3 className="text-lg font-bold text-slate-900">Informations Complètes du Stagiaire</h3>
          <p className="text-xs text-slate-500">Ces informations ont été enregistrées au niveau de la rubrique "Ma Candidature".</p>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Box 1: Student Identity */}
          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">IDÉNTITÉ DU STAGIAIRE</span>
            <div className="space-y-1">
              <span className="text-xs text-slate-400 font-medium">Nom & Prénoms :</span>
              <p className="text-sm font-bold text-slate-800">{currentApp.studentName}</p>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-slate-400 font-medium">Adresse E-mail :</span>
              <p className="text-xs font-bold text-slate-800 font-mono">{currentApp.email}</p>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-slate-400 font-medium">N° de Téléphone :</span>
              <p className="text-xs font-bold text-slate-800 font-mono">{currentApp.phoneNumber || 'Non spécifié'}</p>
            </div>
          </div>

          {/* Box 2: Academic Profile */}
          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">PARCOURS ACADÉMIQUE</span>
            <div className="space-y-1">
              <span className="text-xs text-slate-400 font-medium">Niveau d'Études :</span>
              <p className="text-sm font-bold text-slate-800">{currentApp.academicLevel || 'Non spécifié'}</p>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-slate-400 font-medium">Type de Stage :</span>
              <div>
                <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-black w-fit mt-0.5 ${
                  currentApp.stageType === 'Académique' ? 'bg-indigo-50 text-indigo-700 border border-indigo-150' : 'bg-amber-50 text-amber-700 border border-amber-150'
                }`}>
                  {currentApp.stageType || 'Standard'}
                </span>
              </div>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-slate-400 font-medium">Filière / Domaine :</span>
              <p className="text-xs font-bold text-slate-700 leading-relaxed font-sans">{currentApp.domain || 'Non spécifié'}</p>
            </div>
          </div>

          {/* Box 3: Internship Period */}
          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">PÉRIODE SOUHAITÉE</span>
            <div className="space-y-2">
              <div className="flex justify-between items-center bg-white p-2.5 rounded-xl border border-slate-150">
                <span className="text-xs text-slate-500 font-medium">📅 Début :</span>
                <span className="font-black text-slate-800 text-xs font-mono">{currentApp.startDate || 'Non définie'}</span>
              </div>
              <div className="flex justify-between items-center bg-white p-2.5 rounded-xl border border-slate-150">
                <span className="text-xs text-slate-500 font-medium">📅 Fin :</span>
                <span className="font-black text-slate-800 text-xs font-mono">{currentApp.endDate || 'Non définie'}</span>
              </div>
            </div>
            <p className="text-[10px] text-slate-400 leading-normal pt-1 italic font-sans font-medium">
              Note : La période finale confirmée fera l'objet d'un accord en commission administrative.
            </p>
          </div>

        </div>

        {/* Box 4: Uploaded Files details */}
        <div className="pt-2">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-3">PIÈCES JUSTIFICATIVES FOURNIES</span>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* CV */}
            {currentApp.files?.cv ? (
              <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-2xl hover:border-slate-300 transition-colors">
                <div className="flex items-center gap-2 truncate">
                  <FileText className="w-5 h-5 text-mef-blue shrink-0" />
                  <div className="truncate">
                    <span className="text-[10px] text-slate-400 uppercase font-black tracking-wider block leading-none mb-1">Curriculum Vitae</span>
                    <span className="text-xs font-bold text-slate-800 truncate block">{currentApp.files.cv}</span>
                  </div>
                </div>
                <button 
                  type="button"
                  onClick={() => alert(`Téléchargement du document ${currentApp.files?.cv} (Simulation)`)}
                  className="p-1.5 text-slate-500 hover:text-mef-blue hover:bg-white rounded-xl border border-transparent hover:border-slate-200 transition-all cursor-pointer shadow-sm bg-white"
                  title="Télécharger CV"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="p-3 bg-slate-50 border border-dashed border-slate-200 rounded-2xl text-center text-xs text-slate-400 font-medium italic">
                Aucun CV fourni
              </div>
            )}

            {/* Lettre de motivation */}
            {currentApp.files?.coverLetter ? (
              <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-2xl hover:border-slate-300 transition-colors">
                <div className="flex items-center gap-2 truncate">
                  <FileText className="w-5 h-5 text-mef-blue shrink-0" />
                  <div className="truncate">
                    <span className="text-[10px] text-slate-400 uppercase font-black tracking-wider block leading-none mb-1">Lettre de Motivation</span>
                    <span className="text-xs font-bold text-slate-800 truncate block">{currentApp.files.coverLetter}</span>
                  </div>
                </div>
                <button 
                  type="button"
                  onClick={() => alert(`Téléchargement de la lettre de motivation ${currentApp.files?.coverLetter} (Simulation)`)}
                  className="p-1.5 text-slate-500 hover:text-mef-blue hover:bg-white rounded-xl border border-transparent hover:border-slate-200 transition-all cursor-pointer shadow-sm bg-white"
                  title="Télécharger Lettre"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="p-3 bg-slate-50 border border-dashed border-slate-200 rounded-2xl text-center text-xs text-slate-400 font-medium italic">
                Aucune de lettre de motivation fournie
              </div>
            )}

            {/* Lettre de Recommandation */}
            {currentApp.files?.recommendationLetter ? (
              <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-2xl hover:border-slate-300 transition-colors">
                <div className="flex items-center gap-2 truncate">
                  <FileText className="w-5 h-5 text-mef-blue shrink-0" />
                  <div className="truncate">
                    <span className="text-[10px] text-slate-400 uppercase font-black tracking-wider block leading-none mb-1">Lettre de Recommandation</span>
                    <span className="text-xs font-bold text-slate-800 truncate block">{currentApp.files.recommendationLetter}</span>
                  </div>
                </div>
                <button 
                  type="button"
                  onClick={() => alert(`Téléchargement de la lettre de recommandation ${currentApp.files?.recommendationLetter} (Simulation)`)}
                  className="p-1.5 text-slate-500 hover:text-mef-blue hover:bg-white rounded-xl border border-transparent hover:border-slate-200 transition-all cursor-pointer shadow-sm bg-[#ffffff]"
                  title="Télécharger Recommandation"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="p-3 bg-slate-50 border border-dashed border-slate-200 rounded-2xl text-center text-xs text-slate-400 font-medium italic">
                Aucune lettre de recommandation fournie
              </div>
            )}

          </div>
        </div>

      </div>

      {/* Quick option to navigate to 'Ma Candidature' form to update details if they want */}
      <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200/60 flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left">
        <div>
          <h4 className="font-bold text-slate-900 text-sm">Besoin de modifier vos informations ?</h4>
          <p className="text-xs text-slate-500 mt-0.5 leading-relaxed font-semibold">Vous pouvez à tout moment soumettre une nouvelle candidature ou actualiser vos données en vous rendant sur l'onglet dédié.</p>
        </div>
        <button
          onClick={() => setActiveItem && setActiveItem('application')}
          className="px-6 py-2.5 bg-mef-blue text-white rounded-xl font-bold text-xs shadow-md shrink-0 cursor-pointer hover:bg-mef-blue/90 font-mono"
        >
          MA CANDIDATURE
        </button>
      </div>

    </div>
  );
};

// CERTIFICATES BINDER
const CertificatesView = ({ currentUser, applications }: { currentUser: User; applications: InternshipApplication[] }) => {
  const [showGenerator, setShowGenerator] = useState(false);
  const currentApp = applications.find(a => a.email === currentUser.email);
  const isEligible = currentApp && (currentApp.status === 'COMPLETED' || (currentApp.thesisProgress || 0) >= 100);

  return (
    <div className="space-y-8 text-black text-left">
      <div>
        <h2 className="text-2xl font-display font-bold text-mef-blue">Génération d'Attestations Officielles</h2>
        <p className="text-slate-500 text-sm">Générez et téléchargez votre attestation de validation de stage A4 certifiée et prête à l'impression.</p>
      </div>

      <div className="flex justify-center">
        {/* Card 1: Official student certificate check */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col items-center text-center gap-6 group hover:shadow-md transition-all max-w-md w-full">
          <div className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 ${isEligible ? 'bg-indigo-50 text-indigo-600 border border-indigo-200 shadow-lg scale-105' : 'bg-slate-50 text-slate-300'}`}>
            <GraduationCap className="w-12 h-12" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-slate-900">Mon Attestation de Fin de Stage</h3>
            <p className="text-xs text-slate-500 mt-2 max-w-[270px] mx-auto leading-relaxed">
              {isEligible 
                ? "Félicitations ! Votre stage a été validé au sein de votre Direction. Votre attestation A4 signée numériquement est prête."
                : "Votre attestation officielle sera disponible dès que l'avancement aura atteint 100% ou que votre stage aura été validé."}
            </p>
          </div>
          
          {isEligible ? (
            <button 
              onClick={() => {
                setShowGenerator(true);
              }}
              className="mt-4 px-8 py-3 bg-[#0A3D62] hover:bg-[#0E4F7D] text-white rounded-xl font-bold text-xs shadow-lg flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
            >
              <Download className="w-4 h-4 animate-bounce" />
              Générer mon attestation
            </button>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <button disabled className="mt-4 px-8 py-3 bg-slate-100 text-slate-400 rounded-xl font-bold text-xs cursor-not-allowed flex items-center gap-2">
                <Download className="w-4 h-4" />
                {"Indisponible (Statut incomplet)"}
              </button>
              {currentApp && (
                <p className="text-[10px] text-amber-600 font-bold">
                  (Progression actuelle : {currentApp.thesisProgress || 0}%)
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Render overlay certificate generator sandbox modal */}
      {showGenerator && (
        <StageCertificate 
          application={currentApp} 
          onClose={() => setShowGenerator(false)} 
        />
      )}
    </div>
  );
};

const Step = ({ title, active, done }: { title: string; active?: boolean; done?: boolean }) => (
  <div className="flex flex-col items-center gap-2">
    <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
      done ? 'bg-mef-blue border-mef-blue text-white shadow-md' : 
      active ? 'bg-white border-mef-blue text-mef-blue ring-4 ring-mef-blue/10' : 
      'bg-white border-slate-200 text-slate-300'
    }`}>
      {done ? <CheckCircle2 className="w-5 h-5 animate-pulse" /> : <div className="w-2 h-2 rounded-full bg-current"></div>}
    </div>
    <span className={`text-[9px] font-black uppercase tracking-widest text-center ${active || done ? 'text-mef-blue font-black' : 'text-slate-300 font-bold'}`}>
      {title}
    </span>
  </div>
);
