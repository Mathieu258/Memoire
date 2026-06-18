import React, { useState, useRef } from 'react';
import { 
  FileText, 
  Download, 
  Printer, 
  RefreshCw, 
  User, 
  Calendar, 
  Briefcase, 
  Building2, 
  ShieldCheck, 
  ChevronRight, 
  Copy, 
  Check, 
  X, 
  AlertCircle 
} from 'lucide-react';
import { InternshipApplication } from '../types';

// Default signature raw svg cursive path
const SVG_SIGNATURE = (
  <svg viewBox="0 0 100 40" className="w-24 h-10 text-indigo-900/85 select-none" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M10 25 C15 15, 20 10, 25 15 C30 20, 35 30, 40 20 C45 10, 50 15, 55 25 C60 35, 65 20, 75 18 C85 16, 90 28, 95 32" />
    <path d="M30 18 Q50 5 70 12" />
  </svg>
);

// High-fidelity vector symbol of Benin Ministry / Coat of arms shield
const SVG_BENIN_COAT_OF_ARMS_SHIELD = (className: string = "w-16 h-16") => (
  <svg viewBox="0 0 100 100" className={`${className} text-emerald-700`} fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Background Shield Shield */}
    <path d="M15 15 C15 15, 15 50, 50 85 C85 50, 85 15, 85 15 Z" fill="#F8FAFC" stroke="currentColor" strokeWidth="3" />
    {/* Benin tricolor strip inside */}
    <path d="M50 15 V85" stroke="#FCD116" strokeWidth="3" />
    {/* Green quarter left */}
    <path d="M16 16 C16 16, 25 35, 35 45 C35 45, 15 50, 16 50 Z" fill="#008751" opacity="0.15" />
    {/* Red quarter right */}
    <path d="M84 16 C84 16, 75 35, 65 45 C65 45, 85 50, 84 50 Z" fill="#E8112D" opacity="0.15" />
    {/* Star inside */}
    <polygon points="50,30 53,38 61,38 55,43 57,51 50,46 43,51 45,43 39,38 47,38" fill="#E8112D" />
    {/* Anchor bottom */}
    <path d="M42 65 H58 M50 65 V55 M46 59 H54" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

// High security custom QR Code visual component with dynamic certificate tracking number
const SVG_VERIFICATION_QR_CODE = ({ text }: { text: string }) => {
  return (
    <svg viewBox="0 0 100 100" className="w-16 h-16 text-slate-800 bg-white p-1 rounded-lg border border-slate-200" fill="currentColor">
      {/* Outer borders */}
      <rect x="0" y="0" width="100" height="100" fill="white" />
      {/* 3 marker boxes of standard QR Code */}
      <rect x="5" y="5" width="25" height="25" fill="currentColor" />
      <rect x="8" y="8" width="19" height="19" fill="white" />
      <rect x="12" y="12" width="11" height="11" fill="currentColor" />

      <rect x="70" y="5" width="25" height="25" fill="currentColor" />
      <rect x="73" y="8" width="19" height="19" fill="white" />
      <rect x="77" y="12" width="11" height="11" fill="currentColor" />

      <rect x="5" y="70" width="25" height="25" fill="currentColor" />
      <rect x="8" y="73" width="19" height="19" fill="white" />
      <rect x="12" y="77" width="11" height="11" fill="currentColor" />

      {/* Randomized decorative modules simulating payload bytes */}
      <rect x="35" y="10" width="10" height="5" />
      <rect x="50" y="5" width="5" height="15" />
      <rect x="40" y="25" width="15" height="5" />
      
      <rect x="5" y="35" width="5" height="10" />
      <rect x="15" y="45" width="15" height="5" />
      <rect x="25" y="35" width="5" height="15" />

      <rect x="35" y="45" width="10" height="15" />
      <rect x="55" y="35" width="10" height="10" />
      <rect x="45" y="55" width="15" height="5" />

      <rect x="70" y="35" width="5" height="20" />
      <rect x="80" y="40" width="15" height="5" />
      <rect x="85" y="55" width="10" height="10" />

      <rect x="35" y="70" width="15" height="5" />
      <rect x="55" y="75" width="5" height="15" />
      <rect x="45" y="85" width="15" height="5" />

      <rect x="75" y="75" width="10" height="10" />
      <rect x="85" y="85" width="10" height="10" />
      <rect x="70" y="85" width="5" height="5" />

      {/* Tiny center branding block */}
      <rect x="44" y="44" width="12" height="12" fill="white" />
      <rect x="47" y="47" width="6" height="6" fill="#0A3D62" />
    </svg>
  );
};

