import os
import tempfile
import unittest
from unittest import mock

import gerador_treino as g


class PlanoTest(unittest.TestCase):
    def test_cinco_dias_para_todas_as_combinacoes(self):
        for o in g.OBJETIVOS:
            for n in g.NIVEIS:
                plano = g.gerar_plano(o, n)
                self.assertEqual([d for d, _, _ in plano], g.DIAS)
                for _, _, itens in plano:
                    self.assertTrue(itens)

    def test_definicao_tem_cardio_e_massa_nao(self):
        txt_d = g.formatar("definicao", "iniciante", g.gerar_plano("definicao", "iniciante"))
        txt_m = g.formatar("massa", "iniciante", g.gerar_plano("massa", "iniciante"))
        self.assertIn("Cardio", txt_d)
        self.assertNotIn("Cardio", txt_m)

    def test_videos_apontam_para_canal(self):
        for _, _, itens in g.gerar_plano("massa", "avancado"):
            for i in itens:
                self.assertTrue(i["video"].startswith("https://www.youtube.com/@renatocariani/search?query="))


class LoginTest(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        p = g.Path(self.dir.name) / "u.json"
        patcher = mock.patch.object(g, "ARQUIVO_USUARIOS", p)
        patcher.start()
        self.addCleanup(patcher.stop)
        self.addCleanup(self.dir.cleanup)

    def criar(self, usuario="joao", senha="senha1234"):
        with mock.patch("builtins.input", return_value=usuario), \
             mock.patch("getpass.getpass", return_value=senha):
            return g.criar_conta()

    def test_senha_nao_fica_em_texto_puro(self):
        self.criar()
        self.assertNotIn("senha1234", g.ARQUIVO_USUARIOS.read_text())
        self.assertEqual(os.stat(g.ARQUIVO_USUARIOS).st_mode & 0o777, 0o600)

    def test_login_correto_e_incorreto(self):
        self.criar()
        with mock.patch("builtins.input", return_value="JOAO"), mock.patch("getpass.getpass", return_value="senha1234"):
            self.assertEqual(g.entrar(), "joao")
        with mock.patch("builtins.input", return_value="joao"), mock.patch("getpass.getpass", return_value="errada123"):
            self.assertIsNone(g.entrar())
        with mock.patch("builtins.input", return_value="naoexiste"), mock.patch("getpass.getpass", return_value="senha1234"):
            self.assertIsNone(g.entrar())


if __name__ == "__main__":
    unittest.main()
