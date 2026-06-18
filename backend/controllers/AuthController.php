<?php

class AuthController {

    public function login() {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['email']) || empty($data['mot_de_passe'])) {
            Response::error('Email et mot de passe requis');
        }

        $db   = Database::getInstance()->getConnection();
        $stmt = $db->prepare("SELECT * FROM users WHERE email = ? AND is_active = 1");
        $stmt->execute([$data['email']]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($data['mot_de_passe'], $user['mot_de_passe'])) {
            Response::error('Identifiants incorrects', 401);
        }

        // Récupérer le profil stagiaire si c'est un stagiaire
        $profil = null;
        if ($user['role'] === 'stagiaire') {
            $stmtP = $db->prepare("SELECT * FROM stagiaires WHERE user_id = ?");
            $stmtP->execute([$user['id']]);
            $profil = $stmtP->fetch();
        }

        // Récupérer la direction si applicable
        $direction = null;
        if ($user['direction_id']) {
            $stmtD = $db->prepare("SELECT nom FROM directions WHERE id = ?");
            $stmtD->execute([$user['direction_id']]);
            $direction = $stmtD->fetch();
        }

        $payload = [
            'sub'        => $user['id'],
            'email'      => $user['email'],
            'role'       => $user['role'],
            'prenom'     => $user['prenom'],
            'direction_id' => $user['direction_id'],
            'exp'        => time() + (60 * 60 * 8),
        ];

        $token = AuthMiddleware::generateToken($payload);
        unset($user['mot_de_passe']);

        Response::success('Connexion réussie', [
            'token'     => $token,
            'user'      => $user,
            'profil'    => $profil,
            'direction' => $direction ? $direction['nom'] : null,
        ]);
    }

    // Register pour stagiaire uniquement
    public function registerStagiaire() {
        $data = json_decode(file_get_contents('php://input'), true);

        // Validation champs users
        $required = ['prenom', 'email', 'mot_de_passe'];
        foreach ($required as $field) {
            if (empty($data[$field])) {
                Response::error("Le champ '$field' est requis");
            }
        }

        // Validation champs profil stagiaire
        $requiredProfil = ['nom', 'niveau_etude', 'specialite'];
        foreach ($requiredProfil as $field) {
            if (empty($data[$field])) {
                Response::error("Le champ '$field' est requis pour le profil");
            }
        }

        $db = Database::getInstance()->getConnection();

        // Vérifier unicité email
        $check = $db->prepare("SELECT id FROM users WHERE email = ?");
        $check->execute([$data['email']]);
        if ($check->fetch()) {
            Response::error('Cet email est déjà utilisé', 409);
        }

        $hash = password_hash($data['mot_de_passe'], PASSWORD_BCRYPT, ['cost' => 12]);

        // Créer le compte users
        $stmt = $db->prepare("
            INSERT INTO users (prenom, email, mot_de_passe, role)
            VALUES (?, ?, ?, 'stagiaire')
        ");
        $stmt->execute([
            trim($data['prenom']),
            strtolower(trim($data['email'])),
            $hash,
        ]);
        $userId = $db->lastInsertId();

        // Créer le profil stagiaire
        $stmtP = $db->prepare("
            INSERT INTO stagiaires (user_id, nom, prenom, telephone, niveau_etude, specialite)
            VALUES (?, ?, ?, ?, ?, ?)
        ");
        $stmtP->execute([
            $userId,
            trim($data['nom']),
            trim($data['prenom']),
            isset($data['telephone']) ? $data['telephone'] : null,
            trim($data['niveau_etude']),
            trim($data['specialite']),
        ]);

        Response::success('Compte créé avec succès', ['user_id' => $userId], 201);
    }

    public function me() {
        $user = AuthMiddleware::authenticate();
        $db   = Database::getInstance()->getConnection();

        $stmt = $db->prepare("
            SELECT u.id, u.prenom, u.email, u.role, u.direction_id,
                   u.is_active, u.created_at, d.nom AS direction
            FROM users u
            LEFT JOIN directions d ON u.direction_id = d.id
            WHERE u.id = ?
        ");
        $stmt->execute([$user['sub']]);
        $userData = $stmt->fetch();

        // Ajouter le profil stagiaire si applicable
        if ($userData['role'] === 'stagiaire') {
            $stmtP = $db->prepare("SELECT * FROM stagiaires WHERE user_id = ?");
            $stmtP->execute([$user['sub']]);
            $userData['profil'] = $stmtP->fetch();
        }

        Response::success('OK', $userData);
    }
}