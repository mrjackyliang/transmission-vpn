############################
#### Debian Base Rootfs ####
############################
FROM debian:trixie-20261218-slim@sha256:faa19aad47c2bab02ff384beff2e98af8a452d6a089015a639b502e123d48979 AS debian-base

ARG DEBIAN_FRONTEND="noninteractive"
