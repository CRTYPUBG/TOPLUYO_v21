#!/bin/bash

/complie/php frontend/rendex.php; 
cp /web/sites/app.topluyo.com/frontend/build/views.go /web/sites/app.topluyo.com/backend/rendex/views.go;
cp /web/sites/app.topluyo.com/frontend/build/_documenter.js /web/sites/app.topluyo.com/backend/public/_documenter.js;
cp /web/sites/app.topluyo.com/frontend/build/_scripts.js /web/sites/app.topluyo.com/backend/public/_scripts.js;
cp /web/sites/app.topluyo.com/frontend/build/_styles.css /web/sites/app.topluyo.com/backend/public/_styles.css;
cp /web/sites/app.topluyo.com/frontend/build/_views.js /web/sites/app.topluyo.com/backend/public/_views.js;
cp /web/sites/app.topluyo.com/frontend/build/_views.js /web/sites/app.topluyo.com/backend/public/_views.js;


# sudo manage kill=3001
# cd /web/sites/app.topluyo.com/backend
# sudo /complie/build run port=3001