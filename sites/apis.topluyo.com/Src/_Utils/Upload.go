/*
*/


var UPLOAD_PATH string = "/web/sites/cdn.topluyo.com/"

func Upload(w http.ResponseWriter, r *http.Request) {
  if r.Method != "POST" {
    AnswerResponse(w, Error(0, "file not uploaded"))
    return
  }

  // Max File Upload Limit 2 MB
  r.Body = http.MaxBytesReader(w, r.Body, 2<<20)

  type_code := r.FormValue("type")

  // 1. GÜVENLİK ÖNLEMİ: type_code için whitelist (beyaz liste) kontrolü
  allowedTypes := map[string]int64{
    "role":        10240,  // 10KB
    "badge":       20480,  // 20KB
    "crew":        10240,  // 10KB
    "profile":     40920,  // 40KB
    "banner":      120240, // ~120KB
    "group":       40920,  // 40KB
    "channel":     10240,  // 10KB
    "app/icon":    10240,  // 10KB
    "app/image":   50240,  // 50KB
    "post/static": 100240, // ~100KB
  }

  max_size, exists := allowedTypes[type_code]
  if !exists {
    AnswerResponse(w, Error(0, "invalid type"))
    return
  }

  // Parse multipart form
  err := r.ParseMultipartForm(max_size)
  if err != nil {
    AnswerResponse(w, Error(0, "file too large"))
    return
  }

  group_id := StringToInt(r.FormValue("group_id"))
  if (type_code == "role" || type_code == "crew" || type_code == "group" || type_code == "channel") {
    if group_id < 1 {
      AnswerResponse(w, Error(group_id, "group not found"))
      return
    }
  }

  file, header, err := r.FormFile("file")
  if err != nil {
    AnswerResponse(w, Error(group_id, "file upload error"))
    return
  }
  defer file.Close()

  file_format := strings.ToLower(filepath.Ext(header.Filename))
  
  // Desteklenen format kontrolü
  if file_format != ".webp" && file_format != ".svg" {
    AnswerResponse(w, Error(group_id, "file format problem"))
    return
  }

	var file_name string
  var subFolder string
  // type_code'un alt klasör oluşturmasını güvenli hale getirme
  if type_code == "profile" {
    subFolder = "profile"
    file_name = subFolder + "/" + IntegerToString( Func_User_ID(r)) + "-" + random_hex(24) + file_format
  } else if type_code == "banner" {
    subFolder = "banner"
    file_name = subFolder + "/" + IntegerToString( Func_User_ID(r)) + "-" + random_hex(24) + file_format
  } else if type_code == "app/icon" || type_code == "app/image" {
    subFolder = type_code // İçinde "/" barındırabilir ama whitelist'ten geldiği için güvenli
    file_name = subFolder + "/" + random_hex(36) + file_format
  } else {
    subFolder = type_code
    file_name = subFolder + "/" + IntegerToString(group_id) + "-" + random_hex(24) + file_format
  }

  // 2. GÜVENLİK ÖNLEMİ: savePath'in UPLOAD_PATH dışına çıkmadığını kesin olarak doğrula
  absUploadPath, err := filepath.Abs(UPLOAD_PATH)
  if err != nil {
    AnswerResponse(w, Error(group_id, "system error"))
    return
  }
  absSavePath, err := filepath.Abs(filepath.Join(absUploadPath, file_name))
  if err != nil {
    AnswerResponse(w, Error(group_id, "invalid file path"))
    return
  }
  relPath, err := filepath.Rel(absUploadPath, absSavePath)
  if err != nil || relPath == ".." || strings.HasPrefix(relPath, ".."+string(filepath.Separator)) || filepath.IsAbs(relPath) {
    AnswerResponse(w, Error(group_id, "invalid file path"))
    return
  }
  // Validate edilen mutlak yolu kullan: asagidaki tum dosya islemleri
  // (MkdirAll/Create/WriteFile) bu dogrulanmis degisken uzerinden gider.
  savePath := absSavePath

  // Hedef dizinin (alt klasörün) var olduğundan emin olun veya os.MkdirAll kullanın
  dir := filepath.Dir(savePath)
  if err := os.MkdirAll(dir, 0755); err != nil {
    AnswerResponse(w, Error(group_id, "system error"))
    return
  }

  // Dosya kaydetme işlemleri...
  if file_format == ".webp" {
    out, err := os.Create(savePath)
    if err != nil {
      AnswerResponse(w, Error(group_id, "system error"))
      return
    }
    defer out.Close()

    _, err = io.Copy(out, file)
    if err != nil {
      AnswerResponse(w, Error(group_id, "system error"))
      return
    }

  } else if file_format == ".svg" {
    data, err := io.ReadAll(file)
    if err != nil {
      AnswerResponse(w, Error(group_id, "failed to read svg"))
      return
    }

    clean := SanitizeSVG(string(data))

    err = os.WriteFile(savePath, []byte(clean), 0644)
    if err != nil {
      AnswerResponse(w, Error(group_id, "failed to save svg"))
      return
    }
  }

  file_url := "https://cdn.topluyo.com/" + file_name
  AnswerResponse(w, Success(file_url))
}
