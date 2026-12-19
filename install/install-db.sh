#!/bin/bash

echo "[.] Database Installing"
sudo mariadb -e "CREATE DATABASE IF NOT EXISTS db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
sudo mariadb db < /web/install/db.sql

cd /complie/source/cdn
sudo bash /complie/build

cd /complie/source/static
sudo bash /complie/build