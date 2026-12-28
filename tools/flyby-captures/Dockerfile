# Bench only: simulated customer network around a fresh Flyby probe. Never shipped.
FROM alpine:3.23
RUN apk add --no-cache bind bind-tools unbound dnsmasq python3
COPY network.py /network.py
ENTRYPOINT ["python3", "/network.py"]
