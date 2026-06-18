<?php

class StatController {

    // GET /api/stats/dashboard
    public function dashboard() {
        $user = AuthMiddleware::requireRole('administrateur', 'responsable_administratif', 'responsable_direction');
        $db   = Database::getInstance()->getConnection();

        $directionId = $user['direction_id'];
        $isDirection = $user['role'] === 'responsable_direction';

        // Total demandes
        if ($isDirection) {
            $totalDemandes = $db->prepare("SELECT COUNT(*) FROM demandes_stage WHERE direction_souhaitee_id = ?");
            $totalDemandes->execute([$directionId]);
        } else {
            $totalDemandes = $db->query("SELECT COUNT(*) FROM demandes_stage");
        }
        $totalDemandes = $totalDemandes->fetchColumn();

        // Demandes par statut
        if ($isDirection) {
            $stmt = $db->prepare("
                SELECT statut, COUNT(*) as total
                FROM demandes_stage
                WHERE direction_souhaitee_id = ?
                GROUP BY statut
            ");
            $stmt->execute([$directionId]);
        } else {
            $stmt = $db->query("SELECT statut, COUNT(*) as total FROM demandes_stage GROUP BY statut");
        }
        $demandesParStatut = $stmt->fetchAll();

        // Stages en cours
        if ($isDirection) {
            $stmt = $db->prepare("SELECT COUNT(*) FROM stages WHERE statut = 'en_cours' AND direction_id = ?");
            $stmt->execute([$directionId]);
        } else {
            $stmt = $db->query("SELECT COUNT(*) FROM stages WHERE statut = 'en_cours'");
        }
        $stagesEnCours = $stmt->fetchColumn();

        // Stages terminés
        if ($isDirection) {
            $stmt = $db->prepare("SELECT COUNT(*) FROM stages WHERE statut = 'termine' AND direction_id = ?");
            $stmt->execute([$directionId]);
        } else {
            $stmt = $db->query("SELECT COUNT(*) FROM stages WHERE statut = 'termine'");
        }
        $stagesTermines = $stmt->fetchColumn();

        // Demandes ce mois-ci
        if ($isDirection) {
            $stmt = $db->prepare("
                SELECT COUNT(*) FROM demandes_stage
                WHERE direction_souhaitee_id = ?
                AND MONTH(created_at) = MONTH(NOW())
                AND YEAR(created_at) = YEAR(NOW())
            ");
            $stmt->execute([$directionId]);
        } else {
            $stmt = $db->query("
                SELECT COUNT(*) FROM demandes_stage
                WHERE MONTH(created_at) = MONTH(NOW())
                AND YEAR(created_at) = YEAR(NOW())
            ");
        }
        $demandesMois = $stmt->fetchColumn();

        // Directions les plus sollicitées (admin et resp admin seulement)
        $directionsTop = [];
        if (!$isDirection) {
            $directionsTop = $db->query("
                SELECT d.nom, COUNT(s.id) as total_stagiaires
                FROM directions d
                LEFT JOIN stages s ON s.direction_id = d.id
                GROUP BY d.id, d.nom
                ORDER BY total_stagiaires DESC
            ")->fetchAll();
        }

        // Nombre total de stagiaires
        if ($isDirection) {
            $stmt = $db->prepare("SELECT COUNT(*) FROM stages WHERE direction_id = ?");
            $stmt->execute([$directionId]);
        } else {
            $stmt = $db->query("SELECT COUNT(*) FROM stagiaires");
        }
        $totalStagiaires = $stmt->fetchColumn();

        Response::success('Statistiques du tableau de bord', [
            'total_demandes'      => (int) $totalDemandes,
            'total_stagiaires'    => (int) $totalStagiaires,
            'demandes_ce_mois'    => (int) $demandesMois,
            'demandes_par_statut' => $demandesParStatut,
            'stages_en_cours'     => (int) $stagesEnCours,
            'stages_termines'     => (int) $stagesTermines,
            'directions_top'      => $directionsTop,
        ]);
    }
}