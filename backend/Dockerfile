FROM ghcr.io/astral-sh/uv:0.12.23 AS uv
FROM python:3.14-slim
COPY --from=uv /uv /usr/local/bin/uv
WORKDIR /app
COPY pyproject.toml uv.lock ./
RUN uv sync --locked --no-dev
COPY . .
ENV PATH="/app/.venv/bin:$PATH" PYTHONUNBUFFERED=1
RUN SECRET_KEY=collectstatic-build python manage.py collectstatic --noinput \
    && useradd --create-home app \
    && mkdir -p media /state \
    && chown app:app media /state
USER app
CMD ["sh", "start.sh"]