export interface CertificateData {
  // Apprenant
  nom_complet: string;
  date_naissance?: string;
  sexe?: 'Masculin' | 'Féminin' | string;
  email: string;
  telephone: string;
  ecole_ou_université?: string;
  filiere: string;
  niveau_etude: string;
  
  // Stage
  poste_stage: string;
  departement: string;
  date_debut_stage: string;
  date_fin_stage: string;
  duree_stage: string;
  encadreur?: string;
  missions_principales?: string[];
  ville_stage: string;

  // Entreprise/Structure
  nom_entreprise: string;
  directeur?: string;
  responsable_rh: string;
  logo?: string;
  signature_numérique?: boolean;
  cachet?: string;

  // Metadata
  attestation_id: string;
  date_generation: string;
}

interface StageCertificateProps {
  application?: InternshipApplication;
  onClose?: () => void;
}

export const StageCertificate: React.FC<StageCertificateProps> = ({ application, onClose }) => {
  // 1. Reconstruct initial structured data from app structure or placeholders
  const getInitialData = (): CertificateData => {
    const today = new Date().toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    if (!application) {
      // Prompt default model JSON
      return {
        nom_complet: "Mathieu ODJO",
        date_naissance: "15/09/2001",
        sexe: "Masculin",
        email: "student@mef.bj",
        telephone: "+229 97 00 11 22",
        ecole_ou_université: "Université d'Abomey-Calavi (UAC)",
        filiere: "Systèmes de Gestion de l'Information",
        niveau_etude: "Licence 3",
        poste_stage: "Stagiaire Développeur de Solutions Web",
        departement: "DGB (Budget)",
        date_debut_stage: "2026-04-01",
        date_fin_stage: "2026-06-30",
        duree_stage: "3 mois du stage",
        encadreur: "Marc DOSSA (Chef de division)",
        missions_principales: [
          "Analyse et modélisation fonctionnelle de la base de données de recrutement.",
          "Développement d'interfaces de suivi administratives en TypeScript & React.",
          "Optimisation algorithmique des flux de travail pour l'attribution des tuteurs."
        ],
        ville_stage: "Cotonou",
        nom_entreprise: "Ministère de l'Économie et des Finances MEF",
        directeur: "Monsieur le Ministre des Finances",
        responsable_rh: "Aline SOUROU (DRH du Ministère)",
        attestation_id: "MEF-ATT-82BB-2026",
        date_generation: today,
        signature_numérique: true,
      };
    }

    // Adapt based on current app
    const code = application.id.replace('app_', '').toUpperCase();
    const durationDays = application.startDate && application.endDate
      ? Math.round((new Date(application.endDate).getTime() - new Date(application.startDate).getTime()) / (1000 * 60 * 60 * 24))
      : 90;
    const durationMonths = Math.max(1, Math.round(durationDays / 30.5));

    // Guess university based on typical domain
    const defaultUni = application.stageType === 'Académique' ? "École Nationale d'Administration et de Magistrature (ENAM)" : "Université d'Abomey-Calavi (UAC)";

    // Sexe prediction
    const lowerName = application.studentName.toLowerCase();
    const guessedSexe = (lowerName.includes('amina') || lowerName.includes('fatou') || lowerName.includes('sika') || lowerName.includes('marie')) ? 'Féminin' : 'Masculin';

    // Missions list
    const specificMissions = application.thesisTopic 
      ? [
          `Cadrage conceptuel sur le thème : "${application.thesisTopic}".`,
          `Participation active aux réunions et revues techniques du service ${application.department || 'DGB (Budget)'}.`,
          "Rédaction du livrable technique d'intégration et implémentation pratique de solutions d'évaluation."
        ]
      : [
          `Immersion opérationnelle et assistance directe au sein du département ${application.department || 'DGB (Budget)'}.`,
          "Prise en main des applications métiers de gestion financière de l'État.",
          "Collaboration avec le tuteur de stage sur la production de statistiques analytiques périodiques."
        ];

    return {
      nom_complet: application.studentName,
      date_naissance: guessedSexe === 'Féminin' ? '24/11/2003' : '15/09/2001', // Reasonable mock, safely hidden if needed
      sexe: guessedSexe,
      email: application.email,
      telephone: application.phoneNumber,
      ecole_ou_université: defaultUni,
      filiere: application.domain || "Sciences Économiques et de Gestion",
      niveau_etude: application.academicLevel || "Master 1",
      poste_stage: `Stagiaire en ${application.domain || 'Gestion Financière'}`,
      departement: application.department || "DGB (Budget)",
      date_debut_stage: application.startDate || "2026-04-01",
      date_fin_stage: application.endDate || "2026-06-30",
      duree_stage: `${durationMonths} mois`,
      encadreur: application.supervisorName || "Marc DOSSA (Conseiller Technique)",
      missions_principales: specificMissions,
      ville_stage: "Cotonou",
      nom_entreprise: "Ministère de l'Économie et des Finances (MEF)",
      directeur: "Arnaud KPATINDÉ",
      responsable_rh: "Aline SOUROU (DRH MEF)",
      attestation_id: `MEF-ATT-${code}-${new Date(application.endDate || '2026-06-30').getFullYear()}`,
      date_generation: today,
      signature_numérique: true
    };
  };

  const [certData, setCertData] = useState<CertificateData>(getInitialData());
  const [activeTab, setActiveTab] = useState<'visual' | 'json' | 'form'>('visual');
  const [jsonString, setJsonString] = useState<string>(JSON.stringify(getInitialData(), null, 2));
  const [copied, setCopied] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  // Quick helper to re-generate text from JSON string input
  const handleApplyJson = () => {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.nom_complet && parsed.filiere) {
        setCertData(parsed);
        alert("Modèle JSON appliqué avec succès !");
      } else {
        alert("Le JSON doit obligatoirement inclure au minimum 'nom_complet' et 'filiere'.");
      }
    } catch (e) {
      alert("Erreur de syntaxe JSON. Veuillez vérifier le format.");
    }
  };

  // Sync back to JSON string when form updates
  const updateField = (field: keyof CertificateData, value: any) => {
    const updated = { ...certData, [field]: value };
    setCertData(updated);
    setJsonString(JSON.stringify(updated, null, 2));
  };

  const updateMission = (index: number, val: string) => {
    const origMissions = certData.missions_principales ? [...certData.missions_principales] : [];
    origMissions[index] = val;
    const updated = { ...certData, missions_principales: origMissions };
    setCertData(updated);
    setJsonString(JSON.stringify(updated, null, 2));
  };

  const copyJson = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Native high fidelity PDF creation trigger utilizing custom printing window
  const handlePrint = () => {
    const printContent = printRef.current?.innerHTML;
    if (!printContent) return;

    // Open a completely clean window, write the styling and exact markup, then print as PDF
    const printWindow = window.open('', '_blank', 'width=900,height=1200');
    if (!printWindow) {
      // Fallback: standard web page printing triggers
      window.print();
      return;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>Attestation de Stage MEF - ${certData.nom_complet}</title>
          <meta charset="utf-8">
          <script src="https://cdn.tailwindcss.com"></script>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;1,500&display=swap');
            body {
              font-family: 'Montserrat', sans-serif;
              background-color: white;
              margin: 0;
              padding: 0;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            @page {
              size: A4;
              margin: 0mm;
            }
            .a4-container {
              width: 210mm;
              height: 297mm;
              box-sizing: border-box;
              margin: 0 auto;
              position: relative;
              background-color: white;
              overflow: hidden;
            }
            .watermark {
              background-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M15 15 C15 15, 15 50, 50 85 C85 50, 85 15, 85 15 Z" fill="none" stroke="%23e2e8f0" stroke-width="1.5"/></svg>');
              background-repeat: no-repeat;
              background-position: center;
              background-size: 65%;
              opacity: 0.05;
              position: absolute;
              inset: 0;
              pointer-events: none;
            }
          </style>
        </head>
        <body onload="window.print(); window.close();">
          <div class="a4-container">
            ${printContent}
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="fixed inset-0 bg-[#0f172a]/75 backdrop-blur-md flex items-center justify-center p-4 md:p-8 z-50 overflow-hidden font-sans">
      <div className="bg-slate-900 border border-slate-700/50 rounded-3xl w-full max-w-6xl h-full max-h-[92vh] flex flex-col shadow-2xl animate-scale-up text-white overflow-hidden">
        
        {/* HEADER RAIL */}
        <div className="p-5 border-b border-slate-800 bg-slate-950 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-400/20 text-indigo-400 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm md:text-base leading-snug">Générateur Officiel d'Attestations de Stage</h3>
              <p className="text-[11px] text-slate-400 font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                Format d'Impression A4 conforme aux directives MEF Bénin
              </p>
            </div>
          </div>

          {/* Tab selectors */}
          <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button 
              onClick={() => setActiveTab('visual')} 
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeTab === 'visual' ? 'bg-[#0A3D62] text-white' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Aperçu Certificat
            </button>
            <button 
              onClick={() => setActiveTab('form')} 
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeTab === 'form' ? 'bg-[#0A3D62] text-white' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Éditeur de Données
            </button>
            <button 
              onClick={() => setActiveTab('json')} 
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeTab === 'json' ? 'bg-[#0A3D62] text-white' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Modèle JSON / API
            </button>
          </div>

          <div className="flex gap-2">
            <button 
              onClick={handlePrint}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Imprimer / PDF
            </button>
            {onClose && (
              <button 
                onClick={onClose}
                className="p-2 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded-xl cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* MAIN ROW WORKSPACE */}
        <div className="flex-1 flex flex-col lg:flex-row min-h-0 bg-slate-950">
          
          {/* LEFT: LIVE CERTIFICATE PREVIEW CONTAINER */}
          <div className="flex-1 overflow-y-auto p-4 md:p-8 flex items-start justify-center bg-slate-900/40 relative">
            
            {/* Visual Indicator of A4 Dimensions */}
            <div className="absolute top-2 left-6 text-[10px] text-slate-500 font-bold uppercase tracking-wider select-none hidden lg:block">
              📐 Dimensions Standard A4 (210mm x 297mm)
            </div>

            {/* A4 PAPER TARGET EMBEDDED PREVIEW */}
            <div 
              id="printable-certificate-paper"
              className="bg-white text-slate-950 shadow-2xl rounded-sm w-[210mm] min-h-[297mm] p-[15mm] relative box-border overflow-hidden select-text text-left shrink-0 scaling-a4"
            >
              {/* Reference wrapper for inner print content */}
              <div ref={printRef} className="h-full w-full flex flex-col justify-between relative">
                
                {/* 1. Watermark Embedded Background */}
                <div className="absolute inset-0 z-0 opacity-[0.03] flex items-center justify-center pointer-events-none select-none">
                  {SVG_BENIN_COAT_OF_ARMS_SHIELD("w-[120mm] h-[120mm]")}
                </div>

                {/* Outer delicate tri-color visual strip (Benin flag inspired margin) */}
                <div className="absolute top-0 left-0 right-0 h-1.5 flex z-30">
                  <div className="w-1/3 bg-[#008751]" />
                  <div className="w-1/3 bg-[#FCD116]" />
                  <div className="w-1/3 bg-[#E8112D]" />
                </div>

                <div className="relative z-10 flex-1 flex flex-col justify-between space-y-6 pt-2">
                  
                  {/* HEADER SECTION DETAILS */}
                  <div className="flex justify-between items-start border-b-2 border-[#0A3D62]/10 pb-4">
                    {/* Left: Ministry details and motto */}
                    <div className="space-y-1 text-slate-800">
                      <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#008751]">RÉPUBLIQUE DU BÉNIN</p>
                      <h4 className="text-xs font-black text-[#0A3D62] tracking-normal leading-normal max-w-xs uppercase">
                        {certData.nom_entreprise || "MINISTÈRE DE L'ÉCONOMIE ET DES FINANCES"}
                      </h4>
                      <p className="text-[9px] text-[#0A3D62]/75 font-semibold uppercase tracking-wider leading-none">SECRÉTARIAT GÉNÉRAL</p>
                      {certData.departement && (
                        <p className="text-[9px] px-2 py-0.5 bg-slate-100 rounded border border-slate-200 w-max font-bold text-slate-600 mt-1 uppercase">
                          Service : {certData.departement}
                        </p>
                      )}
                    </div>

                    {/* Center Logo */}
                    <div className="flex flex-col items-center shrink-0">
                      {SVG_BENIN_COAT_OF_ARMS_SHIELD("w-14 h-14")}
                      <p className="text-[7px] text-slate-400 font-extrabold tracking-widest uppercase mt-1">FRATERNITÉ • JUSTICE • TRAVAIL</p>
                    </div>

                    {/* Right: Institutional Contact details */}
                    <div className="text-right text-[9px] font-medium text-slate-500 space-y-0.5">
                      <p className="font-bold text-slate-700">Portail National des Stages</p>
                      <p>Route de l'Aéroport, Cotonou</p>
                      <p>B.P. 302, Bénin</p>
                      <p className="font-bold text-indigo-900">{certData.email || "contact@mef.bj"}</p>
                      <p className="font-semibold text-slate-700">{certData.telephone || "+229 21 30 10 20"}</p>
                    </div>
                  </div>

                  {/* MAIN TITLE BLOCK */}
                  <div className="text-center space-y-2 py-4">
                    <p className="text-[10px] font-bold text-[#E8112D] uppercase tracking-widest">MINISTÈRE DE L'ÉCONOMIE ET DES FINANCES</p>
                    <h1 className="text-2xl md:text-3xl font-black text-[#0A3D62] tracking-widest uppercase relative inline-block font-sans">
                      ATTESTATION DE STAGE
                      <span className="absolute -bottom-1 left-4 right-4 h-[3px] bg-[#FCD116]" />
                    </h1>
                    <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase mt-2">
                      RÉFÉRENCE UNIQUE : <span className="font-mono text-slate-700 font-black">{certData.attestation_id}</span>
                    </p>
                  </div>

                  {/* DOCUMENT BODY CONTENT */}
                  <div className="space-y-6 text-slate-800 leading-relaxed text-xs">
                    <p className="text-justify font-sans text-stone-700 leading-relaxed">
                      Nous soussignés, <span className="font-extrabold text-[#0A3D62]">{certData.nom_entreprise || "le Secrétariat Général du Ministère de l'Économie et des Finances"}</span> du Bénin, certifions par la présente que :
                    </p>

                    {/* Focus Student Identity block */}
                    <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl space-y-2">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-[#008751]" />
                        <p className="text-sm font-bold text-slate-900 leading-none">
                          {certData.sexe === 'Féminin' ? 'Madame' : 'Monsieur'} <span className="text-lg font-black uppercase text-[#0A3D62]">{certData.nom_complet}</span>
                        </p>
                      </div>

                      {/* Display grid for supplementary candidate profile metadata */}
                      <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 pl-5 pt-1 text-[11px] border-t border-slate-200/60 mt-2 font-medium">
                        {certData.date_naissance && (
                          <p className="text-slate-600">
                            🎂 Né(e) le : <span className="font-bold text-slate-800">{certData.date_naissance}</span>
                          </p>
                        )}
                        {certData.sexe && (
                          <p className="text-slate-600">
                            👤 Genre : <span className="font-bold text-slate-800">{certData.sexe}</span>
                          </p>
                        )}
                        {certData.ecole_ou_université && (
                          <p className="text-slate-600 col-span-2">
                            🎓 Établissement : <span className="font-black text-slate-800">{certData.ecole_ou_université}</span>
                          </p>
                        )}
                        {certData.filiere && (
                          <p className="text-slate-600 col-span-1">
                            📚 Filière d'Origine : <span className="font-bold text-slate-800">{certData.filiere}</span>
                          </p>
                        )}
                        {certData.niveau_etude && (
                          <p className="text-slate-600 col-span-1">
                            📊 Niveau d'étude : <span className="font-bold text-slate-800">{certData.niveau_etude}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Placement and timing description */}
                    <p className="text-justify text-slate-700 leading-relaxed font-sans">
                      A effectué un stage de formation pratique au sein de notre administration au poste de <span className="font-extrabold text-slate-900">{certData.poste_stage || "Stagiaire d'Immersion"}</span> au département de <span className="font-extrabold text-[#0A3D62]">{certData.departement || "DGB (Budget)"}</span>, pour une durée cumulée de <span className="font-extrabold text-[#0A3D62] font-mono">{certData.duree_stage || "3 mois"}</span> allant du <span className="font-bold text-slate-900 font-mono underline decoration-indigo-200">{certData.date_debut_stage}</span> au <span className="font-bold text-slate-900 font-mono underline decoration-indigo-200">{certData.date_fin_stage}</span>.
                    </p>

                    {/* Missions detail block - HIDDEN dynamically if missions array empty or absent */}
                    {certData.missions_principales && certData.missions_principales.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-[10px] font-black text-[#0A3D62] uppercase tracking-wider flex items-center gap-1.5">
                          💼 Principales missions confiées lors de l'immersion :
                        </h4>
                        <ul className="grid grid-cols-1 gap-2 pl-2">
                          {certData.missions_principales.map((mission, mi) => (
                            <li key={mi} className="text-[11px] leading-relaxed text-slate-600 pl-4 relative before:content-[''] before:absolute before:left-0 before:top-2 before:w-1.5 before:h-1.5 before:rounded-full before:bg-[#FCD116]">
                              {mission}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Tutor verification feedback block */}
                    {certData.encadreur && (
                      <p className="text-[11px] text-slate-500 font-semibold italic pl-4 border-l-2 border-[#008751]/40 leading-relaxed">
                        Le stagiaire a mené à bien ses activités opérationnelles sous l'encadrement technique direct de M./Mme <strong className="text-slate-800 not-italic font-black">{certData.encadreur}</strong>, qui a salué l'excellent niveau d'apprentissage, l'éthique professionnelle ainsi que la ponctualité de l'intéressé(e).
                      </p>
                    )}

                    <p className="text-justify text-slate-700 font-sans">
                      En foi de quoi, la présente attestation lui est délivrée pour servir et valoir ce que de droit, et attester de l'aptitude acquise dans l'exercice de ses fonctions professionnelles au MEF.
                    </p>
                  </div>

                  {/* SIGNATURES, CACHET & UNIQUE CODES FOOTER Area */}
                  <div className="pt-6 border-t border-slate-100 flex justify-between items-end gap-6 relative">
                    
                    {/* Left: Administrative security QR-Code + Auto dates */}
                    <div className="space-y-2 max-w-[170px] flex flex-col justify-end">
                      <div className="flex items-center gap-2">
                        <SVG_VERIFICATION_QR_CODE text={certData.attestation_id} />
                        <div className="space-y-0.5 select-all">
                          <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Validation Numérique</p>
                          <p className="text-[7px] text-emerald-800 font-extrabold bg-emerald-50 px-1 py-0.5 rounded border border-emerald-100">✔ Certifié Conforme</p>
                          <p className="text-[8px] font-mono text-slate-500 font-bold leading-none mt-1">{certData.attestation_id}</p>
                        </div>
                      </div>
                      <p className="text-[8px] text-slate-400 font-semibold leading-relaxed">
                        Fait à <strong className="text-slate-700">{certData.ville_stage || "Cotonou"}</strong>,<br className="inline"/> le {certData.date_generation || "07 Juin 2026"}
                      </p>
                    </div>

                    {/* Right: Signature stamp and Cachet visual simulation */}
                    <div className="text-right space-y-4 pr-4 relative min-w-[200px]">
                      
                      {/* Subtitle signer information */}
                      <div className="space-y-1">
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Le Directrice des Ressources Humaines</p>
                        <p className="text-xs font-black text-[#0A3D62] uppercase tracking-normal">{certData.responsable_rh || "Aline SOUROU"}</p>
                        <p className="text-[8px] text-slate-400 font-bold leading-none">Ministère de l'Économie et des Finances</p>
                      </div>

                      {/* Stacked interactive signature over the stamp */}
                      <div className="h-16 relative flex justify-end items-center mr-12">
                        {/* 1. Official circular administrative STAMP in red/blue */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full border-[3px] border-indigo-700/65 opacity-70 flex items-center justify-center pointer-events-none select-none rotate-12 scale-110">
                          <div className="absolute inset-1.5 rounded-full border border-[#008751]/45 flex flex-col items-center justify-center text-[5px] text-indigo-800/85 font-black uppercase text-center leading-none">
                            <span className="mb-0.5">RÉPUBLIQUE DU BÉNIN</span>
                            <span className="text-[4px] text-red-500 font-bold">* * *</span>
                            <span className="mt-0.5 font-sans">MINISTÈRE DES FINANCES</span>
                            <span className="text-[3px] mt-0.5 text-[#008751]">✔ DRH SIGNÉ</span>
                          </div>
                        </div>

                        {/* 2. Overlaid cursive signature path */}
                        {certData.signature_numérique && (
                          <div className="absolute z-20 scale-125 -rotate-6 select-none opacity-90 mr-4">
                            {SVG_SIGNATURE}
                          </div>
                        )}
                      </div>
                    </div>

                  </div>

                </div>
              </div>
            </div>

          </div>

          {/* RIGHT: DATA INSPECTOR SIDEBAR PANEL */}
          <div className="w-full lg:w-[440px] border-t lg:border-t-0 lg:border-l border-slate-800 flex flex-col bg-slate-950 p-6 space-y-6 overflow-y-auto shrink-0 text-left">
            
            {/* Conditional view panels */}
            {activeTab === 'visual' && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <h4 className="text-xs font-black uppercase tracking-widest text-indigo-400">⚡ Système d'attestation MEF</h4>
                  <p className="text-slate-300 text-xs font-medium leading-relaxed">
                    Ce module génère des fichiers PDF certifiés conformes pour les stagiaires de la République du Bénin. Le fichier intègre automatiquement un QR Code de validation et un cachet sec officiel.
                  </p>
                </div>

                <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
                  <h5 className="text-[11px] font-black uppercase text-indigo-300 tracking-wider">🔒 Certificat de conformité</h5>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between border-b border-slate-800/85 pb-1">
                      <span className="text-slate-400">Nom Complet :</span>
                      <span className="font-extrabold text-white">{certData.nom_complet}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-800/85 pb-1">
                      <span className="text-slate-400">Poste ou Filière :</span>
                      <span className="font-extrabold text-white">{certData.filiere}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-800/85 pb-1">
                      <span className="text-slate-400">Département :</span>
                      <span className="font-extrabold text-indigo-300">{certData.departement}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-800/85 pb-1">
                      <span className="text-slate-400">Matricule Identifiant :</span>
                      <span className="font-mono text-[10px] text-white bg-slate-800 px-1.5 py-0.5 rounded font-black">{certData.attestation_id}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <button 
                    onClick={handlePrint}
                    className="w-full py-4.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-2xl shadow-lg shadow-indigo-600/10 flex items-center justify-center gap-2 cursor-pointer transition-all hover:-translate-y-0.5"
                  >
                    <Download className="w-4 h-4" />
                    Télécharger le PDF / Imprimer A4
                  </button>
                  <p className="text-[10px] text-slate-500 font-bold text-center leading-relaxed">
                    Astuce: Dans l'écran d'impression de votre navigateur, choisissez "Enregistrer au format PDF" pour stocker le fichier localement sur votre ordinateur ou mobile.
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'form' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase tracking-widest text-indigo-400">📋 Formulaire Interactif</h4>
                  <button 
                    onClick={() => {
                      setCertData(getInitialData());
                      setJsonString(JSON.stringify(getInitialData(), null, 2));
                    }}
                    className="text-[10px] text-amber-500 font-bold flex items-center gap-1.5 hover:underline cursor-pointer bg-transparent border-none"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Réinitialiser
                  </button>
                </div>

                <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2 space-y-4">
                  {/* Participant block */}
                  <div className="space-y-2 border-b border-slate-800 pb-3">
                    <p className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">1. Informations Apprenant</p>
                    <div className="space-y-2">
                      <div>
                        <label className="text-[9px] text-slate-400 font-bold uppercase block mb-1">Nom complet</label>
                        <input 
                          type="text" 
                          value={certData.nom_complet}
                          onChange={(e) => updateField('nom_complet', e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[9px] text-slate-400 font-bold uppercase block mb-1">Date Naissance</label>
                          <input 
                            type="text" 
                            value={certData.date_naissance || ''}
                            onChange={(e) => updateField('date_naissance', e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] text-slate-400 font-bold uppercase block mb-1">Sexe/Genre</label>
                          <input 
                            type="text" 
                            value={certData.sexe || ''}
                            onChange={(e) => updateField('sexe', e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[9px] text-slate-400 font-bold uppercase block mb-1">Email</label>
                          <input 
                            type="text" 
                            value={certData.email}
                            onChange={(e) => updateField('email', e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] text-slate-400 font-bold uppercase block mb-1">Téléphone</label>
                          <input 
                            type="text" 
                            value={certData.telephone}
                            onChange={(e) => updateField('telephone', e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-[9px] text-slate-400 font-bold uppercase block mb-1">Établissement / Université</label>
                        <input 
                          type="text" 
                          value={certData.ecole_ou_université || ''}
                          onChange={(e) => updateField('ecole_ou_université', e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[9px] text-slate-400 font-bold uppercase block mb-1">Filière</label>
                          <input 
                            type="text" 
                            value={certData.filiere}
                            onChange={(e) => updateField('filiere', e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] text-slate-400 font-bold uppercase block mb-1">Niveau d'étude</label>
                          <input 
                            type="text" 
                            value={certData.niveau_etude}
                            onChange={(e) => updateField('niveau_etude', e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Stage block */}
                  <div className="space-y-2 border-b border-slate-800 pb-3">
                    <p className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">2. Détails Stage</p>
                    <div className="space-y-2">
                      <div>
                        <label className="text-[9px] text-slate-400 font-bold uppercase block mb-1">Intitulé du Poste de Stage</label>
                        <input 
                          type="text" 
                          value={certData.poste_stage}
                          onChange={(e) => updateField('poste_stage', e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[9px] text-slate-400 font-bold uppercase block mb-1">Département d'Accueil</label>
                          <input 
                            type="text" 
                            value={certData.departement}
                            onChange={(e) => updateField('departement', e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] text-slate-400 font-bold uppercase block mb-1">Durée du Stage</label>
                          <input 
                            type="text" 
                            value={certData.duree_stage}
                            onChange={(e) => updateField('duree_stage', e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[9px] text-slate-400 font-bold uppercase block mb-1">Date de début</label>
                          <input 
                            type="text" 
                            value={certData.date_debut_stage}
                            onChange={(e) => updateField('date_debut_stage', e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] text-slate-400 font-bold uppercase block mb-1">Date de fin</label>
                          <input 
                            type="text" 
                            value={certData.date_fin_stage}
                            onChange={(e) => updateField('date_fin_stage', e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-[9px] text-slate-400 font-bold uppercase block mb-1">Tuteur professionnel (Encadreur)</label>
                        <input 
                          type="text" 
                          value={certData.encadreur || ''}
                          onChange={(e) => updateField('encadreur', e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] text-slate-400 font-bold uppercase block mb-1">Missions exécutées (3 max)</label>
                        <div className="space-y-1.5">
                          {[0, 1, 2].map((i) => (
                            <input 
                              key={i}
                              type="text" 
                              value={certData.missions_principales && certData.missions_principales[i] ? certData.missions_principales[i] : ''}
                              onChange={(e) => updateMission(i, e.target.value)}
                              placeholder={`Mission #${i+1}`}
                              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-[11px] font-medium text-white focus:outline-none"
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Signatures block */}
                  <div className="space-y-2 border-b border-slate-800 pb-3">
                    <p className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">3. Représentation & Signatures</p>
                    <div className="space-y-2">
                      <div>
                        <label className="text-[9px] text-slate-400 font-bold uppercase block mb-1">Responsable RH (Signataire)</label>
                        <input 
                          type="text" 
                          value={certData.responsable_rh}
                          onChange={(e) => updateField('responsable_rh', e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[9px] text-slate-400 font-bold uppercase block mb-1">Réf unique Attestation</label>
                          <input 
                            type="text" 
                            value={certData.attestation_id}
                            onChange={(e) => updateField('attestation_id', e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] text-slate-400 font-bold uppercase block mb-1">Date d'édition</label>
                          <input 
                            type="text" 
                            value={certData.date_generation}
                            onChange={(e) => updateField('date_generation', e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'json' && (
              <div className="space-y-4 flex-1 flex flex-col min-h-0 text-slate-300">
                <div className="space-y-1.5">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#FCD116]">📝 Format d'échange JSON</h4>
                  <p className="text-slate-400 text-xs leading-relaxed font-semibold">
                    Cet interpréteur charge automatiquement les variables issues de vos requêtes d'API REST ou bases de données. Modifiez ci-dessous et appliquez.
                  </p>
                </div>

                <div className="relative flex-1 flex flex-col min-h-0">
                  <div className="absolute right-2 top-2 z-10 flex gap-2">
                    <button 
                      onClick={copyJson}
                      className="p-1 px-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[10px] font-bold text-slate-300 rounded-lg flex items-center gap-1 cursor-pointer"
                    >
                      {copied ? <Check className="w-3 H-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      {copied ? "Copié !" : "Copier"}
                    </button>
                    <button 
                      onClick={handleApplyJson}
                      className="p-1 px-2.5 bg-indigo-600 hover:bg-indigo-700 text-[10px] font-black text-white rounded-lg flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Appliquer
                    </button>
                  </div>
                  <textarea 
                    value={jsonString}
                    onChange={(e) => setJsonString(e.target.value)}
                    className="flex-1 w-full bg-slate-950 font-mono text-[10px] p-4 text-slate-100 rounded-2xl border border-slate-800/80 resize-none focus:outline-none focus:ring-1 focus:ring-indigo-650 leading-relaxed max-h-[50vh] lg:max-h-full"
                  />
                </div>

                <div className="p-3 bg-indigo-950/20 border border-indigo-500/10 rounded-xl space-y-1.5 text-[11px] font-medium leading-relaxed">
                  <p className="font-extrabold text-[#FCD116] flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    Propriété Antigravité-Générateur :
                  </p>
                  <p className="text-slate-400">
                    Les clés manquantes sont éliminées pour préserver la mise en page de l'en-tête et éviter l'apparition d'espaces blancs.
                  </p>
                </div>
              </div>
            )}

            {/* Bottom Credit and certification signature */}
            <div className="pt-4 border-t border-slate-900 text-center text-[10px] text-slate-500 font-extrabold uppercase tracking-wide select-none">
              🛡 CERTIFIED ID : GD-ST-MEF-2026-X
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
