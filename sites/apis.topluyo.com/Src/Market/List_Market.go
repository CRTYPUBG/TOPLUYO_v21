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
    `user`.image as 'publisher_image',
    (SELECT COUNT(*) FROM `channel` WHERE `data`=`app`.id) as 'install_count'
FROM `app` 
LEFT JOIN `user` 
  ON `app`.user_id = `user`.id 
LEFT JOIN `app_comment`
  ON `app_comment`.app_id = `app`.id
WHERE 
  `app`.blocked = 0 AND
  ( $app_hide(-1)=-1 OR $app_hide(1)=`app`.hide) AND
  ( $app_id(0)=0 OR  $app_id(0)=`app`.id ) AND
  ( $app_types("")="" OR FIND_IN_SET(`app`.app_type_id, $app_types("") ) ) AND
  ( $market_id(1)=0 OR $market_id(1)=`app`.user_id) AND
  ( $verified(1)=-1 OR $verified(1)=`app`.verify) AND
  ( $search("")="" OR app.name LIKE CONCAT("%", $search("") ,"%") )
GROUP BY `app`.id
ORDER BY `rate`, `app`.verify DESC
LIMIT $limit(10)*/
type Struct_List_Market struct {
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
  InstallCount              int         `db:"install_count" json:"install_count"`
}

func List_Market(app_hide int, app_id int, app_types string, market_id int, verified int, search string, limit int, ) ([]Struct_List_Market) {
  var l []Struct_List_Market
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
    "    `user`.image as 'publisher_image', " +
    "    (SELECT COUNT(*) FROM `channel` WHERE `data`=`app`.id) as 'install_count' " +
    "FROM `app`  " +
    "LEFT JOIN `user`  " +
    "  ON `app`.user_id = `user`.id  " +
    "LEFT JOIN `app_comment` " +
    "  ON `app_comment`.app_id = `app`.id " +
    "WHERE  " +
    "  `app`.blocked = 0 AND " +
    "  ( ?=-1 OR ?=`app`.hide) AND " +
    "  ( ?=0 OR  ?=`app`.id ) AND " +
    "  ( ?=\"\" OR FIND_IN_SET(`app`.app_type_id, ? ) ) AND " +
    "  ( ?=0 OR ?=`app`.user_id) AND " +
    "  ( ?=-1 OR ?=`app`.verify) AND " +
    "  ( ?=\"\" OR app.name LIKE CONCAT(\"%\", ? ,\"%\") ) " +
    "GROUP BY `app`.id " +
    "ORDER BY `rate`, `app`.verify DESC " +
    "LIMIT ?"
  rows, err := db.Query(query, app_hide, app_hide, app_id, app_id, app_types, app_types, market_id, market_id, verified, verified, search, search, limit, )
  defer rows.Close()
  if err != nil {
    log.Println("(List_Market) #SQL:  ", err)
    return l
  }
  for rows.Next() {
    var s Struct_List_Market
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
      &s.InstallCount,
    )
    if err == nil { l = append(l, s) }
  }
  return l
}
