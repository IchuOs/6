FROM python:3.13-slim
RUN useradd --create-home --uid 1000 ichu && mkdir /data && chown ichu /data
WORKDIR /ichuos
# The AI helper, and the listener for reading aloud, which works without the internet
RUN pip install --no-cache-dir --quiet --root-user-action=ignore anthropic==2.20.0 pocketsphinx==5.1.1
COPY ichuos.py claude_apps.py market.py moved.py receive.py helper.py phone.py phone.html hear.py ./
COPY web web
COPY starter starter
USER ichu
ENV ICHUOS_DATA=/data ICHUOS_HOST=0.0.0.0 PYTHONUNBUFFERED=1
EXPOSE 4780 4791
VOLUME /data
HEALTHCHECK --interval=10s --timeout=3s --start-interval=1s --start-period=15s CMD python -c "import urllib.request as u; u.urlopen('http://127.0.0.1:4780/api/health')"
CMD ["python", "ichuos.py"]
