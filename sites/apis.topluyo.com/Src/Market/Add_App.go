/*
SELECT `user_id`,`app_type_id`,`nick`,`name`,`description`,`image`,`icon`,`link`,`webhook`,`css`,`price` FROM `app`*/
type Struct_Get_App struct {
  ID                        int         `db:"name" json:"id"`   
  UserID                    int         `db:"user_id" json:"user_id"`
  AppTypeID                 int         `db:"app_type_id" json:"app_type_id"`
  Nick                      string      `db:"nick" json:"nick"` 
  Name                      string      `db:"name" json:"name"` 
  Description               string      `db:"description" json:"description"`
  Image                     string      `db:"image" json:"image"`
  Icon                      string      `db:"icon" json:"icon"` 
  Link                      string      `db:"link" json:"link"` 
  Webhook                   string      `db:"webhook" json:"webhook"`
  Css                       string      `db:"css" json:"css"`   
  Price                     int         `db:"price" json:"price"`
}

func Add_App(UserID int, AppTypeID int, Nick string, Name string, Description string, Image string, Icon string, Link string, Webhook string, Css string, Price int, ) int {
  res,err := db.Exec("INSERT INTO `app` (`user_id`,`app_type_id`,`nick`,`name`,`description`,`image`,`icon`,`link`,`webhook`,`css`,`price`) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
    UserID, AppTypeID, Nick, Name, Description, Image, Icon, Link, Webhook, Css, Price,)

  if(err!=nil){
    log.Println("(Add_App) #SQL:  ", err)
    return 0
  }
  _id,err := res.LastInsertId()
  if(err!=nil){ _id=0 }
  return int(_id)
}

func Set_App(id int,UserID int, AppTypeID int, Nick string, Name string, Description string, Image string, Icon string, Link string, Webhook string, Css string, Price int, ) int {
  res,err := db.Exec("UPDATE `app` SET `user_id` = ?,`app_type_id` = ?,`nick` = ?,`name` = ?,`description` = ?,`image` = ?,`icon` = ?,`link` = ?,`webhook` = ?,`css` = ?,`price` = ? WHERE `id`=?",
    UserID, AppTypeID, Nick, Name, Description, Image, Icon, Link, Webhook, Css, Price,  id)

  if(err!=nil){
    log.Println("(Add_App) #SQL:  ", err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Delete_App(id int) int {
  res,err := db.Exec("DELETE FROM `app` WHERE `id`=?",id)
  if(err!=nil){
    log.Println("(Add_App) #SQL:  ", err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Get_App(id int) *Struct_Get_App {
  var s Struct_Get_App
  query := "SELECT `user_id`,`app_type_id`,`nick`,`name`,`description`,`image`,`icon`,`link`,`webhook`,`css`,`price` FROM `app` WHERE `id`=? LIMIT 1"
  err := db.QueryRow(query, id).Scan(
    &s.UserID,
    &s.AppTypeID,
    &s.Nick,
    &s.Name,
    &s.Description,
    &s.Image,
    &s.Icon,
    &s.Link,
    &s.Webhook,
    &s.Css,
    &s.Price,
  )
  if(err!=nil){
    log.Println("(Add_App) #SQL:  ", err)
    return nil
  }
  s.ID = id
  return &s
}
