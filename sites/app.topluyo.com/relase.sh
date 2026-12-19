#!/bin/bash

read -p "Are you sure? (y/n): " answer
if [[ "$answer" == "y" ]]; then
  echo "Continuing..."
else
  echo "Exiting program."
  exit 1
fi

DATE=$(date +"%Y-%m-%d_%H.%M")
mv /web/sites/app.topluyo.com /web/sites/relases/$DATE
cp -a /web/sites/alfa.topluyo.com /web/sites/app.topluyo.com
systemctl restart kuruyo-sevgi-20101