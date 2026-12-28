from django import template

from konten.models import Agenda, Berita, Layanan, Pengurus, Pesan

register = template.Library()


@register.simple_tag
def dashboard_summary(app_list):
    models = {
        model["object_name"]: model["admin_url"]
        for app in app_list if app["app_label"] == "konten"
        for model in app["models"] if model.get("admin_url")
    }
    cards = [
        (Berita, "news", "Berita tersimpan", "Kelola berita"),
        (Agenda, "agenda", "Agenda", "Kelola agenda"),
        (Layanan, "services", "Layanan", "Kelola layanan"),
        (Pengurus, "staff", "Pengurus", "Kelola pengurus"),
        (Pesan, "messages", "Pesan belum dibaca", "Lihat pesan masuk"),
    ]
    summary = []
    for model, style, label, action in cards:
        url = models.get(model._meta.object_name)
        if not url:
            continue
        objects = model.objects.filter(sudah_dibaca=False) if model is Pesan else model.objects.all()
        summary.append({
            "url": url, "style": style, "label": label, "action": action, "count": objects.count(),
        })
    return summary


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

    # Personal account actions are available even without user management permissions.
    if not any(app["app_label"] == "auth" for app in sidebar_apps):
        sidebar_apps.append({"app_label": "auth", "name": "Akun Pengelola", "models": []})

    return sorted(
        sidebar_apps,
        key=lambda app: (app["app_label"] != "konten", app["name"].casefold()),
    )
