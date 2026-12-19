# phalanxd - L7 DDoS koruma / reverse proxy
FROM golang:1.22-alpine AS build
WORKDIR /src
COPY go.mod ./
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/phalanxd ./cmd/phalanxd

FROM alpine:3.20
RUN adduser -D -H -u 10001 phalanx
COPY --from=build /out/phalanxd /usr/local/bin/phalanxd
COPY config.yaml /etc/phalanx/config.yaml
USER phalanx
EXPOSE 8079 9099
ENTRYPOINT ["phalanxd", "-config", "/etc/phalanx/config.yaml"]
