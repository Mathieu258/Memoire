import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, 
  ChevronRight, 
  Check, 
  ChevronDown, 
  Info,
  Mail,
  PhoneCall
} from 'lucide-react';
import { UserRole } from '../types';

interface WelcomeLandingProps {
  onNavigateToAuth: (isLogin: boolean, defaultRole?: UserRole) => void;
  onQuickDemoLogin: (role: UserRole, email: string) => void;
}

export const WelcomeLanding = ({ onNavigateToAuth, onQuickDemoLogin }: WelcomeLandingProps) => {
  const [selectedDirection, setSelectedDirection] = useState<string>('DGB');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  const statistics = [
    { value: "400+", label: "Stagiaires / an", desc: "Immersion réussie au sein de l'appareil budgétaire" },
    { value: "100%", label: "Sans Papier", desc: "Soumissions et validations dématérialisées" },
    { value: "8", label: "Directions", desc: "Un large réseau de services partenaires" },
    { value: "Immédiate", label: "Attestation", desc: "Téléchargement direct après validation" }
  ];

  const directions = [
    { 
      code: "DGB", 
      name: "Direction Générale du Budget", 
      desc: "Pilote l'élaboration des lois de finances, assure la programmation des investissements publics de l'État et encadre l'exécution et le suivi budgétaire national.",
      competences: ["Finances Publiques", "Macroéconomie", "Audit et Contrôle de Gestion", "Statistiques Appliquées"],
      chef: "Directeur de l'Analyse Budgétaire"
    },
    { 
      code: "DGI", 
      name: "Direction Générale des Impôts", 
      desc: "Assure l'assiette, le recouvrement des taxes et impôts intérieurs, développe la législation fiscale et assure la gestion du cadastre national.",
      competences: ["Droit Fiscal", "Comptabilité Générale", "Audit Fiscal", "Droit des Sociétés"],
      chef: "Directeur adjoint de la Législation"
    },
    { 
      code: "DGD", 
      name: "Direction Générale des Douanes", 
      desc: "Conduit la liquidation des droits et taxes de douanes, contrôle les flux commerciaux aux frontières et lutte contre la contrebande économique.",
      competences: ["Commerce International", "Droit Douanier", "Logistique & Transit", "Économie du Développement"],
      chef: "Inspecteur Principal des Douanes"
    },
    { 
      code: "DGP", 
      name: "Direction Générale du Portefeuille", 
      desc: "Gère les participations financières de l'État, pilote la restructuration des entreprises publiques et veille à l'optimisation des dividendes de l'État.",
      competences: ["Finance d'Entreprise", "Droit Commercial", "Analyse Financière", "Gouvernance Publique"],
      chef: "Chef du Service des Participations"
    },
    { 
      code: "DGAE", 
      name: "Direction Générale des Affaires Économiques", 
      desc: "Élabore les orientations de politique économique de la Nation, analyse la conjoncture nationale et internationale et propose des mesures de relance.",
      competences: ["Économétrie", "Modélisation Économique", "Sciences Politiques", "Analyse Conjoncturelle"],
      chef: "Chef de Division Macroéconomie"
    },
    { 
      code: "DGTCP", 
      name: "Direction Générale du Trésor et de la Comptabilité Publique", 
      desc: "Exécute le budget de l'État en dépenses et en recettes, gère la trésorerie nationale, régule le marché des titres publics et anime les comptes de dépôt.",
      competences: ["Gestion de Trésorerie", "Comptabilité Publique", "Marchés Financiers", "Gestion des Risques"],
      chef: "Agent Comptable Central du Trésor"
    }
  ];

  const faqItems = [
    {
      q: "Quels sont les documents obligatoires à fournir pour candidater ?",
      a: "Vous devez fournir obligatoirement trois fichiers au format PDF (inférieurs à 5 Mo chacun) : une Lettre d'introduction ou de recommandation de votre Université, un Curriculum Vitae (CV) actualisé et une Lettre de motivation adressée à Monsieur le Ministre."
    },
    {
      q: "Comment s'effectue l'attribution du tuteur professionnel ?",
      a: "Dès que le Service RH et le Chef de la direction concernée ont validé administrativement votre dossier, ce dernier désigne un Tuteur professionnel direct qui vous encadrera durant votre immersion."
    },
    {
      q: "Comment s'assurer que mon attestation sera disponible au téléchargement ?",
      a: "L'attestation officielle de fin de stage est automatiquement générée et disponible dès que votre tuteur professionnel valide la fin de votre stage depuis son tableau de bord."
    },
    {
      q: "Y a-t-il une indemnité financière prévue pour les stagiaires ?",
      a: "Les opportunités d'immersion au sein du MEF sont axées sur le renforcement des capacités pratiques. L'octroi d'éventuelles indemnités dépend strictement des sessions encadrées et des règlements administratifs en vigueur."
    }
  ];

  const currentDirectionData = directions.find(d => d.code === selectedDirection) || directions[0];

  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 flex flex-col justify-between font-sans text-slate-800 antialiased">
      
      {/* 1. TOP PORTAL HEADER */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200/60 shadow-xs px-4 md:px-12 py-3 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="bg-[#0A3D62] text-white p-2 rounded-lg font-bold text-xs tracking-wider flex flex-col items-center justify-center h-10 w-10 shrink-0">
                <span>MEF</span>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h1 className="font-bold text-[#0A3D62] text-base tracking-tight leading-none">StageMEF</h1>
                </div>
                <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider mt-1">Ministère des Finances</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => onNavigateToAuth(true)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-[#0A3D62] transition-colors rounded-lg hover:bg-slate-100"
            >
              Se connecter
            </button>
            <button 
              onClick={() => onNavigateToAuth(false)}
              className="px-4 py-2 text-xs font-semibold bg-[#0A3D62] hover:bg-[#062842] text-white rounded-lg shadow-xs transition-all flex items-center gap-1.5"
            >
              S'inscrire
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* 2. MAIN CONTAINER */}
      <main className="flex-1 py-6 px-4 md:px-8 max-w-7xl mx-auto w-full space-y-16">
        
        {/* LOGO DU MINISTÈRE PARFAITEMENT DANS LE COIN EN HAUT À GAUCHE */}
        <div className="w-full flex justify-start pl-4 md:pl-12">
          <img 
            src="Capture d'écran 2026-06-16 101940.png" 
            alt="Ministère de l'Économie et des Finances - République du Bénin" 
            className="h-20 sm:h-22 md:h-24 w-auto object-contain"
          />
        </div>

        {/* HERO TEXT SECTION */}
        <motion.div 
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          className="max-w-5xl mx-auto text-center flex flex-col items-center space-y-6"
        >
          {/* Image de fond de l'Amazone */}
<div 
  className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-45 scale-100 mix-blend-normal"
  style={{ backgroundImage: "url('ChatGPT Image.jpg')" }}
/>
          
          {/* Titre principal configuré ligne par ligne */}
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 leading-[1.25] tracking-tight max-w-4xl">
            <span className="block">Le talent et l'expertise au service de</span>
            <span className="bg-gradient-to-r from-[#0A3D62] to-emerald-700 bg-clip-text text-transparent block mt-1">
              l'Administration Publique
            </span>
          </h2>
          
          {/* Description */}
          <p className="text-slate-500 max-w-2xl text-sm md:text-base leading-relaxed font-normal">
            Que vous soyez étudiant ou jeune diplômé, devenez actor du développement économique du Bénin. Soumettez votre candidature pour un stage académique ou professionnel au MEF.
          </p>
          
          {/* Boutons d'action */}
          <div className="flex flex-col sm:flex-row gap-4 pt-2 w-full sm:w-auto justify-center">
            <button 
              onClick={() => onNavigateToAuth(false, 'STUDENT')}
              className="px-6 py-3.5 bg-[#0A3D62] hover:bg-[#062842] text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all text-xs flex items-center justify-center gap-2 group cursor-pointer"
            >
              Soumettre mon dossier de stage
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            
            <button 
              onClick={() => document.getElementById('explorer-section')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl border border-slate-200 text-xs shadow-xs flex items-center justify-center gap-2"
            >
              Découvrir les directions
            </button>
          </div>
        </motion.div>

        {/* 3. CORE STATISTICS BAR */}
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={fadeInUp}
          className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200/80 shadow-xs grid grid-cols-2 lg:grid-cols-4 gap-6 text-center"
        >
          {statistics.map((stat, idx) => (
            <div key={idx} className="space-y-1 md:border-r last:border-r-0 border-slate-100 last:pr-0 md:px-2">
              <div className="text-2xl md:text-3xl font-extrabold text-[#0A3D62]">
                {stat.value}
              </div>
              <div className="text-xs font-bold text-slate-900 tracking-wide uppercase">
                {stat.label}
              </div>
              <p className="text-[11px] text-slate-400 leading-normal font-medium max-w-[200px] mx-auto">
                {stat.desc}
              </p>
            </div>
          ))}
        </motion.div>

        {/* 4. INTERACTIVE DIRECTORY TECHNICAL EXPLORER */}
        <div id="explorer-section" className="space-y-8 bg-white border border-slate-200/80 rounded-2xl p-6 md:p-8 shadow-xs scroll-mt-24">
          <div className="text-center md:text-left max-w-3xl space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-800 px-2.5 py-1 rounded-md border border-amber-200/60">
              Filières & Métiers
            </span>
            <h3 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
              Directions d'Excellence & Compétences Recherchées
            </h3>
            <p className="text-slate-400 text-xs md:text-sm font-medium">
              Cliquez sur une direction générale pour découvrir ses missions régaliennes et les profils recherchés.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
            <div className="lg:col-span-5 space-y-2">
              {directions.map((dir) => (
                <button
                  key={dir.code}
                  onClick={() => setSelectedDirection(dir.code)}
                  className={`w-full p-3.5 text-left rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                    selectedDirection === dir.code 
                      ? 'bg-[#0A3D62] text-white border-[#0A3D62] shadow-md'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                      selectedDirection === dir.code ? 'bg-white/10 text-amber-400' : 'bg-slate-200 text-slate-600'
                    }`}>
                      {dir.code}
                    </span>
                    <span className="text-xs font-semibold truncate">{dir.name}</span>
                  </div>
                  <ChevronRight className={`w-4 h-4 shrink-0 transition-transform ${
                    selectedDirection === dir.code ? 'translate-x-1 text-white' : 'text-slate-400'
                  }`} />
                </button>
              ))}
            </div>

            <div className="lg:col-span-7 bg-slate-50/50 border border-slate-200/60 rounded-xl p-6 flex flex-col justify-between min-h-[300px]">
              <div className="space-y-4">
                <div className="flex justify-between items-start pb-3 border-b border-slate-200">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-amber-600 tracking-wider">Aperçu de la Direction</span>
                    <h4 className="font-extrabold text-[#0A3D62] text-base md:text-lg mt-0.5">{currentDirectionData.name}</h4>
                  </div>
                  <span className="text-xl font-mono font-bold text-slate-300 hidden sm:inline">
                    {currentDirectionData.code}
                  </span>
                </div>

                <p className="text-slate-500 text-xs md:text-sm leading-relaxed italic">
                  "{currentDirectionData.desc}"
                </p>

                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Domaines de compétences cibles</span>
                  <div className="flex flex-wrap gap-1.5">
                    {currentDirectionData.competences.map((comp, i) => (
                      <span key={i} className="text-[11px] font-medium text-slate-700 bg-white border border-slate-200 px-2.5 py-1 rounded-md flex items-center gap-1.5 shadow-xs">
                        <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                        {comp}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-6 border-t border-slate-200 flex items-center gap-3 text-xs text-slate-400 font-medium justify-between flex-wrap">
                <span>Supervision : <strong className="text-slate-600">{currentDirectionData.chef}</strong></span>
                <button 
                  onClick={() => onNavigateToAuth(false)}
                  className="text-xs font-semibold text-[#0A3D62] hover:text-[#062842] flex items-center gap-1 cursor-pointer group"
                >
                  Postuler ici
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 5. INTERACTIVE FAQ SECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 space-y-4 text-center md:text-left flex flex-col items-center md:items-start">
            <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-200 text-slate-800 px-2.5 py-1 rounded-md">
              Aide & Support
            </span>
            <h3 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
              Questions Fréquentes
            </h3>
            <p className="text-slate-400 text-xs md:text-sm font-medium leading-relaxed">
              Tout ce que vous devez savoir pour préparer au mieux votre dossier de candidature au MEF Bénin.
            </p>
            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-2 text-left w-full">
              <span className="text-xs font-bold text-[#0A3D62] flex items-center gap-1.5">
                <Info className="w-4 h-4 shrink-0 text-[#0A3D62]" />
                Besoin d'aide technique ?
              </span>
              <p className="text-[11px] text-slate-400 font-medium leading-relaxed">
                Notre secrétariat répond à vos demandes d'assistance à l'adresse informatique : <br />
                <strong className="text-slate-600">support.stagemef@mef.bj</strong>.
              </p>
            </div>
          </div>

          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-4 md:p-6 shadow-xs space-y-2">
            {faqItems.map((item, idx) => (
              <div key={idx} className="border-b last:border-b-0 border-slate-100 pb-2 last:pb-0">
                <button
                  onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                  className="w-full py-3 flex justify-between items-center text-left gap-4 cursor-pointer focus:outline-none"
                >
                  <span className="text-xs md:text-sm font-semibold text-slate-800 hover:text-[#0A3D62] transition-colors">
                    {item.q}
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                    expandedFaq === idx ? 'rotate-180 text-[#0A3D62]' : ''
                  }`} />
                </button>
                
                <AnimatePresence initial={false}>
                  {expandedFaq === idx && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <p className="text-xs text-slate-400 leading-relaxed font-medium pb-3 pt-1">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>

        {/* 6. PLATFORM FINAL CTA BANNER */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 to-[#0A3D62] text-white p-8 md:p-10 text-center md:text-left shadow-md">
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <h4 className="font-bold text-xl md:text-2xl text-white">
                Prêt à lancer votre carrière au MEF ?
              </h4>
              <p className="text-slate-300 text-xs md:text-sm font-medium leading-relaxed">
                Rejoignez la prochaine session d'immersion et profitez d'un encadrement structuré par des professionnels de l'économie et des finances.
              </p>
            </div>
            <button 
              onClick={() => onNavigateToAuth(false)}
              className="px-5 py-3 bg-white text-[#0A3D62] font-bold rounded-xl text-xs shadow-md hover:bg-slate-50 flex items-center justify-center gap-1.5 cursor-pointer transition-all shrink-0 w-full md:w-auto"
            >
              Inscrivez-vous maintenant
              <ArrowRight className="w-4 h-4 text-[#0A3D62]" />
            </button>
          </div>
        </div>

      </main>

      {/* 3. FOOTER */}
      <footer className="bg-[#0A3D62] text-white/90 border-t border-slate-200/10">
        <div className="h-[3px] flex">
          <div className="flex-1 bg-[#008751]" />
          <div className="flex-1 bg-[#FCD116]" />
          <div className="flex-1 bg-[#E8112D]" />
        </div>
        
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-12 grid grid-cols-1 md:grid-cols-3 gap-8 text-xs font-medium">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img 
                src="path/to/image_08c1a4.png" 
                alt="MEF Bénin" 
                className="h-10 w-auto object-contain bg-white p-1 rounded-lg"
              />
              <div>
                <h1 className="font-bold text-white text-base tracking-tight leading-none">StageMEF</h1>
                <p className="text-[9px] text-white/50 font-bold uppercase tracking-wider mt-0.5">Ministère des Finances</p>
              </div>
            </div>
            <p className="text-white/60 leading-relaxed">
              Secrétariat Général du Ministère de l'Économie et des Finances.<br />
              Cotonou, République du Bénin.
            </p>
          </div>

          <div className="space-y-2">
            <span className="text-white font-bold block uppercase tracking-wider text-xs">Assistance</span>
            <div className="space-y-2 text-white/60">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-amber-400" />
                <span>support.stagemef@mef.bj</span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-amber-400" />
                <span>+229 21 30 02 11</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-white font-bold block uppercase tracking-wider text-xs">Confidentialité</span>
            <p className="text-white/60 leading-relaxed text-[11px]">
              Toutes les données recueillies font l'objet d'un traitement sécurisé conformément aux lois numériques en vigueur en République du Bénin.
            </p>
          </div>
        </div>

        <div className="bg-[#06243c] py-4 text-center text-[10px] text-white/30 font-semibold tracking-wide">
          © 2026 - Ministère de l'Économie et des Finances • Tous Droits Réservés
        </div>
      </footer>
    </div>
  );
};