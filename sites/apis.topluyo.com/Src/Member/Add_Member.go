/*
SELECT `group_id`,`user_id`,`role_ids`,`crew_ids` FROM `member`*/
type Struct_Get_Member struct {
  ID                        int         `db:"name" json:"id"`   
  GroupID                   int         `db:"group_id" json:"group_id"`
  UserID                    int         `db:"user_id" json:"user_id"`
  RoleIDS                   string      `db:"role_ids" json:"role_ids"`
  CrewIDS                   string      `db:"crew_ids" json:"crew_ids"`
}

func Add_Member(GroupID int, UserID int, RoleIDS string, CrewIDS string, ) int {
  res,err := db.Exec("INSERT INTO `member` (`group_id`,`user_id`,`role_ids`,`crew_ids`) VALUES (?,?,?,?)",
    GroupID, UserID, RoleIDS, CrewIDS,)

  if(err!=nil){
    log.Println("(Add_Member) #SQL:  ", err)
    return 0
  }
  _id,err := res.LastInsertId()
  if(err!=nil){ _id=0 }
  return int(_id)
}

func Set_Member(id int,GroupID int, UserID int, RoleIDS string, CrewIDS string, ) int {
  res,err := db.Exec("UPDATE `member` SET `group_id` = ?,`user_id` = ?,`role_ids` = ?,`crew_ids` = ? WHERE `id`=?",
    GroupID, UserID, RoleIDS, CrewIDS,  id)

  if(err!=nil){
    log.Println("(Add_Member) #SQL:  ", err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Delete_Member(id int) int {
  res,err := db.Exec("DELETE FROM `member` WHERE `id`=?",id)
  if(err!=nil){
    log.Println("(Add_Member) #SQL:  ", err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Get_Member(id int) *Struct_Get_Member {
  var s Struct_Get_Member
  query := "SELECT `group_id`,`user_id`,`role_ids`,`crew_ids` FROM `member` WHERE `id`=? LIMIT 1"
  err := db.QueryRow(query, id).Scan(
    &s.GroupID,
    &s.UserID,
    &s.RoleIDS,
    &s.CrewIDS,
  )
  if(err!=nil){
    log.Println("(Add_Member) #SQL:  ", err)
    return nil
  }
  s.ID = id
  return &s
}
