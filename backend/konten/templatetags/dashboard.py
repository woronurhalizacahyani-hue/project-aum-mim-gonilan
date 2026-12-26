from django import template

from konten.models import Agenda, Berita, Layanan, Pengurus, Pesan

register = template.Library()


@register.simple_tag
def dashboard_summary():
    return {
        "berita": Berita.objects.count(),
        "agenda": Agenda.objects.count(),
        "layanan": Layanan.objects.count(),
        "pengurus": Pengurus.objects.count(),
        "pesan_belum_dibaca": Pesan.objects.filter(sudah_dibaca=False).count(),
    }


@register.simple_tag
def order_sidebar_apps(app_list):
    sidebar_apps = []
    for app in app_list:
        if app["app_label"] == "authtoken":
            continue

        sidebar_app = {**app}
        if app["app_label"] == "auth":
            sidebar_app["name"] = "Akun Pengelola"
            sidebar_app["models"] = [
                model
                for model in app["models"]
                if model["object_name"] != "Group"
            ]
        sidebar_apps.append(sidebar_app)

    return sorted(
        sidebar_apps,
        key=lambda app: (app["app_label"] != "konten", app["name"].casefold()),
    )
