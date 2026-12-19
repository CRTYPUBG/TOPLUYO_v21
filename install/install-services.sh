#!/bin/bash


echo "[.] Compiling Rendex"
cd /web/sites/app.topluyo.com/
sudo bash build.sh

echo "[.] Compiling app.topluyo.com 3001"
cd /web/sites/app.topluyo.com/backend
sudo /complie/build 
manage create name=app.topluyo.com dir=/web/sites/app.topluyo.com/backend cmd=/app/web/app.topluyo.com port=3001

echo "[.] Compiling apis.topluyo.com : 3011"
cd /web/sites/apis.topluyo.com/Build
sudo /complie/build 
manage create name=apis.topluyo.com dir=/web/sites/apis.topluyo.com/Build cmd=/app/web/apis.topluyo.com port=3011

echo "[.] Compiling online.topluyo.com : 3021"
cd /web/sites/online.topluyo.com/
sudo /complie/build 
manage create name=online.topluyo.com dir=/web/sites/online.topluyo.com cmd=/app/web/online.topluyo.com port=3021

echo "[.] Compiling access.topluyo.com : 3031"
cd /web/sites/access.topluyo.com/
sudo /complie/build
manage create name=access.topluyo.com dir=/web/sites/access.topluyo.com cmd=/app/web/access.topluyo.com port=3031 

echo "[.] Compiling direct.topluyo.com : 3041"
cd /web/sites/direct.topluyo.com/
sudo /complie/build
manage create name=direct.topluyo.com dir=/web/sites/direct.topluyo.com cmd=/app/web/direct.topluyo.com port=3041 

echo "[.] Compiling cable.topluyo.com : 3051"
cd /web/sites/cable.topluyo.com/
sudo /complie/build
manage create name=cable.topluyo.com dir=/web/sites/cable.topluyo.com cmd=/app/web/cable.topluyo.com  port=3051 base='/!cable'


# cd /complie/source/kapak
# sudo /complie/build
# /app/complie/kapak port=80 router=/web/install/router.json

echo "[.] Compiling cdn.topluyo.com : 4001"
mkdir -p /app/.storage/cdn.topluyo.com
manage create name=cdn.topluyo.com dir=/app/.storage/cdn.topluyo.com cmd=/app/complie/cdn port=0.0.0.0:4001 path=/app/.storage/cdn.topluyo.com/ base='/!cdn'

echo "[.] Compiling pro.topluyo.com : 4003"
manage create name=pro.topluyo.com dir=/web/sites/pro.topluyo.com/ cmd=/app/complie/static port=0.0.0.0:4003 path=/web/sites/pro.topluyo.com/ base='/!pro'

cd /complie/source/baraj
sudo /complie/build
/app/complie/baraj port=80 router=/web/install/router.json