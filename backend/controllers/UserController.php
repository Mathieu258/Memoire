<?php

class UserController {

    // GET /api/users
    public function index() {
        AuthMiddleware::requireRole('administrateur');
        $db = Database::getInstance()->getConnection();

        $role = isset($_GET['role']) ? $_GET['role'] : null;

        $sql = "SELECT u.id, u.prenom, u.email, u.role, u.is_active,
                       u.created_at, d.nom AS direction
                FROM users u
                LEFT JOIN directions d ON u.direction_id = d.id
                WHERE 1=1";
        $params = [];

        if ($role) {
            $sql     .= " AND u.role = ?";
            $params[] = $role;
        }

        $sql .= " ORDER BY u.created_at DESC";
        $stmt = $db->prepare($sql);
        $stmt->execute($params);

        Response::success('Liste des utilisateurs', $stmt->fetchAll());
    }

    // POST /api/users
    public function store() {
        AuthMiddleware::requireRole('administrateur');
        $data = json_decode(file_get_contents('php://input'), true);

        $required = ['prenom', 'email', 'mot_de_passe', 'role'];
        foreach ($required as $field) {
            if (empty($data[$field])) {
                Response::error("Le champ '$field' est requis");
            }
        }

        $rolesValides = [
            'administrateur','responsable_administratif',
            'responsable_direction','encadreur','stagiaire'
        ];
        if (!in_array($data['role'], $rolesValides)) {
            Response::error('Rôle invalide');
        }

        // direction obligatoire pour responsable_direction et encadreur
        if (in_array($data['role'], ['responsable_direction','encadreur'])
            && empty($data['direction_id'])) {
            Response::error("Une direction est obligatoire pour ce rôle");
        }

        $db = Database::getInstance()->getConnection();

        $check = $db->prepare("SELECT id FROM users WHERE email = ?");
        $check->execute([$data['email']]);
        if ($check->fetch()) {
            Response::error('Cet email est déjà utilisé', 409);
        }

        $hash = password_hash($data['mot_de_passe'], PASSWORD_BCRYPT, ['cost' => 12]);

        $stmt = $db->prepare("
            INSERT INTO users (prenom, email, mot_de_passe, role, direction_id)
            VALUES (?, ?, ?, ?, ?)
        ");
        $stmt->execute([
            trim($data['prenom']),
            strtolower(trim($data['email'])),
            $hash,
            $data['role'],
            isset($data['direction_id']) ? $data['direction_id'] : null,
        ]);

        Response::success('Utilisateur créé', ['id' => $db->lastInsertId()], 201);
    }

    // PUT /api/users/{id}
    public function update($id) {
        AuthMiddleware::requireRole('administrateur');
        $data = json_decode(file_get_contents('php://input'), true);
        $db   = Database::getInstance()->getConnection();

        $check = $db->prepare("SELECT id FROM users WHERE id = ?");
        $check->execute([$id]);
        if (!$check->fetch()) {
            Response::error('Utilisateur introuvable', 404);
        }

        $fields = []; $params = [];

        if (!empty($data['prenom'])) {
            $fields[] = "prenom = ?"; $params[] = $data['prenom'];
        }
        if (!empty($data['direction_id'])) {
            $fields[] = "direction_id = ?"; $params[] = $data['direction_id'];
        }
        if (isset($data['is_active'])) {
            $fields[] = "is_active = ?"; $params[] = $data['is_active'] ? 1 : 0;
        }
        if (!empty($data['mot_de_passe'])) {
            $fields[] = "mot_de_passe = ?";
            $params[] = password_hash($data['mot_de_passe'], PASSWORD_BCRYPT, ['cost' => 12]);
        }

        if (empty($fields)) {
            Response::error('Aucune donnée à mettre à jour');
        }

        $params[] = $id;
        $db->prepare("UPDATE users SET " . implode(', ', $fields) . " WHERE id = ?")
           ->execute($params);

        Response::success('Utilisateur mis à jour');
    }

    // DELETE /api/users/{id}
    public function destroy($id) {
        AuthMiddleware::requireRole('administrateur');
        $db = Database::getInstance()->getConnection();

        $check = $db->prepare("SELECT id FROM users WHERE id = ?");
        $check->execute([$id]);
        if (!$check->fetch()) {
            Response::error('Utilisateur introuvable', 404);
        }

        $db->prepare("UPDATE users SET is_active = 0 WHERE id = ?")->execute([$id]);
        Response::success('Utilisateur désactivé');
    }
}