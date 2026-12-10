# https://github.com/docker/awesome-compose/blob/master/official-documentation-samples/django/README.md

FROM ghcr.io/osgeo/gdal:ubuntu-full-3.13.3

RUN apt-get update \
    && apt-get install -y python3-pip python3-venv git \
    && rm -rf /var/lib/apt/lists/*

RUN python -m venv --system-site-packages /venv
ENV PATH="/venv/bin:${PATH}"

WORKDIR /backend

COPY requirements.txt /backend/

# Install dependencies.
RUN pip install --upgrade pip \
    && pip install -r requirements.txt

# Copy project code
COPY . .

EXPOSE 8000

CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]