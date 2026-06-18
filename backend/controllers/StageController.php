<?php

class StageController {

    // GET /api/stages
    public function index() {
        $user = AuthMiddleware::authenticate();
        $db   = Database::getInstance()->getConnection();

        $sql = "SELECT st.*,
                       s.nom AS stagiaire_nom, s.prenom AS stagiaire_prenom,
                       u.email AS stagiaire_email,
                       d.nom AS direction_nom,
                       e.prenom AS encadreur_prenom,
                       ue.email AS encadreur_email
                FROM stages st
                JOIN stagiaires s ON st.stagiaire_id = s.id
                JOIN users u ON s.user_id = u.id
                JOIN directions d ON st.direction_id = d.id
                LEFT JOIN users e ON st.encadreur_id = e.id
                LEFT JOIN users ue ON st.encadreur_id = ue.id
                WHERE 1=1";
        $params = [];

        // Stagiaire voit uniquement son stage
        if ($user['role'] === 'stagiaire') {
            $stmtS = $db->prepare("SELECT id FROM stagiaires WHERE user_id = ?");
            $stmtS->execute([$user['sub']]);
            $stagiaire = $stmtS->fetch();
            if (!$stagiaire) {
                Response::error('Profil stagiaire introuvable', 404);
            }
            $sql     .= " AND st.stagiaire_id = ?";
            $params[] = $stagiaire['id'];
        }

        // Encadreur voit uniquement ses stagiaires
        if ($user['role'] === 'encadreur') {
            $sql     .= " AND st.encadreur_id = ?";
            $params[] = $user['sub'];
        }

        // Responsable direction voit uniquement les stages de sa direction
        if ($user['role'] === 'responsable_direction') {
            $sql     .= " AND st.direction_id = ?";
            $params[] = $user['direction_id'];
        }

        // Filtre par statut optionnel
        if (!empty($_GET['statut'])) {
            $sql     .= " AND st.statut = ?";
            $params[] = $_GET['statut'];
        }

        $sql .= " ORDER BY st.created_at DESC";

        $stmt = $db->prepare($sql);
        $stmt->execute($params);

        Response::success('Liste des stages', $stmt->fetchAll());
    }

    // GET /api/stages/{id}
    public function show($id) {
        $user  = AuthMiddleware::authenticate();
        $db    = Database::getInstance()->getConnection();
        $stage = $this->getStageOr404($db, $id);

        // Vérifier les droits
        if ($user['role'] === 'stagiaire') {
            $stmtS = $db->prepare("SELECT id FROM stagiaires WHERE user_id = ?");
            $stmtS->execute([$user['sub']]);
            $stagiaire = $stmtS->fetch();
            if (!$stagiaire || $stage['stagiaire_id'] != $stagiaire['id']) {
                Response::error('Accès refusé', 403);
            }
        }

        if ($user['role'] === 'encadreur' && $stage['encadreur_id'] != $user['sub']) {
            Response::error('Accès refusé', 403);
        }

        Response::success('OK', $stage);
    }

    // PUT /api/stages/{id}/encadreur
    public function assignerEncadreur($id) {
        AuthMiddleware::requireRole('administrateur', 'responsable_administratif', 'responsable_direction');

        $data  = json_decode(file_get_contents('php://input'), true);
        $db    = Database::getInstance()->getConnection();
        $stage = $this->getStageOr404($db, $id);

        if (empty($data['encadreur_id'])) {
            Response::error("L'id de l'encadreur est requis");
        }

        // Vérifier que l'encadreur existe
        $check = $db->prepare("SELECT id FROM users WHERE id = ? AND role = 'encadreur' AND is_active = 1");
        $check->execute([$data['encadreur_id']]);
        if (!$check->fetch()) {
            Response::error('Encadreur introuvable ou inactif', 404);
        }

        $db->prepare("UPDATE stages SET encadreur_id = ? WHERE id = ?")
           ->execute([$data['encadreur_id'], $id]);

        Response::success('Encadreur assigné avec succès', $this->getStageOr404($db, $id));
    }

    // PUT /api/stages/{id}/evaluation
    public function evaluer($id) {
        $user  = AuthMiddleware::requireRole('encadreur', 'administrateur');
        $data  = json_decode(file_get_contents('php://input'), true);
        $db    = Database::getInstance()->getConnection();
        $stage = $this->getStageOr404($db, $id);

        // Encadreur ne peut évaluer que ses stagiaires
        if ($user['role'] === 'encadreur' && $stage['encadreur_id'] != $user['sub']) {
            Response::error('Accès refusé — ce stagiaire ne vous est pas assigné', 403);
        }

        if ($stage['statut'] !== 'en_cours') {
            Response::error('Impossible d\'évaluer un stage qui n\'est pas en cours');
        }

        if (!isset($data['note_finale'])) {
            Response::error('La note finale est requise');
        }

        $note = floatval($data['note_finale']);
        if ($note < 0 || $note > 20) {
            Response::error('La note doit être entre 0 et 20');
        }

        $db->prepare("
            UPDATE stages SET note_finale = ?, appreciation = ? WHERE id = ?
        ")->execute([
            $note,
            isset($data['appreciation']) ? $data['appreciation'] : null,
            $id
        ]);

        Response::success('Évaluation enregistrée', $this->getStageOr404($db, $id));
    }

    // PUT /api/stages/{id}/terminer
    public function terminer($id) {
        AuthMiddleware::requireRole('administrateur', 'responsable_administratif');

        $db    = Database::getInstance()->getConnection();
        $stage = $this->getStageOr404($db, $id);

        if ($stage['statut'] === 'termine') {
            Response::error('Ce stage est déjà terminé');
        }

        if (empty($stage['note_finale'])) {
            Response::error('Impossible de terminer un stage sans évaluation');
        }

        $db->prepare("
            UPDATE stages SET statut = 'termine', attestation_generee = 1 WHERE id = ?
        ")->execute([$id]);

        Response::success('Stage terminé avec succès');
    }

    // Fonction privée : récupérer un stage ou 404
    private function getStageOr404($db, $id) {
        $stmt = $db->prepare("
            SELECT st.*,
                   s.nom AS stagiaire_nom, s.prenom AS stagiaire_prenom,
                   u.email AS stagiaire_email,
                   d.nom AS direction_nom,
                   e.prenom AS encadreur_prenom
            FROM stages st
            JOIN stagiaires s ON st.stagiaire_id = s.id
            JOIN users u ON s.user_id = u.id
            JOIN directions d ON st.direction_id = d.id
            LEFT JOIN users e ON st.encadreur_id = e.id
            WHERE st.id = ?
        ");
        $stmt->execute([$id]);
        $stage = $stmt->fetch();

        if (!$stage) {
            Response::error('Stage introuvable', 404);
        }

        return $stage;
    }
}