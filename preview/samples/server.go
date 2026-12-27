package main

import (
	"fmt"
	"net/http"
)

// Server holds shared state for handlers.
type Server struct {
	Addr  string `json:"addr"`
	Count int
}

const maxRetries = 3

func (s *Server) Handle(w http.ResponseWriter, r *http.Request) error {
	if r.Method != http.MethodGet {
		return fmt.Errorf("bad method: %s\n", r.Method)
	}
	s.Count++
	go s.log(nil, true)
	return nil
}
