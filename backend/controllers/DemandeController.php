<?php

class DemandeController {

    // GET /api/demandes
    public function index() {
        $user = AuthMiddleware::authenticate();
        $db   = Database::getInstance()->getConnection();

        $sql = "SELECT d.*,
                       s.nom AS stagiaire_nom, s.prenom AS stagiaire_prenom,
                       u.email AS stagiaire_email,
                       dir.nom AS direction_souhaitee
                FROM demandes_stage d
                JOIN stagiaires s ON d.stagiaire_id = s.id
                JOIN users u ON s.user_id = u.id
                LEFT JOIN directions dir ON d.direction_souhaitee_id = dir.id
                WHERE 1=1";
        $params = [];

        // Stagiaire voit uniquement ses propres demandes
        if ($user['role'] === 'stagiaire') {
            $stmtS = $db->prepare("SELECT id FROM stagiaires WHERE user_id = ?");
            $stmtS->execute([$user['sub']]);
            $stagiaire = $stmtS->fetch();
            if (!$stagiaire) {
                Response::error('Profil stagiaire introuvable', 404);
            }
            $sql     .= " AND d.stagiaire_id = ?";
            $params[] = $stagiaire['id'];
        }

        // Responsable direction voit uniquement les demandes de sa direction
        if ($user['role'] === 'responsable_direction') {
            $sql     .= " AND d.direction_souhaitee_id = ?";
            $params[] = $user['direction_id'];
        }

        // Filtre par statut optionnel
        if (!empty($_GET['statut'])) {
            $sql     .= " AND d.statut = ?";
            $params[] = $_GET['statut'];
        }

        $sql .= " ORDER BY d.created_at DESC";

        $stmt = $db->prepare($sql);
        $stmt->execute($params);

        Response::success('Liste des demandes', $stmt->fetchAll());
    }

