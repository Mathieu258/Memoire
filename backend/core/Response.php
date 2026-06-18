<?php

class Response {
    public static function json($data, $code = 200) {
        http_response_code($code);
        echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
        exit();
    }

    public static function success($message, $data = null, $code = 200) {
        self::json(['success' => true, 'message' => $message, 'data' => $data], $code);
    }

    public static function error($message, $code = 400, $errors = null) {
        self::json(['success' => false, 'message' => $message, 'errors' => $errors], $code);
    }
}