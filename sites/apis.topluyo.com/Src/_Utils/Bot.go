/*
*/
func Bot(action string,group_id int, channel_id int, post_id int, user_id int,source_id int, message string ) int {
  
  message = url.QueryEscape(message)
  action  = url.QueryEscape(action)

  url := fmt.Sprintf("http://127.0.0.1:33300/!message?action=%s&group_id=%d&channel_id=%d&post_id=%d&user_id=%d&source_id=%d&message=%s",
		action, group_id, channel_id, post_id, user_id, source_id, message)

	resp, err := http.Get(url)
	if err != nil {
		fmt.Println("Error sending bot message:", err)
		return 0
	}
	defer resp.Body.Close()
	return 1
}
