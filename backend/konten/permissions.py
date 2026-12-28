from rest_framework.permissions import BasePermission


def akses_pengurus(user):
    # Django Admin also grants read access to editors.
    edit_news = user.has_perm("konten.change_berita")
    edit_messages = user.has_perm("konten.change_pesan")
    return {
        "view_berita": edit_news or user.has_perm("konten.view_berita"),
        "add_berita": user.has_perm("konten.add_berita"),
        "change_berita": edit_news,
        "delete_berita": user.has_perm("konten.delete_berita"),
        "view_pesan": edit_messages or user.has_perm("konten.view_pesan"),
        "change_pesan": edit_messages,
    }


class PengurusAktif(BasePermission):
    message = "Akses ini khusus akun pengurus aktif."

    def has_permission(self, request, view):
        user = request.user
        return user.is_authenticated and user.is_active and user.is_staff


class IzinKonten(PengurusAktif):
    message = "Kamu belum memiliki izin untuk tindakan ini."

    def has_permission(self, request, view):
        if not super().has_permission(request, view):
            return False
        action = {
            "GET": "view", "HEAD": "view", "OPTIONS": "view",
            "POST": "add", "PUT": "change", "PATCH": "change", "DELETE": "delete",
        }.get(request.method)
        model = view.queryset.model._meta.model_name
        return akses_pengurus(request.user).get(f"{action}_{model}", False)
