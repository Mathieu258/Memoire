/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'STUDENT' | 'RESPONSABLE_ADMIN' | 'RESPONSABLE_DIRECTION' | 'ENCADREUR' | 'ADMIN';

export type ApplicationStatus = 'PENDING' | 'REJECTED' | 'ACCEPTED' | 'IN_PROGRESS' | 'COMPLETED';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  phoneNumber?: string;
  role: UserRole;
  avatar?: string;
  department?: string; // Optional: for Direction managers or assigned interns
}

export interface InternshipApplication {
  id: string;
  studentName: string;
  email: string;
  phoneNumber: string;
  academicLevel: string;
  stageType: 'Académique' | 'Professionnel';
  domain: string;
  startDate: string;
  endDate: string;
  status: ApplicationStatus;
  department?: string; // Direction assignée
  directionApproval?: 'PENDING' | 'ACCEPTED' | 'REJECTED'; // Approbation au niveau de la Direction
  supervisorId?: string; // Encadreur assigné
  supervisorName?: string; // Nom de l'encadreur
  thesisTopic?: string; // Sujet de mémoire
  thesisProgress?: number; // Progression du mémoire (0-100)
  thesisComments?: { date: string; author: string; text: string }[]; // Commentaires de suivi de mémoire
  files: {
    cv: string;
    coverLetter: string;
    recommendationLetter?: string; // Recommandation pour stage académique
  };
}

export const DEPARTMENTS = [
  "DGD (Douanes)",
  "DGI (Impôts)",
  "DGTCP (Trésor)",
  "DGB (Budget)",
  "CAA (Caisse Autonome d'Amortissement)",
  "DNCF (Contrôle Financier)",
  "DGAE (Affaires Économiques)",
  "DAF (Administration et Finances)"
];
