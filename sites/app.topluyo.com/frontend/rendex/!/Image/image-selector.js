documenter.when("img[image-selector][src='']",function(){
  this.src='data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iMjRweCIgdmlld0JveD0iMCAtOTYwIDk2MCA5NjAiIHdpZHRoPSIyNHB4IiBmaWxsPSIjODg4Ij48cGF0aCBkPSJNNDgwLTI2MHE3NSAwIDEyNy41LTUyLjVUNjYwLTQ0MHEwLTc1LTUyLjUtMTI3LjVUNDgwLTYyMHEtNzUgMC0xMjcuNSA1Mi41VDMwMC00NDBxMCA3NSA1Mi41IDEyNy41VDQ4MC0yNjBabTAtODBxLTQyIDAtNzEtMjl0LTI5LTcxcTAtNDIgMjktNzF0NzEtMjlxNDIgMCA3MSAyOXQyOSA3MXEwIDQyLTI5IDcxdC03MSAyOVpNMTYwLTEyMHEtMzMgMC01Ni41LTIzLjVUODAtMjAwdi00ODBxMC0zMyAyMy41LTU2LjVUMTYwLTc2MGgxMjZsNzQtODBoMjQwbDc0IDgwaDEyNnEzMyAwIDU2LjUgMjMuNVQ4ODAtNjgwdjQ4MHEwIDMzLTIzLjUgNTYuNVQ4MDAtMTIwSDE2MFptMC04MGg2NDB2LTQ4MEg2MzhsLTczLTgwSDM5NWwtNzMgODBIMTYwdjQ4MFptMzIwLTI0MFoiLz48L3N2Zz4='
})

documenter.on("click","[image-selector]",function(){
  let el = this
  let type = el.attr("image-selector")
  let size = type.split(",")[1]
  let max = type.split(",")[2]
  type = type.split(",")[0]

  function upload(base64){
    if( base64.length/1024 > max ){
      el.parent.classList.remove("loading")
      return documenter.alert.error(Lang("file size great than $0kb",max))
    }
    //this.src = e
    Components.Image.fetch({group_id:Route.group_id,type:type}, Components.Image.base64ToBlob(base64) ).then(e=>{
      el.parent.classList.remove("loading")
      if(e.status=="success"){
        el.next.value = e.data
        let preview = (type == "banner")
          ? Components.CdnUrl(e.data, {w:960,h:339,q:80})
          : Components.CdnUrl(e.data, {w:parseInt(size, 10) || 128,h:parseInt(size, 10) || 128,q:80})
        el.src  = preview
      }else{
        documenter.alert.error(Lang(e.message))
      }
    })
  }

  documenter.readImage().then(src=>{
    el.parent.classList.add("loading")

    if(type == "banner"){
      // Banner: 17:6 oranina getir; oran uymuyorsa kullanici onayi ile kirp
      Components.Image.bannerCrop(src, 1360, 480, max).then(result=>{
        el.parent.classList.remove("loading")
        if(result.correct){
          upload(result.data)
        }else{
          Components.Question({
            title: "Afişi kırp",
            text: '<div flex-y gap style="max-width:26em;"><img src="'+result.data+'" style="width:100%;border-radius:.5em;"/><div muted style="font-size:.85em;">Yüklediğin görsel 17:6 oranına uymuyor. Onaylarsan kırpılıp 1360×480 olarak yüklenecek.</div></div>',
            button: "Onayla"
          }, function(){
            Components.Question.hide()
            el.parent.classList.add("loading")
            upload(result.data)
          })
        }
      }).catch(error=>{
        el.parent.classList.remove("loading")
        if(error && error.message == "min-size"){
          documenter.alert.error("Afiş için en az 680×240 piksel görsel seç")
        }
      })
    }else{
      Components.Image.resizeBase64Image(src,size).then(e=>{
        el.parent.classList.remove("loading")
        upload(e)
      })
    }
  })
})


Components.Image = {}

// Banner gorselini 17:6 oranina getirir (1360x480).
// Oran zaten uygunsa correct=true doner (dogrudan yuklenebilir).
// maxKb verilirse kaliteyi otomatik dusurerek limitin altina inmeye calisir.
Components.Image.bannerCrop = function(base64, targetWidth, targetHeight, maxKb) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      if (img.width < 680 || img.height < 240) {
        reject(new Error("min-size"));
        return;
      }
      const ratio = targetWidth / targetHeight;
      const imgRatio = img.width / img.height;
      const correct = Math.abs(imgRatio - ratio) / ratio < 0.02;

      let sw = img.width;
      let sh = img.height;
      if (sw / sh > ratio) {
        sw = Math.round(sh * ratio);
      } else {
        sh = Math.round(sw / ratio);
      }
      const sx = Math.round((img.width - sw) / 2);
      const sy = Math.round((img.height - sh) / 2);

      const canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      canvas.getContext("2d").drawImage(img, sx, sy, sw, sh, 0, 0, targetWidth, targetHeight);

      const qualities = [0.85, 0.7, 0.55, 0.4];
      let out = canvas.toDataURL("image/webp", qualities[0]);
      for (let i = 1; maxKb && out.length / 1024 > maxKb && i < qualities.length; i++) {
        out = canvas.toDataURL("image/webp", qualities[i]);
      }
      resolve({ data: out, correct: correct });
    };
    img.onerror = reject;
    img.src = base64;
  });
}

Components.Image.resizeBase64Image = function(base64, maxSize) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;

      // Keep aspect ratio
      if (width > height) {
        if (width > maxSize) {
          height *= maxSize / width;
          width = maxSize;
        }
      } else {
        if (height > maxSize) {
          width *= maxSize / height;
          height = maxSize;
        }
      }

      // Draw to canvas
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);

      // Return base64
      resolve(canvas.toDataURL("image/webp", 0.85));
    };
    img.onerror = reject;
    img.src = base64;
  });
}

Components.Image.base64ToBlob = function(base64, contentType = "image/webp") {
  const byteString = atob(base64.split(",")[1]);
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  return new Blob([ab], { type: contentType });
}


Components.Image.fetch = function(data,blob) {
  const formData = new FormData();
  formData.append("file", blob, "file.webp");
  for(let key in data){
    formData.append(key,data[key])
  }

  return fetch(API_END_POINT+"!upload", {
    method: "POST",
    headers: {
      'Authorization': 'Bearer ' + Cookie.get("auth_session")
    },
    body: formData,
  }).then(e=>e.json())
}