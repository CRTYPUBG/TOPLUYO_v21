/*
SELECT 
    `app`.id, 
    `app`.name, 
    `app`.link, 
    `app`.webhook, 
    `app`.created_at, 
    `app`.description, 
    `app`.image, 
    `app`.icon, 
    `app`.app_type_id as 'app_type_id', 
    `app`.verify, 
    `app`.reason, 
    `app`.waiting_verify, 
    `app`.css, 
    `app`.price, 
    `app`.disabled, 
    `app`.hide, 
    IFNULL( AVG(`app_comment`.rate) , -1.00) as 'rate',
    `user`.id as 'publisher_id', 
    `user`.nick as 'publisher_nick', 
    `user`.image as 'publisher_image'  
FROM `app_library`
LEFT JOIN `app`
ON `app`.id = `app_library`.app_id 
LEFT JOIN `user` 
  ON `app`.user_id = `user`.id 
LEFT JOIN `app_comment`
  ON `app_comment`.app_id = `app`.id
WHERE 
  `app`.blocked = 0 AND
  `app_library`.user_id = $user_id(1)
GROUP BY `app`.id
ORDER BY `rate`, `app`.verify DESC
LIMIT $limit(10)*/
type Struct_List_Library struct {
  ID                        int         `db:"id" json:"id"`     
  Name                      string      `db:"name" json:"name"` 
  Link                      string      `db:"link" json:"link"` 
  Webhook                   string      `db:"webhook" json:"webhook"`
  CreatedAt                 string      `db:"created_at" json:"created_at"`
  Description               string      `db:"description" json:"description"`
  Image                     string      `db:"image" json:"image"`
  Icon                      string      `db:"icon" json:"icon"` 
  AppTypeID                 int         `db:"app_type_id" json:"app_type_id"`
  Verify                    int         `db:"verify" json:"verify"`
  Reason                    string      `db:"reason" json:"reason"`
  WaitingVerify             int         `db:"waiting_verify" json:"waiting_verify"`
  Css                       string      `db:"css" json:"css"`   
  Price                     int         `db:"price" json:"price"`
  Disabled                  int         `db:"disabled" json:"disabled"`
  Hide                      int         `db:"hide" json:"hide"` 
  Rate                      float32     `db:"rate" json:"rate"` 
  PublisherID               int         `db:"publisher_id" json:"publisher_id"`
  PublisherNick             string      `db:"publisher_nick" json:"publisher_nick"`
  PublisherImage            string      `db:"publisher_image" json:"publisher_image"`
}

func List_Library(user_id int, limit int, ) ([]Struct_List_Library) {
  var l []Struct_List_Library
  query := "SELECT  " +
    "    `app`.id,  " +
    "    `app`.name,  " +
    "    `app`.link,  " +
    "    `app`.webhook,  " +
    "    `app`.created_at,  " +
    "    `app`.description,  " +
    "    `app`.image,  " +
    "    `app`.icon,  " +
    "    `app`.app_type_id as 'app_type_id',  " +
    "    `app`.verify,  " +
    "    `app`.reason,  " +
    "    `app`.waiting_verify,  " +
    "    `app`.css,  " +
    "    `app`.price,  " +
    "    `app`.disabled,  " +
    "    `app`.hide,  " +
    "    IFNULL( AVG(`app_comment`.rate) , -1.00) as 'rate', " +
    "    `user`.id as 'publisher_id',  " +
    "    `user`.nick as 'publisher_nick',  " +
    "    `user`.image as 'publisher_image'   " +
    "FROM `app_library` " +
    "LEFT JOIN `app` " +
    "ON `app`.id = `app_library`.app_id  " +
    "LEFT JOIN `user`  " +
    "  ON `app`.user_id = `user`.id  " +
    "LEFT JOIN `app_comment` " +
    "  ON `app_comment`.app_id = `app`.id " +
    "WHERE  " +
    "  `app`.blocked = 0 AND " +
    "  `app_library`.user_id = ? " +
    "GROUP BY `app`.id " +
    "ORDER BY `rate`, `app`.verify DESC " +
    "LIMIT ?"
  rows, err := db.Query(query, user_id, limit, )
  defer rows.Close()
  if err != nil {
    log.Println("(List_Library) #SQL:  ", err)
    return l
  }
  for rows.Next() {
    var s Struct_List_Library
    err := rows.Scan(
      &s.ID,
      &s.Name,
      &s.Link,
      &s.Webhook,
      &s.CreatedAt,
      &s.Description,
      &s.Image,
      &s.Icon,
      &s.AppTypeID,
      &s.Verify,
      &s.Reason,
      &s.WaitingVerify,
      &s.Css,
      &s.Price,
      &s.Disabled,
      &s.Hide,
      &s.Rate,
      &s.PublisherID,
      &s.PublisherNick,
      &s.PublisherImage,
    )
    if err == nil { l = append(l, s) }
  }
  return l
}