    // POST /api/demandes
    public function store() {
        $user = AuthMiddleware::requireRole('stagiaire');
        $db   = Database::getInstance()->getConnection();

        // Récupérer le profil stagiaire
        $stmtS = $db->prepare("SELECT * FROM stagiaires WHERE user_id = ?");
        $stmtS->execute([$user['sub']]);
        $stagiaire = $stmtS->fetch();
        if (!$stagiaire) {
            Response::error('Profil stagiaire introuvable. Complétez votre profil.', 404);
        }

        // Vérifier qu'il n'a pas déjà une demande en attente
        $check = $db->prepare("SELECT id FROM demandes_stage WHERE stagiaire_id = ? AND statut = 'en_attente'");
        $check->execute([$stagiaire['id']]);
        if ($check->fetch()) {
            Response::error('Vous avez déjà une demande en attente', 409);
        }

        // Validation des champs
        $required = ['niveau_etude', 'specialite', 'type_stage', 'date_debut_souhaitee', 'date_fin_souhaitee'];
        foreach ($required as $field) {
            if (empty($_POST[$field])) {
                Response::error("Le champ '$field' est requis");
            }
        }

        // Validation dates
        if ($_POST['date_fin_souhaitee'] <= $_POST['date_debut_souhaitee']) {
            Response::error('La date de fin doit être après la date de début');
        }

        // Validation type_stage
        if (!in_array($_POST['type_stage'], ['academique', 'professionnel'])) {
            Response::error('Type de stage invalide');
        }

        // Upload CV
        if (empty($_FILES['cv']) || $_FILES['cv']['error'] !== 0) {
            Response::error('Le CV est obligatoire');
        }
        $cvPath = $this->uploadFichier($_FILES['cv'], 'cv');

        // Upload Lettre
        if (empty($_FILES['lettre']) || $_FILES['lettre']['error'] !== 0) {
            Response::error('La lettre de motivation est obligatoire');
        }
        $lettrePath = $this->uploadFichier($_FILES['lettre'], 'lettre');

        $stmt = $db->prepare("
            INSERT INTO demandes_stage
                (stagiaire_id, niveau_etude, specialite, type_stage,
                 date_debut_souhaitee, date_fin_souhaitee,
                 direction_souhaitee_id, cv_path, lettre_path)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");
        $stmt->execute([
            $stagiaire['id'],
            trim($_POST['niveau_etude']),
            trim($_POST['specialite']),
            $_POST['type_stage'],
            $_POST['date_debut_souhaitee'],
            $_POST['date_fin_souhaitee'],
            !empty($_POST['direction_souhaitee_id']) ? $_POST['direction_souhaitee_id'] : null,
            $cvPath,
            $lettrePath,
        ]);

        Response::success('Demande soumise avec succès', ['id' => $db->lastInsertId()], 201);
    }

    // GET /api/demandes/{id}
    public function show($id) {
        $user = AuthMiddleware::authenticate();
        $db   = Database::getInstance()->getConnection();

        $stmt = $db->prepare("
            SELECT d.*,
                   s.nom AS stagiaire_nom, s.prenom AS stagiaire_prenom,
                   u.email AS stagiaire_email,
                   dir.nom AS direction_souhaitee
            FROM demandes_stage d
            JOIN stagiaires s ON d.stagiaire_id = s.id
            JOIN users u ON s.user_id = u.id
            LEFT JOIN directions dir ON d.direction_souhaitee_id = dir.id
            WHERE d.id = ?
        ");
        $stmt->execute([$id]);
        $demande = $stmt->fetch();

        if (!$demande) {
            Response::error('Demande introuvable', 404);
        }

        // Stagiaire ne peut voir que ses propres demandes
        if ($user['role'] === 'stagiaire') {
            $stmtS = $db->prepare("SELECT id FROM stagiaires WHERE user_id = ?");
            $stmtS->execute([$user['sub']]);
            $stagiaire = $stmtS->fetch();
            if (!$stagiaire || $demande['stagiaire_id'] != $stagiaire['id']) {
                Response::error('Accès refusé', 403);
            }
        }

        Response::success('OK', $demande);
    }

    // PUT /api/demandes/{id}/statut
    public function updateStatut($id) {
        $user = AuthMiddleware::requireRole('administrateur', 'responsable_administratif', 'responsable_direction');
        $data = json_decode(file_get_contents('php://input'), true);
        $db   = Database::getInstance()->getConnection();

        if (empty($data['statut']) || !in_array($data['statut'], ['acceptee', 'refusee'])) {
            Response::error("Statut invalide. Valeurs acceptées : acceptee, refusee");
        }

        $stmt = $db->prepare("SELECT * FROM demandes_stage WHERE id = ?");
        $stmt->execute([$id]);
        $demande = $stmt->fetch();

        if (!$demande) {
            Response::error('Demande introuvable', 404);
        }
        if ($demande['statut'] !== 'en_attente') {
            Response::error('Cette demande a déjà été traitée');
        }

        // Mettre à jour statut
        $db->prepare("
            UPDATE demandes_stage SET statut = ?, motif_refus = ? WHERE id = ?
        ")->execute([
            $data['statut'],
            isset($data['motif_refus']) ? $data['motif_refus'] : null,
            $id
        ]);

        // Si acceptée → créer le stage automatiquement
        if ($data['statut'] === 'acceptee') {
            $directionId = !empty($data['direction_id'])
                ? $data['direction_id']
                : $demande['direction_souhaitee_id'];

            if (!$directionId) {
                Response::error("Une direction d'affectation est requise");
            }

            $stageStmt = $db->prepare("
                INSERT INTO stages (demande_id, stagiaire_id, direction_id, date_debut, date_fin)
                VALUES (?, ?, ?, ?, ?)
            ");
            $stageStmt->execute([
                $id,
                $demande['stagiaire_id'],
                $directionId,
                $demande['date_debut_souhaitee'],
                $demande['date_fin_souhaitee'],
            ]);

            Response::success('Demande acceptée et stage créé', [
                'stage_id' => $db->lastInsertId()
            ]);
        }

        Response::success('Demande refusée avec succès');
    }

    // Fonction privée : upload fichier
    private function uploadFichier($file, $type) {
        $uploadDir = __DIR__ . '/../uploads/';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }

        $extension  = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        $extensions = ['pdf', 'doc', 'docx'];
        if (!in_array($extension, $extensions)) {
            Response::error("Le fichier $type doit être en PDF, DOC ou DOCX");
        }

        if ($file['size'] > 5 * 1024 * 1024) {
            Response::error("Le fichier $type ne doit pas dépasser 5MB");
        }

        $nomFichier  = $type . '_' . uniqid() . '_' . time() . '.' . $extension;
        $destination = $uploadDir . $nomFichier;

        if (!move_uploaded_file($file['tmp_name'], $destination)) {
            Response::error("Erreur lors de l'upload du fichier $type");
        }

        return 'uploads/' . $nomFichier;
    }
}