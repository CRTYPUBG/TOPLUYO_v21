/*
SELECT 
  a.app_id as 'id',
  a.name, a.description,
  a.image, a.icon,
  a.app_type_id,
  a.link, a.webhook, a.css,
  a.request, a.request_time, a.reason
FROM app_revision a WHERE id=$id(1)*/
type Struct_Model_Revision struct {
  ID                        int         `db:"id" json:"id"`     
  Name                      string      `db:"name" json:"name"` 
  Description               string      `db:"description" json:"description"`
  Image                     string      `db:"image" json:"image"`
  Icon                      string      `db:"icon" json:"icon"` 
  AppTypeID                 int         `db:"app_type_id" json:"app_type_id"`
  Link                      string      `db:"link" json:"link"` 
  Webhook                   string      `db:"webhook" json:"webhook"`
  Css                       string      `db:"css" json:"css"`   
  Request                   int         `db:"request" json:"request"`
  RequestTime               string      `db:"request_time" json:"request_time"`
  Reason                    string      `db:"reason" json:"reason"`
}

func Model_Revision(id int, ) (*Struct_Model_Revision) {
  var s Struct_Model_Revision
  query := "SELECT  "+
"  a.app_id as 'id', "+
"  a.name, a.description, "+
"  a.image, a.icon, "+
"  a.app_type_id, "+
"  a.link, a.webhook, a.css, "+
"  a.request, a.request_time, a.reason "+
"FROM app_revision a WHERE id=? LIMIT 1"
  err := db.QueryRow(query,id, ).Scan(
    &s.ID,
    &s.Name,
    &s.Description,
    &s.Image,
    &s.Icon,
    &s.AppTypeID,
    &s.Link,
    &s.Webhook,
    &s.Css,
    &s.Request,
    &s.RequestTime,
    &s.Reason,
  )
  if err != nil {
    if ( err != sql.ErrNoRows ) { log.Println("(Model_Revision) #SQL:  ", err) }
    return nil
  }
  return &s
}
