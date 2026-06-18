/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { LoginPage } from './pages/LoginPage.tsx';
import { WelcomeLanding } from './pages/WelcomeLanding.tsx';
import { AdminDashboard } from './pages/AdminDashboard.tsx';
import { StudentDashboard } from './pages/StudentDashboard.tsx';
import { SupervisorDashboard } from './pages/SupervisorDashboard.tsx';
import { AppLayout } from './components/Layout.tsx';
import { User, UserRole, InternshipApplication } from './types.ts';
import { motion, AnimatePresence } from 'motion/react';
import { INITIAL_USERS, INITIAL_APPLICATIONS } from './data/mockData.ts';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeItem, setActiveItem] = useState('overview');
  const [guestView, setGuestView] = useState<'landing' | 'login' | 'register'>('landing');

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('stagemef_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [applications, setApplications] = useState<InternshipApplication[]>(() => {
    const saved = localStorage.getItem('stagemef_applications');
    let loaded: InternshipApplication[] = saved ? JSON.parse(saved) : INITIAL_APPLICATIONS;
    
    // S'assurer qu'il reste toujours au moins une demande 'PENDING' pour la démonstration
    const hasPending = loaded.some(a => a.status === 'PENDING');
    if (!hasPending) {
      const hasApp3 = loaded.some(a => a.id === 'app_3');
      if (hasApp3) {
        loaded = loaded.map(a => a.id === 'app_3' ? { ...a, status: 'PENDING', department: undefined } : a);
      } else {
        loaded.push({
          id: 'app_3',
          studentName: 'Fatou Akim',
          email: 'fatou.akim@email.com',
          phoneNumber: '+229 95 66 77 88',
          academicLevel: 'Licence 2',
          stageType: 'Académique',
          domain: 'Analyse Économique',
          startDate: '2026-04-15',
          endDate: '2026-07-15',
          status: 'PENDING',
          files: {
            cv: 'cv_fatou.pdf',
            coverLetter: 'lettre_fatou.pdf',
            recommendationLetter: 'recomm_fatou.pdf',
          }
        });
      }
    }

    // S'assurer qu'il reste toujours au moins une demande d'orientation/validation en attente au niveau de la Direction (DGB)
    const hasDirPending = loaded.some(a => a.department === 'DGB (Budget)' && a.status === 'ACCEPTED' && (!a.directionApproval || a.directionApproval === 'PENDING'));
    if (!hasDirPending) {
      const hasApp5 = loaded.some(a => a.id === 'app_5');
      if (hasApp5) {
        loaded = loaded.map(a => a.id === 'app_5' ? { ...a, department: 'DGB (Budget)', status: 'ACCEPTED', directionApproval: undefined } : a);
      } else {
        loaded.push({
          id: 'app_5',
          studentName: 'Koffi Sika',
          email: 'koffi.sika@email.com',
          phoneNumber: '+229 96 11 22 33',
          academicLevel: 'Master 1',
          stageType: 'Professionnel',
          domain: 'Gestion Financière',
          startDate: '2026-05-10',
          endDate: '2026-08-10',
          status: 'ACCEPTED',
          department: 'DGB (Budget)',
          files: {
            cv: 'cv_koffi.pdf',
            coverLetter: 'lettre_koffi.pdf',
          }
        });
      }
    }

    // S'assurer qu'il reste toujours au moins un stagiaire actif sous encadrement pour Marc DOSSA (encadreur@mef.bj)
    const hasEncadre = loaded.some(a => a.supervisorId === 'user_enc' && (a.status === 'IN_PROGRESS' || a.status === 'ACCEPTED' || a.status === 'COMPLETED'));
    if (!hasEncadre) {
      const hasApp1 = loaded.some(a => a.id === 'app_1');
      if (hasApp1) {
        loaded = loaded.map(a => a.id === 'app_1' ? {
          ...a,
          status: 'IN_PROGRESS',
          department: 'DGB (Budget)',
          supervisorId: 'user_enc',
          supervisorName: 'Marc DOSSA',
          directionApproval: 'ACCEPTED'
        } : a);
      } else {
        loaded.push({
          id: 'app_1',
          studentName: 'Amina Soumanou',
          email: 'amina.soumanou@email.com',
          phoneNumber: '+229 97 00 11 22',
          academicLevel: 'Licence 3',
          stageType: 'Académique',
          domain: 'Systèmes de Gestion de l\'Information',
          startDate: '2026-04-01',
          endDate: '2026-06-30',
          status: 'IN_PROGRESS',
          department: 'DGB (Budget)',
          supervisorId: 'user_enc',
          supervisorName: 'Marc DOSSA',
          directionApproval: 'ACCEPTED',
          thesisTopic: 'Optimisation de la gestion budgétaire via une plateforme web interactive',
          thesisProgress: 65,
          thesisComments: [
            { date: '2026-05-10', author: 'Marc DOSSA', text: 'Excellent début de rédaction. Le chapitre 1 est complet.' },
            { date: '2026-05-25', author: 'Gérard HOUESSOU', text: 'Sujet très utile pour notre direction. Continuez ainsi.' },
          ],
          files: {
            cv: 'cv_amina.pdf',
            coverLetter: 'lettre_amina.pdf',
            recommendationLetter: 'recommandation_amina.pdf',
          }
        });
      }
    }

    return loaded;
  });

  useEffect(() => {
    localStorage.setItem('stagemef_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('stagemef_applications', JSON.stringify(applications));
  }, [applications]);

  const handleLogin = (userData: User) => {
    // Standardize admin roles to RESPONSABLE_ADMIN
    const rawRole = userData.role as string;
    const normalizedRole: UserRole = (rawRole === 'ADMIN' || rawRole === 'admin' || rawRole?.toLowerCase()?.includes('admin'))
      ? 'RESPONSABLE_ADMIN'
      : userData.role;

    const preparedUserData = {
      ...userData,
      role: normalizedRole
    };

    // Sync login data dynamically with our state users list if someone signed up or updated
    let matchedUser = users.find(u => u.email.toLowerCase().trim() === preparedUserData.email.toLowerCase().trim());
    
    if (!matchedUser) {
      matchedUser = preparedUserData;
      setUsers(prev => [...prev, preparedUserData]);
    } else {
      matchedUser = { ...matchedUser, ...preparedUserData };
      setUsers(prev => prev.map(u => u.email.toLowerCase().trim() === preparedUserData.email.toLowerCase().trim() ? matchedUser! : u));
    }

    setCurrentUser(matchedUser);
    setIsLoggedIn(true);

    const targetItem = matchedUser.role === 'STUDENT' 
      ? 'application' 
      : matchedUser.role === 'ENCADREUR' 
        ? 'interns' 
        : matchedUser.role === 'RESPONSABLE_DIRECTION'
          ? 'applications'
          : 'decisions';
    setActiveItem(targetItem);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    setGuestView('landing');
  };

  if (!isLoggedIn) {
    if (guestView === 'landing') {
      return (
        <WelcomeLanding 
          onNavigateToAuth={(isLogin) => setGuestView(isLogin ? 'login' : 'register')}
          onQuickDemoLogin={(role, email) => {
            const dummyUser: User = {
              id: Math.random().toString(36).substring(2, 9),
              firstName: '',
              lastName: '',
              name: '',
              email: email,
              role: role
            };
            handleLogin(dummyUser);
          }}
        />
      );
    }
    return (
      <LoginPage 
        onLogin={handleLogin} 
        initialIsLogin={guestView === 'login'}
        onBackToLanding={() => setGuestView('landing')}
      />
    );
  }

  const renderContent = () => {
    if (!currentUser) return null;

    switch (currentUser.role) {
      case 'RESPONSABLE_ADMIN':
        return (
          <AdminDashboard 
            currentUser={currentUser}
            activeItem={activeItem} 
            setActiveItem={setActiveItem} 
            applications={applications}
            setApplications={setApplications}
            users={users}
            setUsers={setUsers}
          />
        );
      case 'STUDENT':
        return (
          <StudentDashboard 
            currentUser={currentUser}
            activeItem={activeItem} 
            setActiveItem={setActiveItem} 
            applications={applications}
            setApplications={setApplications}
          />
        );
      case 'RESPONSABLE_DIRECTION':
      case 'ENCADREUR':
        return (
          <SupervisorDashboard 
            currentUser={currentUser}
            activeItem={activeItem}
            setActiveItem={setActiveItem}
            applications={applications}
            setApplications={setApplications}
            users={users}
          />
        );
      default:
        return null;
    }
  };

  return (
    <AppLayout 
      user={currentUser!} 
      activeItem={activeItem} 
      setActiveItem={setActiveItem}
      onLogout={handleLogout}
      applications={applications}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`${currentUser?.role}-${activeItem}`}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.3 }}
        >
          {renderContent()}
        </motion.div>
      </AnimatePresence>
    </AppLayout>
  );
}
