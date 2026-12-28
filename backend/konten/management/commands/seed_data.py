import json
from pathlib import Path
from django.core.files import File
from django.apps import apps
from django.core.management.base import BaseCommand
from django.db import transaction
from konten import models
from konten.news_images import prepare_news_images


class Command(BaseCommand):
    help = "Mengisi konten awal madrasah"

    @transaction.atomic
    def handle(self, *args, **options):
        data = json.loads(Path(models.__file__).with_name("data.json").read_text(encoding="utf-8"))
        for name, rows in data.items():
            model = apps.get_model("konten", name)
            for row in rows:
                image_name = row.pop("seed_image", None)
                key = "judul" if name == "Berita" else "nama"
                if name == "Profil":
                    lookup = {"pk": 1}
                elif name == "Pengurus":
                    lookup = {"jabatan": row["jabatan"], "tingkat": row["tingkat"]}
                    if model.objects.filter(**lookup).exists():
                        continue
                    row["periode"] = model.objects.exclude(periode="").values_list("periode", flat=True).first() or row["periode"]
                elif name == "Berita":
                    lookup = {"slug": row["slug"]}
                else:
                    lookup = {key: row[key]}
                instance, _ = model.objects.get_or_create(**lookup, defaults=row)
                if image_name:
                    field = "gambar_sampul" if name == "Berita" else "gambar"
                    image = getattr(instance, field)
                    if not image or not image.storage.exists(image.name):
                        source = Path(models.__file__).parent / "seed_assets" / image_name
                        with source.open("rb") as stream:
                            setattr(instance, field, File(stream, name=image_name))
                            instance.save(update_fields=[field])
                    elif name == "Berita":
                        previews = [instance.gambar_kartu, instance.gambar_artikel]
                        if any(not preview or not preview.storage.exists(preview.name) for preview in previews):
                            prepare_news_images(instance)
                            instance.save(update_fields=["gambar_kartu", "gambar_artikel"])
                if name == "Berita":
                    changed = []
                    for field, value in row.items():
                        if getattr(instance, field) != value:
                            setattr(instance, field, value)
                            changed.append(field)
                    if changed:
                        instance.save(update_fields=changed)
                if name == "Profil" and row.get("tujuan") and (
                    not instance.tujuan or "\u00e2\u20ac" in instance.tujuan
                ):
                    instance.tujuan = row["tujuan"]
                    instance.save(update_fields=["tujuan"])
                if name == "Profil":
                    if getattr(instance, "tentang") != row.get("tentang", ""):
                        instance.tentang = row.get("tentang", "")
                        instance.save(update_fields=["tentang"])
                    if getattr(instance, "jam_layanan") != row.get("jam_layanan", ""):
                        instance.jam_layanan = row.get("jam_layanan", "")
                        instance.save(update_fields=["jam_layanan"])
                    stat_fields = [
                        "angka_1_label", "angka_1_nilai",
                        "angka_2_label", "angka_2_nilai",
                        "angka_3_label", "angka_3_nilai",
                    ]
                    if getattr(instance, "sejarah") != row.get("sejarah", ""):
                        instance.sejarah = row.get("sejarah", "")
                        instance.save(update_fields=["sejarah"])
                    changed = []
                    for field in stat_fields:
                        if field in row and getattr(instance, field) != row[field]:
                            setattr(instance, field, row[field])
                            changed.append(field)
                    if changed:
                        instance.save(update_fields=changed)
