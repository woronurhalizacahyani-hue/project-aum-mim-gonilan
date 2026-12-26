#!/bin/sh
set -eu
if [ -z "${SECRET_KEY:-}" ]; then
    if [ "${LOCAL_COMPOSE:-}" != "1" ]; then
        echo 'Isi SECRET_KEY di environment.' >&2
        exit 1
    fi
    if [ ! -s /state/django-key ]; then
        umask 077
        python -c 'import secrets; print(secrets.token_urlsafe(64))' > /state/django-key
    fi
    export SECRET_KEY="$(cat /state/django-key)"
fi
python manage.py migrate --noinput
if [ "${LOCAL_COMPOSE:-}" = "1" ] && [ ! -f /state/seed-v2 ]; then
    python manage.py seed_data
    touch /state/seed-v2
fi
exec gunicorn config.wsgi:application --bind "0.0.0.0:${PORT:-8000}"
