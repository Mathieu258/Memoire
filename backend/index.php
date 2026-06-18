<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/core/Response.php';
require_once __DIR__ . '/core/Router.php';
require_once __DIR__ . '/middleware/AuthMiddleware.php';
require_once __DIR__ . '/controllers/AuthController.php';
require_once __DIR__ . '/controllers/UserController.php';
require_once __DIR__ . '/controllers/DemandeController.php';
require_once __DIR__ . '/controllers/StageController.php';
require_once __DIR__ . '/controllers/StatController.php';

$router = new Router();

// ── AUTH ──────────────────────────────────────────
$router->post('/api/auth/login',    [AuthController::class, 'login']);
$router->post('/api/auth/register', [AuthController::class, 'register']);
$router->get('/api/auth/me',        [AuthController::class, 'me']);
$router->post('/api/auth/register-stagiaire', [AuthController::class, 'registerStagiaire']);
// ── USERS ─────────────────────────────────────────
$router->get('/api/users',          [UserController::class, 'index']);
$router->post('/api/users',         [UserController::class, 'store']);
$router->put('/api/users/{id}',     [UserController::class, 'update']);
$router->delete('/api/users/{id}',  [UserController::class, 'destroy']);
$router->get('/api/users/{id}', [UserController::class, 'show']);
// ── DEMANDES ──────────────────────────────────────
$router->get('/api/demandes',               [DemandeController::class, 'index']);
$router->post('/api/demandes',              [DemandeController::class, 'store']);
$router->get('/api/demandes/{id}',          [DemandeController::class, 'show']);
$router->put('/api/demandes/{id}/statut',   [DemandeController::class, 'updateStatut']);

// ── STAGES ────────────────────────────────────────
$router->get('/api/stages',                     [StageController::class, 'index']);
$router->get('/api/stages/{id}',                [StageController::class, 'show']);
$router->put('/api/stages/{id}/encadreur',      [StageController::class, 'assignerEncadreur']);
$router->put('/api/stages/{id}/evaluation',     [StageController::class, 'evaluer']);
$router->put('/api/stages/{id}/terminer',       [StageController::class, 'terminer']);

// ── STAGIAIRES ────────────────────────────────────────────────────
require_once __DIR__ . '/controllers/StagiaireController.php';

$router->get('/api/stagiaires',     [StagiaireController::class, 'index']);
$router->get('/api/stagiaires/me',  [StagiaireController::class, 'me']);
$router->put('/api/stagiaires/me',  [StagiaireController::class, 'update']);
$router->get('/api/stagiaires/{id}',[StagiaireController::class, 'show']);

// ── STATS ─────────────────────────────────────────
$router->get('/api/stats/dashboard', [StatController::class, 'dashboard']);

// ── DIRECTIONS ────────────────────────────────────
$router->get('/api/directions', function() {
    $db   = Database::getInstance()->getConnection();
    $stmt = $db->query("SELECT * FROM directions ORDER BY nom");
    Response::json($stmt->fetchAll(PDO::FETCH_ASSOC));
});

$router->dispatch();