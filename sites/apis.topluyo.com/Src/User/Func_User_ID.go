/*
Its returning current user id
positive -> user registered,  negative -> user not registered



*/

type contextKey string
const userIDKey contextKey = "user_id"

var group_nick_to_id = make(map[string]int)

/*
func Func_Group_ID(param map[string]interface{}) int {
	group_id := Int(param,"group_id",-1)
	if(group_id!=-1){
		return group_id
	}
	group_nick := String(param,"group_nick")
	if(group_nick!=""){
		if val, ok := group_nick_to_id[group_nick]; ok {
			return val
    }
		err := db.QueryRow("SELECT id FROM `group` WHERE nick = ?", group_nick).Scan(&group_id)
		if(err!=nil){
			return 0
		}
		group_nick_to_id[group_nick] = group_id
		return group_id
	}
	return 0
}
*/

func Func_User_ID(r *http.Request) int {
	// Check if user_id already exists in context
	if val := r.Context().Value(userIDKey); val != nil {
		if uid, ok := val.(int); ok {
			return uid
		}
	}

	var user_id int = 0
	var token string = ""

	// Get from Authorization header
	authHeader := r.Header.Get("Authorization")
	if authHeader != "" && strings.HasPrefix(authHeader, "Bearer ") {
		token = strings.TrimPrefix(authHeader, "Bearer ")
	}

	// Get from Cookie
	if token == "" {
		cookie, err := r.Cookie("TopluyoACCESS")
		if err == nil {
			token = cookie.Value
		}
	}

	// DB lookup
	if token != "" {
		_ = db.QueryRow("SELECT `user_id` FROM `session` WHERE `token` = ? AND `expire` > UNIX_TIMESTAMP()", token).Scan(&user_id)
	}

	if user_id == 0 {
		user_id = Func_User_New_Negative_Hash_Number(Func_User_IP_Address(r))
	}

	ctx := context.WithValue(r.Context(), userIDKey, user_id)
	*r = *r.WithContext(ctx)

	return user_id
}


func Func_Client_Key(r *http.Request) string{
  var token string = ""
  authHeader := r.Header.Get("Authorization")
  if authHeader != "" && strings.HasPrefix(authHeader, "Bearer ") {
    token = strings.TrimPrefix(authHeader, "Bearer ")
  }
  if(token==""){
    cookie, err := r.Cookie("auth_session")
    if err == nil {
      token = cookie.Value
    }
  }
  return token
}
