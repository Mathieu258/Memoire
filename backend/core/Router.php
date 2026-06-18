<?php

class Router {
    private $routes = [];

    public function get($path, $handler) {
        $this->routes[] = ['GET', $path, $handler];
    }

    public function post($path, $handler) {
        $this->routes[] = ['POST', $path, $handler];
    }

    public function put($path, $handler) {
        $this->routes[] = ['PUT', $path, $handler];
    }

    public function delete($path, $handler) {
        $this->routes[] = ['DELETE', $path, $handler];
    }

    public function dispatch() {
    $method = $_SERVER['REQUEST_METHOD'];
    
    // Récupérer l'URI et enlever le préfixe du dossier
    $uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    $base = '/mef-stages/backend';
    if (strpos($uri, $base) === 0) {
        $uri = substr($uri, strlen($base));
    }
    if (empty($uri)) $uri = '/';

    foreach ($this->routes as $route) {
        $routeMethod = $route[0];
        $routePath   = $route[1];
        $handler     = $route[2];

        if ($routeMethod !== $method) continue;

        $pattern = preg_replace('/\{[a-z]+\}/', '([^/]+)', $routePath);
        $pattern = '#^' . $pattern . '$#';

        if (preg_match($pattern, $uri, $matches)) {
            array_shift($matches);

            if (is_array($handler)) {
                $class      = $handler[0];
                $methodName = $handler[1];
                $obj = new $class();
                call_user_func_array([$obj, $methodName], $matches);
            } else {
                call_user_func_array($handler, $matches);
            }
            return;
        }
    }

    Response::error('Route non trouvée', 404);
}
}