"""Servidor local simples para a home integrada do AppLivre.

Uso: python landing/servidor-local.py [porta]
- Serve os arquivos da raiz do repositório.
- /catalogo leva para a seção de catálogo da home.
- /kit e /usos entregam catalogo/index.html (o catálogo interativo).
- Não usar em produção: é só para ver a página no seu computador.
"""
import http.server
import os
import socketserver
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
SPA_ROUTES = {'/kit', '/kit/', '/usos', '/usos/'}


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def do_GET(self):
        path = self.path.split('?', 1)[0]
        if path in ('/catalogo', '/catalogo/'):
            self.send_response(302)
            self.send_header('Location', '/#catalogo')
            self.end_headers()
            return
        if path in ('/temas', '/temas/'):
            self.send_response(302)
            self.send_header('Location', '/criacao/#temas')
            self.end_headers()
            return
        if path in SPA_ROUTES:
            self.path = '/catalogo/index.html'
        return super().do_GET()

    def log_message(self, fmt, *args):
        pass


if __name__ == '__main__':
    with socketserver.TCPServer(('127.0.0.1', PORT), Handler) as httpd:
        print(f'AppLivre local em http://localhost:{PORT} (Ctrl+C para parar)')
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass

