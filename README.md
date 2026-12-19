# TOPLUYO_v210
Topluyo 2. Sene, 1 sunuculu hizmet veren, 0. sürümü

## INSTALL:
Linux Ubunut 24.X
```
curl -fsSL https://kodluyo.github.io/complie/download.sh | sh;
sudo /complie/servers/manager/install;
sudo /complie/servers/manager/start;

curl -fsSL "https://github.com/kodluyo/TOPLUYO_210/archive/refs/heads/master.zip" -o /tmp/web.zip
sudo unzip -oq /tmp/web.zip -d /tmp/web_tmp
sudo cp -rf /tmp/web_tmp/*/. /web/
sudo rm -rf /tmp/web.zip /tmp/web_tmp


sudo bash /web/install/install-db.sh
sudo bash /web/install/install-services.sh
```