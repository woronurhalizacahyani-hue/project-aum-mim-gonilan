from io import BytesIO
from uuid import uuid4

from django.core.files.base import ContentFile
from PIL import Image, ImageOps


def prepare_news_images(article):
    cover = article.gambar_sampul
    if not cover:
        article.gambar_artikel = ""
        article.gambar_kartu = ""
        return

    with cover.open("rb") as source, Image.open(source) as image:
        image.draft("RGB", (1440, 1440))
        preview = ImageOps.exif_transpose(image)
        basename = uuid4().hex
        for field, size in [(article.gambar_artikel, 1440), (article.gambar_kartu, 640)]:
            preview.thumbnail((size, size), Image.Resampling.LANCZOS)
            output = BytesIO()
            preview.save(output, "WEBP", quality=82)
            field.save(f"{basename}-{size}.webp", ContentFile(output.getvalue()), save=False)
