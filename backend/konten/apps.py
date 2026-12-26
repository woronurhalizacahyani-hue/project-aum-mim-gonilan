from django.apps import AppConfig
from django.contrib.auth.apps import AuthConfig as DjangoAuthConfig


class AdminAuthConfig(DjangoAuthConfig):
    verbose_name = "Akun Pengelola"


class KontenConfig(AppConfig):
    name = 'konten'
