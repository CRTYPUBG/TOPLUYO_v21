/*
Success(w,data,message)
Error(w,data,message)


*/
type Request struct {
  API   string                 `json:"api"`
  Data  map[string]interface{} `json:"data,omitempty"`
}


type Response struct {
  Status  string      `json:"status"`
  Data    interface{} `json:"data"`
  Message string      `json:"message"`
  Code    string      `json:"code"`
}


func Success(data interface{}, message ...string) Response {
  msg := ""
  if len(message) > 0 {
    msg = message[0]
  }  
  return Response{
    Status:  "success",
    Data:    data,
    Message: msg,
  }  
}


func Error(data interface{}, message ...string) Response {
  msg := ""
  if len(message) > 0 {
    msg = message[0]
  }  
  return Response{
    Status:  "error",
    Data:    data,
    Message: msg,
  }  
}

func ToJson(data interface{}) string {
	bytes, err := json.Marshal(data)
	if err != nil {
		return "{}" 
	}
	return string(bytes)
}

func AnswerResponse(w http.ResponseWriter, res Response) {
  w.Header().Set("Content-Type", "application/json")  
  json.NewEncoder(w).Encode(res)
}


func SuccessResponse(w http.ResponseWriter, data interface{}, message ...string) {
  w.Header().Set("Content-Type", "application/json")  
  msg := ""
  if len(message) > 0 {
    msg = message[0]
  }  
  res := Response{
    Status:  "success",
    Data:    data,
    Message: msg,
  }  
  json.NewEncoder(w).Encode(res)
}


func ErrorResponse(w http.ResponseWriter, data interface{}, message ...string) {
  w.Header().Set("Content-Type", "application/json")  
  msg := ""
  if len(message) > 0 {
    msg = message[0]
  }  
  res := Response{
    Status:  "error",
    Data:    data,
    Message: msg,
  }  
  json.NewEncoder(w).Encode(res)
}