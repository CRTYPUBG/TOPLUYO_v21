function Lang(text){
  if(Lang.current[text]!=null) return Lang.current[text]
  return "{"+text+"}"
}
Lang.tr = {
  "guest":"Misafir",
  "everyone":"Herkes"
}
Lang.current = Lang.tr