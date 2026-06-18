<?php

class AuthMiddleware {

    private static $secret = 'MEF_JWT_SECRET_2025_CHANGE_MOI';

    public static function generateToken($payload) {
        $header  = rtrim(strtr(base64_encode(json_encode(['alg' => 'HS256', 'typ' => 'JWT'])), '+/', '-_'), '=');
        $payload = rtrim(strtr(base64_encode(json_encode($payload)), '+/', '-_'), '=');
        $sig     = rtrim(strtr(base64_encode(hash_hmac('sha256', "$header.$payload", self::$secret, true)), '+/', '-_'), '=');
        return "$header.$payload.$sig";
    }

    public static function verifyToken($token) {
        $parts = explode('.', $token);
        if (count($parts) !== 3) return null;

        list($header, $payload, $sig) = $parts;
        $expectedSig = rtrim(strtr(base64_encode(hash_hmac('sha256', "$header.$payload", self::$secret, true)), '+/', '-_'), '=');

        if (!hash_equals($expectedSig, $sig)) return null;

        $data = json_decode(base64_decode(strtr($payload, '-_', '+/')), true);
        if (isset($data['exp']) && $data['exp'] < time()) return null;

        return $data;
    }

    public static function authenticate() {
        $authHeader = isset($_SERVER['HTTP_AUTHORIZATION']) ? $_SERVER['HTTP_AUTHORIZATION'] : '';
        if (strpos($authHeader, 'Bearer ') !== 0) {
            Response::error('Token manquant ou invalide', 401);
        }

        $token   = substr($authHeader, 7);
        $payload = self::verifyToken($token);

        if (!$payload) {
            Response::error('Token expiré ou invalide', 401);
        }

        return $payload;
    }

    public static function requireRole() {
        $roles = func_get_args();
        $user  = self::authenticate();
        if (!in_array($user['role'], $roles)) {
            Response::error('Accès refusé : droits insuffisants', 403);
        }
        return $user;
    }
}