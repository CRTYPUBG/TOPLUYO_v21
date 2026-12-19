package main

import (
	"errors"
	"net"
	"sync"
	"time"
)

/*
	UnixSocketClient: Gelişmiş Unix Socket Client

	Özellikler:
	- Auto reconnect
	- Retry mekanizması
	- Timeout desteği
	- Thread-safe

	USAGE:

	var client *UnixSocketClient
	func main() {
		client = UnixSocketClientInit("/web/sockets/21600-LOG.sock")
		response := client.Request("UserCount")
	}
	
*/

type UnixSocketClient struct {
	socketPath string
	conn       net.Conn
	mu         sync.Mutex
	timeout    time.Duration
	retries    int
}

// Init
func UnixSocketClientInit(socketPath string) *UnixSocketClient {
	return &UnixSocketClient{
		socketPath: socketPath,
		timeout:    2 * time.Second,
		retries:    3,
	}
}

// reconnect
func (c *UnixSocketClient) reconnect() error {
	if c.conn != nil {
		c.conn.Close()
		c.conn = nil
	}

	conn, err := net.DialTimeout("unix", c.socketPath, c.timeout)
	if err != nil {
		return err
	}

	c.conn = conn
	return nil
}

// internal request (tek deneme)
func (c *UnixSocketClient) doRequest(msg string) (string, error) {
	if c.conn == nil {
		if err := c.reconnect(); err != nil {
			return "", err
		}
	}

	// write timeout
	_ = c.conn.SetWriteDeadline(time.Now().Add(c.timeout))

	data := []byte(msg + "\x00")

	_, err := c.conn.Write(data)
	if err != nil {
		return "", err
	}

	// read timeout
	_ = c.conn.SetReadDeadline(time.Now().Add(c.timeout))

	buf := make([]byte, 1024)
	n, err := c.conn.Read(buf)
	if err != nil {
		return "", err
	}

	return string(buf[:n]), nil
}

// Public Request (retry + reconnect içerir)
func (c *UnixSocketClient) Request(msg string) string {
	c.mu.Lock()
	defer c.mu.Unlock()

	var lastErr error

	for i := 0; i < c.retries; i++ {
		resp, err := c.doRequest(msg)
		if err == nil {
			return resp
		}

		lastErr = err

		// bağlantıyı sıfırla
		if c.conn != nil {
			c.conn.Close()
			c.conn = nil
		}

		// küçük backoff
		time.Sleep(time.Duration(i+1) * 200 * time.Millisecond)
	}

	// istersen loglayabilirsin
	_ = lastErr

	return ""
}

// Close
func (c *UnixSocketClient) Close() {
	c.mu.Lock()
	defer c.mu.Unlock()

	if c.conn != nil {
		c.conn.Close()
		c.conn = nil
	}
}

// Opsiyonel: hata döndüren versiyon
func (c *UnixSocketClient) RequestWithError(msg string) (string, error) {
	c.mu.Lock()
	defer c.mu.Unlock()

	var lastErr error

	for i := 0; i < c.retries; i++ {
		resp, err := c.doRequest(msg)
		if err == nil {
			return resp, nil
		}

		lastErr = err

		if c.conn != nil {
			c.conn.Close()
			c.conn = nil
		}

		time.Sleep(time.Duration(i+1) * 200 * time.Millisecond)
	}

	return "", errors.New("request failed after retries: " + lastErr.Error())
}