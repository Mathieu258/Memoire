import { User, InternshipApplication } from '../types';

export const INITIAL_USERS: User[] = [
  {
    id: 'user_admin',
    firstName: 'Admin',
    lastName: 'Ministère',
    name: 'Administrateur Général',
    email: 'admin@mef.bj',
    role: 'RESPONSABLE_ADMIN',
  },
  {
    id: 'user_ra',
    firstName: 'Aline',
    lastName: 'SOUROU',
    name: 'Aline SOUROU',
    email: 'resp.admin@mef.bj',
    role: 'RESPONSABLE_ADMIN',
  },
  {
    id: 'user_rd',
    firstName: 'Gérard',
    lastName: 'HOUESSOU',
    name: 'Gérard HOUESSOU',
    email: 'resp.direction@mef.bj',
    role: 'RESPONSABLE_DIRECTION',
    department: 'DGB (Budget)',
  },
  {
    id: 'user_enc',
    firstName: 'Marc',
    lastName: 'DOSSA',
    name: 'Marc DOSSA',
    email: 'encadreur@mef.bj',
    role: 'ENCADREUR',
    department: 'DGB (Budget)',
  },
  {
    id: 'user_student',
    firstName: 'Mathieu',
    lastName: 'ODJO',
    name: 'Mathieu ODJO',
    email: 'student@mef.bj',
    role: 'STUDENT',
  },
];

export const INITIAL_APPLICATIONS: InternshipApplication[] = [
  {
    id: 'app_5',
    studentName: 'Mathieu ODJO',
    email: 'student@mef.bj',
    phoneNumber: '+229 97 45 82 91',
    academicLevel: 'Master 2',
    stageType: 'Académique',
    domain: 'Systèmes d\'Information et Génie Logiciel',
    startDate: '2026-07-01',
    endDate: '2026-10-31',
    status: 'PENDING',
    files: {
      cv: 'cv_mathieu_odjo.pdf',
      coverLetter: 'lettre_motivation_mathieu.pdf',
      recommendationLetter: 'recommandation_mef_uac.pdf',
    }
  },
  {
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
  },
  {
    id: 'app_2',
    studentName: 'Jean-Baptiste Koffi',
    email: 'jb.koffi@email.com',
    phoneNumber: '+229 61 22 33 44',
    academicLevel: 'Master 1',
    stageType: 'Professionnel',
    domain: 'Administration des Finances publiques',
    startDate: '2026-05-01',
    endDate: '2026-08-31',
    status: 'ACCEPTED',
    department: 'DGI (Impôts)',
    files: {
      cv: 'cv_jb.pdf',
      coverLetter: 'lettre_jb.pdf',
    }
  },
  {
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
  },
  {
    id: 'app_4',
    studentName: 'Alexandre AGOSSOU',
    email: 'alex.agossou@email.com',
    phoneNumber: '+229 90 88 99 00',
    academicLevel: 'Master 2',
    stageType: 'Professionnel',
    domain: 'Audit et Contrôle de Gestion',
    startDate: '2026-06-01',
    endDate: '2026-09-30',
    status: 'REJECTED',
    files: {
      cv: 'cv_alex.pdf',
      coverLetter: 'lettre_alex.pdf',
    }
  },
];
