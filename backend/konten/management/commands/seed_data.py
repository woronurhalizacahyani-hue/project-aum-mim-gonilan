import json
from pathlib import Path
from django.apps import apps
from django.core.management.base import BaseCommand
from django.db import transaction
from konten import models


class Command(BaseCommand):
    help = "Mengisi konten awal madrasah"

    @transaction.atomic
    def handle(self, *args, **options):
        data = json.loads(Path(models.__file__).with_name("data.json").read_text(encoding="utf-8"))
        for name, rows in data.items():
            model = apps.get_model("konten", name)
            for row in rows:
                key = "judul" if name == "Berita" else "nama"
                if name == "Profil":
                    lookup = {"pk": 1}
                elif name == "Pengurus":
                    lookup = {"jabatan": row["jabatan"], "periode": row["periode"]}
                else:
                    lookup = {key: row[key]}
                instance, _ = model.objects.get_or_create(**lookup, defaults=row)
                if name == "Profil" and row.get("tujuan") and (
                    not instance.tujuan or "\u00e2\u20ac" in instance.tujuan
                ):
                    instance.tujuan = row["tujuan"]
                    instance.save(update_fields=["tujuan"])
