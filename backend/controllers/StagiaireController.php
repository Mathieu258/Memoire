<?php

class StagiaireController {

    // GET /api/stagiaires
    public function index() {
        AuthMiddleware::requireRole('administrateur', 'responsable_administratif', 'responsable_direction', 'encadreur');

        $db   = Database::getInstance()->getConnection();
        $sql  = "SELECT s.*, u.email, u.is_active, u.created_at
                 FROM stagiaires s
                 JOIN users u ON s.user_id = u.id
                 WHERE 1=1";
        $params = [];

        // Responsable direction voit uniquement les stagiaires de sa direction
        if (AuthMiddleware::authenticate()['role'] === 'responsable_direction') {
            $user = AuthMiddleware::authenticate();
            $sql     .= " AND EXISTS (
                SELECT 1 FROM stages st
                WHERE st.stagiaire_id = s.id
                AND st.direction_id = ?
            )";
            $params[] = $user['direction_id'];
        }

        $sql .= " ORDER BY s.created_at DESC";
        $stmt = $db->prepare($sql);
        $stmt->execute($params);

        Response::success('Liste des stagiaires', $stmt->fetchAll());
    }

    // GET /api/stagiaires/me
    public function me() {
        $user = AuthMiddleware::requireRole('stagiaire');
        $db   = Database::getInstance()->getConnection();

        $stmt = $db->prepare("
            SELECT s.*, u.email, u.is_active
            FROM stagiaires s
            JOIN users u ON s.user_id = u.id
            WHERE s.user_id = ?
        ");
        $stmt->execute([$user['sub']]);
        $stagiaire = $stmt->fetch();

        if (!$stagiaire) {
            Response::error('Profil introuvable', 404);
        }

        Response::success('OK', $stagiaire);
    }

    // PUT /api/stagiaires/me
    public function update() {
        $user = AuthMiddleware::requireRole('stagiaire');
        $data = json_decode(file_get_contents('php://input'), true);
        $db   = Database::getInstance()->getConnection();

        // Vérifier que le profil existe
        $check = $db->prepare("SELECT id FROM stagiaires WHERE user_id = ?");
        $check->execute([$user['sub']]);
        if (!$check->fetch()) {
            Response::error('Profil introuvable', 404);
        }

        $fields = []; $params = [];

        if (!empty($data['nom'])) {
            $fields[] = "nom = ?"; $params[] = trim($data['nom']);
        }
        if (!empty($data['prenom'])) {
            $fields[] = "prenom = ?"; $params[] = trim($data['prenom']);
        }
        if (!empty($data['telephone'])) {
            $fields[] = "telephone = ?"; $params[] = $data['telephone'];
        }
        if (!empty($data['niveau_etude'])) {
            $fields[] = "niveau_etude = ?"; $params[] = $data['niveau_etude'];
        }
        if (!empty($data['specialite'])) {
            $fields[] = "specialite = ?"; $params[] = $data['specialite'];
        }

        if (empty($fields)) {
            Response::error('Aucune donnée à mettre à jour');
        }

        $params[] = $user['sub'];
        $db->prepare("UPDATE stagiaires SET " . implode(', ', $fields) . " WHERE user_id = ?")
           ->execute($params);

        // Retourner le profil mis à jour
        $stmt = $db->prepare("
            SELECT s.*, u.email
            FROM stagiaires s
            JOIN users u ON s.user_id = u.id
            WHERE s.user_id = ?
        ");
        $stmt->execute([$user['sub']]);

        Response::success('Profil mis à jour', $stmt->fetch());
    }

    // GET /api/stagiaires/{id}
    public function show($id) {
        AuthMiddleware::requireRole('administrateur', 'responsable_administratif', 'responsable_direction', 'encadreur');

        $db   = Database::getInstance()->getConnection();
        $stmt = $db->prepare("
            SELECT s.*, u.email, u.is_active, u.created_at
            FROM stagiaires s
            JOIN users u ON s.user_id = u.id
            WHERE s.id = ?
        ");
        $stmt->execute([$id]);
        $stagiaire = $stmt->fetch();

        if (!$stagiaire) {
            Response::error('Stagiaire introuvable', 404);
        }

        Response::success('OK', $stagiaire);
    }
}