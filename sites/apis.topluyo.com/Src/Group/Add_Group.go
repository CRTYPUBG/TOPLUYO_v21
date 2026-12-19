/*
SELECT `name`,`nick`,`description`,`owner_id`,`home` FROM `group`*/
type Struct_Get_Group struct {
  ID                        int         `db:"name" json:"id"`   
  Name                      string      `db:"name" json:"name"` 
  Nick                      string      `db:"nick" json:"nick"` 
  Description               string      `db:"description" json:"description"`
  OwnerID                   int         `db:"owner_id" json:"owner_id"`
  Home                      string      `db:"home" json:"home"` 
}

func Add_Group(Name string, Nick string, Description string, OwnerID int, Home string, ) int {
  res,err := db.Exec("INSERT INTO `group` (`name`,`nick`,`description`,`owner_id`,`home`) VALUES (?,?,?,?,?)",
    Name, Nick, Description, OwnerID, Home)

  if(err!=nil){
    log.Println(err)
    return 0
  }
  _id,err := res.LastInsertId()
  if(err!=nil){ _id=0 }
  return int(_id)
}

func Set_Group(id int,Name string, Nick string, Description string, OwnerID int, Home string, ) int {
  res,err := db.Exec("UPDATE `group` SET `name` = ?,`nick` = ?,`description` = ?,`owner_id` = ?,`home` = ? WHERE `id`=?",
    Name, Nick, Description, OwnerID, Home, id)

  if(err!=nil){
    log.Println(err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Delete_Group(id int) int {
  res,err := db.Exec("DELETE FROM `group` WHERE `id`=?",id)
  if(err!=nil){
    log.Println(err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Get_Group(id int) *Struct_Get_Group {
  var s Struct_Get_Group
  query := "SELECT `id`, `name`,`nick`,`description`,`owner_id`,`home` FROM `group`WHERE `id`=? LIMIT 1"
  err := db.QueryRow(query, id).Scan(
    &s.ID,
    &s.Name,
    &s.Nick,
    &s.Description,
    &s.OwnerID,
    &s.Home,
  )
  if(err!=nil){
    log.Println(err)
    return nil
  }
  return &s
}
