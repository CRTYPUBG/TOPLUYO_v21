/*
SELECT * FROM `group_joinlist`*/
type Struct_Get_GroupJoinlist struct {
  ID                        int         `db:"name" json:"id"`   
  GroupID                   int         `db:"group_id" json:"group_id"`
  UserID                    int         `db:"user_id" json:"user_id"`
}

func Add_Group_JoinList(GroupID int, UserID int, ) int {
  res,err := db.Exec("INSERT INTO `group_joinlist` (`group_id`,`user_id`) VALUES (?,?)",
    GroupID, UserID,)

  if(err!=nil){
    log.Println("(Add_Group_JoinList) #SQL:  ", err)
    return 0
  }
  _id,err := res.LastInsertId()
  if(err!=nil){ _id=0 }
  return int(_id)
}

func Set_Group_JoinList(id int,GroupID int, UserID int, ) int {
  res,err := db.Exec("UPDATE `group_joinlist` SET `group_id` = ?,`user_id` = ? WHERE `id`=?",
    GroupID, UserID,  id)

  if(err!=nil){
    log.Println("(Add_Group_JoinList) #SQL:  ", err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Delete_Group_JoinList(id int) int {
  res,err := db.Exec("DELETE FROM `group_joinlist` WHERE `id`=?",id)
  if(err!=nil){
    log.Println("(Add_Group_JoinList) #SQL:  ", err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Get_Group_JoinList(id int) *Struct_Get_GroupJoinlist {
  var s Struct_Get_GroupJoinlist
  query := "SELECT * FROM `group_joinlist` WHERE `id`=? LIMIT 1"
  err := db.QueryRow(query, id).Scan(
    &s.ID,
    &s.GroupID,
    &s.UserID,
  )
  if(err!=nil){
    log.Println("(Add_Group_JoinList) #SQL:  ", err)
    return nil
  }
  s.ID = id
  return &s
}
