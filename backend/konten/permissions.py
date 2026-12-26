from rest_framework.permissions import BasePermission


class PengurusAktif(BasePermission):
    message = "Akses ini khusus akun pengurus aktif."

    def has_permission(self, request, view):
        user = request.user
        return user.is_authenticated and user.is_active and user.is_staff
