/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  BarChart3, 
  Lock, 
  Mail, 
  ShieldCheck, 
  ArrowRight,
  HelpCircle,
  Globe
} from 'lucide-react';
import { User, UserRole } from '../types';

interface LoginPageProps {
  onLogin: (user: User) => void;
  onBackToLanding?: () => void;
  initialIsLogin?: boolean;
}

export const LoginPage = ({ onLogin, onBackToLanding, initialIsLogin = true }: LoginPageProps) => {
  const [isLogin, setIsLogin] = useState(initialIsLogin);

  // Sync state if initialIsLogin changes
  React.useEffect(() => {
    setIsLogin(initialIsLogin);
  }, [initialIsLogin]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    // Simulation of a database lookup / API call
    setTimeout(() => {
      let role: UserRole = 'STUDENT';
      let name = email.split('@')[0];
      
      // Determine role based on email matches
      const emailLower = email.toLowerCase().trim();
      if (emailLower.includes('resp.admin') || emailLower === 'ra' || emailLower === 'admin@mef.bj' || emailLower === 'admin') {
        role = 'RESPONSABLE_ADMIN';
        name = isLogin 
          ? ((emailLower === 'admin@mef.bj' || emailLower === 'admin') ? 'Administrateur Général' : 'Aline SOUROU (Service RH)')
          : `${firstName} ${lastName}`.trim() || 'Administrateur Général';
      } else if (emailLower.includes('resp.direction') || emailLower === 'rd') {
        role = 'RESPONSABLE_DIRECTION';
        name = isLogin ? 'Gérard HOUESSOU (Chef de Direction)' : `${firstName} ${lastName}`.trim();
      } else if (emailLower.includes('encadreur') || emailLower === 'enc') {
        role = 'ENCADREUR';
        name = isLogin ? 'Marc DOSSA (Encadreur)' : `${firstName} ${lastName}`.trim();
      } else {
        role = selectedRole; // Fallback to state-selected role
        name = `${firstName} ${lastName}`.trim() || email.split('@')[0];
      }
      
      const resolvedFirstName = isLogin ? name.split(' ')[0] : firstName;
      const resolvedLastName = isLogin ? name.split(' ').slice(1).join(' ') : lastName;

      const userData: User = {
        id: Math.random().toString(36).substr(2, 9),
        firstName: resolvedFirstName || 'Prénom',
        lastName: resolvedLastName || 'Nom',
        name: name || `${resolvedFirstName} ${resolvedLastName}`,
        email,
        role,
        department: role === 'RESPONSABLE_DIRECTION' ? 'DGB (Budget)' : undefined
      };

      onLogin(userData);
      setIsLoading(false);
    }, 1200);
  };

  const [selectedRole, setSelectedRole] = useState<UserRole>('STUDENT');

  const demoAccounts = [
    { title: "Stagiaire", email: "student@mef.bj", label: "Candidat", role: "STUDENT" as UserRole },
    { title: "Administrateur", email: "admin@mef.bj", label: "Admin Général", role: "RESPONSABLE_ADMIN" as UserRole },
    { title: "Resp. Admin", email: "resp.admin@mef.bj", label: "Admin. RH", role: "RESPONSABLE_ADMIN" as UserRole },
    { title: "Resp. Direction", email: "resp.direction@mef.bj", label: "Dir. Budget", role: "RESPONSABLE_DIRECTION" as UserRole },
    { title: "Encadreur", email: "encadreur@mef.bj", label: "Tuteur", role: "ENCADREUR" as UserRole },
  ];

  const handleDemoLogin = (acc: typeof demoAccounts[0]) => {
    setEmail(acc.email);
    setPassword("password123");
    setSelectedRole(acc.role);
    // Submit auto or let them click
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white">
      {/* Left side: Visuals */}
      <div className="hidden md:flex md:w-1/2 bg-mef-blue p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-mef-gold/10 rounded-full blur-3xl -translate-x-1/2 translate-y-1/2"></div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 bg-white text-[#0A3D62] rounded-xl flex items-center justify-center font-black text-base shadow-2xl relative overflow-hidden">
              MEF
              <div className="absolute bottom-0 left-0 right-0 h-[4px] flex">
                <div className="flex-1 bg-[#008751]" />
                <div className="flex-1 bg-[#FCD116]" />
                <div className="flex-1 bg-[#E8112D]" />
              </div>
            </div>
            <div className="text-left">
              <h1 className="text-white font-display font-black text-2xl tracking-tight leading-none">StageMEF</h1>
              <div className="flex items-center gap-1.5 mt-1.5">
                <span className="w-2.5 h-1 bg-[#008751] rounded-sm"></span>
                <span className="w-2.5 h-1 bg-[#FCD116] rounded-sm"></span>
                <span className="w-2.5 h-1 bg-[#E8112D] rounded-sm"></span>
                <span className="text-[10px] text-white/50 font-bold uppercase tracking-widest ml-1 leading-none">République du Bénin</span>
              </div>
            </div>
          </div>

          <div className="max-w-md">
            <h2 className="text-5xl font-display font-bold text-white leading-tight mb-6">
              Modernisons ensemble la gestion des stages au <span className="text-mef-gold underline decoration-mef-gold/30">Ministère</span>.
            </h2>
            <p className="text-white/70 text-lg leading-relaxed">
              Une plateforme centralisée pour les stagiaires, les encadreurs et l'administration des finances.
            </p>
          </div>
        </div>

        <div className="relative z-10 flex gap-12">
          <div className="flex flex-col gap-1">
            <span className="text-3xl font-bold text-white">400+</span>
            <span className="text-xs font-bold text-white/40 uppercase tracking-wider">Demandes / an</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-3xl font-bold text-white">08</span>
            <span className="text-xs font-bold text-white/40 uppercase tracking-wider">Directions</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-3xl font-bold text-white">24h</span>
            <span className="text-xs font-bold text-white/40 uppercase tracking-wider">Suivi temps réel</span>
          </div>
        </div>

        {/* Small Benin flag strip */}
        <div className="absolute bottom-0 left-0 right-0 h-1 flex">
          <div className="flex-1 bg-benin-green"></div>
          <div className="flex-1 bg-benin-yellow"></div>
          <div className="flex-1 bg-benin-red"></div>
        </div>
      </div>

      {/* Right side: Login Form */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 md:p-12 lg:p-16 relative">
        <div className="w-full max-w-md">
          {onBackToLanding && (
            <button 
              onClick={onBackToLanding}
              className="mb-6 flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-mef-blue transition-colors group cursor-pointer"
              type="button"
            >
              <ArrowRight className="w-4 h-4 rotate-180 group-hover:-translate-x-0.5 transition-transform" />
              Retour à l'accueil du portail
            </button>
          )}

          <div className="mb-6 text-center md:text-left">
            <h3 className="text-3xl font-display font-bold text-slate-900 mb-2">
              {isLogin ? 'Connectez-vous' : 'Créez votre compte'}
            </h3>
            <p className="text-slate-500 font-medium tracking-tight">
              {isLogin 
                ? 'Accédez à votre espace professionnel ou stagiaire.' 
                : 'Commencez votre parcours de stage au Ministère des Finances.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Prénom</label>
                    <input 
                      type="text" 
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Votre prénom"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-mef-blue/20 focus:border-mef-blue transition-all font-medium text-black"
                      required={!isLogin}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Nom</label>
                    <input 
                      type="text" 
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Votre nom"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-mef-blue/20 focus:border-mef-blue transition-all font-medium text-black"
                      required={!isLogin}
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Adresse Email</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-mef-blue transition-colors" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nom@exemple.com"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-mef-blue/20 focus:border-mef-blue transition-all font-medium text-black"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between ml-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Mot de passe</label>
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-mef-blue transition-colors" />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-mef-blue/20 focus:border-mef-blue transition-all font-medium text-black"
                  required
                />
              </div>
            </div>

            {isLogin && (
              <div className="flex items-center gap-3 py-2">
                <input type="checkbox" id="remember" className="w-4 h-4 rounded border-slate-300 text-mef-blue focus:ring-mef-blue" />
                <label htmlFor="remember" className="text-sm font-medium text-slate-600 cursor-pointer">Se souvenir de moi</label>
              </div>
            )}

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-mef-blue text-white rounded-2xl font-bold shadow-xl shadow-mef-blue/20 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed group mt-2"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  {isLogin ? 'Se connecter' : "S'inscrire"}
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-sm font-medium text-slate-600">
              {isLogin ? "Vous n'avez pas de compte ?" : "Vous avez déjà un compte ?"}
              <button 
                onClick={() => setIsLogin(!isLogin)}
                className="ml-2 text-mef-blue font-bold hover:underline"
              >
                {isLogin ? "S'inscrire" : "Se connecter"}
              </button>
            </p>
          </div>

          <div className="mt-12 text-center">
            <p className="text-sm font-medium text-slate-500">
              Besoin d'aide ? <a href="#" className="text-mef-blue font-bold flex items-center justify-center gap-1 mt-2">
                <HelpCircle className="w-4 h-4" />
                Consulter le guide utilisateur
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
